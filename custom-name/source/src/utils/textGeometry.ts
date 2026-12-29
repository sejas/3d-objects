import * as THREE from 'three';
import opentype from 'opentype.js';

const fontCache = new Map<string, opentype.Font>();

export async function loadFont(url: string): Promise<opentype.Font> {
  if (fontCache.has(url)) {
    return fontCache.get(url)!;
  }

  const font = await opentype.load(url);
  fontCache.set(url, font);
  return font;
}

function getSignedArea(points: THREE.Vector2[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    sum += (p2.x - p1.x) * (p2.y + p1.y);
  }
  return sum / 2;
}

function getBoundingBox(points: THREE.Vector2[]): { minX: number; minY: number; maxX: number; maxY: number; area: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY, area: (maxX - minX) * (maxY - minY) };
}

function getCentroid(points: THREE.Vector2[]): THREE.Vector2 {
  let sumX = 0, sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  return new THREE.Vector2(sumX / points.length, sumY / points.length);
}

function isBoundingBoxInside(inner: { minX: number; minY: number; maxX: number; maxY: number }, outer: { minX: number; minY: number; maxX: number; maxY: number }): boolean {
  return inner.minX >= outer.minX && inner.maxX <= outer.maxX &&
         inner.minY >= outer.minY && inner.maxY <= outer.maxY;
}

export function createTextShape(
  font: opentype.Font,
  text: string,
  fontSize: number
): THREE.Shape[] {
  const path = font.getPath(text, 0, 0, fontSize);
  const subPaths: THREE.Shape[] = [];
  let currentPath: THREE.Shape | null = null;

  for (const cmd of path.commands) {
    switch (cmd.type) {
      case 'M':
        if (currentPath) {
          subPaths.push(currentPath);
        }
        currentPath = new THREE.Shape();
        currentPath.moveTo(cmd.x, -cmd.y);
        break;
      case 'L':
        currentPath?.lineTo(cmd.x, -cmd.y);
        break;
      case 'Q':
        currentPath?.quadraticCurveTo(cmd.x1, -cmd.y1, cmd.x, -cmd.y);
        break;
      case 'C':
        currentPath?.bezierCurveTo(
          cmd.x1,
          -cmd.y1,
          cmd.x2,
          -cmd.y2,
          cmd.x,
          -cmd.y
        );
        break;
      case 'Z':
        currentPath?.closePath();
        break;
    }
  }

  if (currentPath) {
    subPaths.push(currentPath);
  }

  if (subPaths.length === 0) {
    return [];
  }

  // Calculate bounding boxes and signed areas for all paths
  interface PathInfo {
    shape: THREE.Shape;
    points: THREE.Vector2[];
    bb: { minX: number; minY: number; maxX: number; maxY: number; area: number };
    signedArea: number;
  }

  const pathInfos: PathInfo[] = [];
  for (const subPath of subPaths) {
    const points = subPath.getPoints(20);
    if (points.length < 3) continue;
    const bb = getBoundingBox(points);
    const signedArea = getSignedArea(points);
    pathInfos.push({ shape: subPath, points, bb, signedArea });
  }

  // Sort by bounding box area (largest first - these are outer shapes)
  pathInfos.sort((a, b) => b.bb.area - a.bb.area);

  const outerShapes: THREE.Shape[] = [];
  const usedAsHole = new Set<number>();

  // For each path, determine if it's an outer shape or a hole
  for (let i = 0; i < pathInfos.length; i++) {
    if (usedAsHole.has(i)) continue;

    const current = pathInfos[i];
    const shape = new THREE.Shape();

    // Copy the path to a new shape
    shape.curves = current.shape.curves.slice();
    shape.currentPoint = current.shape.currentPoint.clone();

    // Find all smaller paths that are inside this one (they are holes)
    for (let j = i + 1; j < pathInfos.length; j++) {
      if (usedAsHole.has(j)) continue;

      const candidate = pathInfos[j];

      // Check if candidate's bounding box is fully inside current's bounding box
      if (isBoundingBoxInside(candidate.bb, current.bb)) {
        // Use centroid for more reliable point-in-polygon test
        const centroid = getCentroid(candidate.points);

        // Check if centroid is inside the shape using point-in-polygon
        if (pointInPolygon(centroid, current.points)) {
          // This is a hole
          const hole = new THREE.Path();
          hole.curves = candidate.shape.curves.slice();
          hole.currentPoint = candidate.shape.currentPoint.clone();
          shape.holes.push(hole);
          usedAsHole.add(j);
        }
      }
    }

    outerShapes.push(shape);
  }

  return outerShapes;
}

function pointInPolygon(point: THREE.Vector2, polygon: THREE.Vector2[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;

    if (((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

export function createTextGeometry(
  shapes: THREE.Shape[],
  depth: number,
  bevelEnabled = true
): THREE.ExtrudeGeometry {
  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth,
    bevelEnabled,
    bevelThickness: bevelEnabled ? depth * 0.05 : 0,
    bevelSize: bevelEnabled ? depth * 0.03 : 0,
    bevelOffset: 0,
    bevelSegments: bevelEnabled ? 3 : 1,
  };

  return new THREE.ExtrudeGeometry(shapes, extrudeSettings);
}

export function centerGeometry(geometry: THREE.BufferGeometry): void {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const center = new THREE.Vector3();
  box.getCenter(center);
  geometry.translate(-center.x, -center.y, -center.z);
}

export function scaleGeometryToHeight(
  geometry: THREE.BufferGeometry,
  targetHeight: number
): number {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const currentHeight = box.max.y - box.min.y;
  const scale = targetHeight / currentHeight;
  geometry.scale(scale, scale, scale);
  return scale;
}
