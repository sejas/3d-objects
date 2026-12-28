import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Surface coordinates are evaluated on the same curves used to loft the skin.
// Rows follow arc length so the fastener spacing survives changes in taper.
export function detailing(parent) {
  const edges = [],
    heads = [],
    screws = [];
  const up = new T.Vector3(0, 0, 1);
  function head(position, normal, radius = 0.004, screw = false) {
    const rotation = new T.Quaternion().setFromUnitVectors(up, normal);
    rotation.multiply(
      new T.Quaternion().setFromAxisAngle(
        up,
        position.x * 98 + position.y * 73,
      ),
    );
    const transform = new T.Matrix4().compose(
      position,
      rotation,
      new T.Vector3(radius, radius, radius),
    );
    heads.push(transform);
    if (screw) screws.push(transform);
  }
  function surface(point, outward) {
    function at(u, v) {
      const p = point(u, v);
      const n = point(u + 0.0001, v)
        .sub(p)
        .cross(point(u, v + 0.0001).sub(p))
        .normalize();
      if (n.dot(outward(u, v)) < 0) n.negate();
      return { p: p.addScaledVector(n, 0.0008), n };
    }
    function row(path, spacing = 0.039, radius = 0.0039, screw = false) {
      let prev = at(...path(0)),
        remaining = spacing / 2;
      for (let i = 1; i <= 180; i++) {
        const next = at(...path(i / 180));
        const length = prev.p.distanceTo(next.p);
        while (remaining <= length && length > 0) {
          const t = remaining / length;
          head(
            prev.p.clone().lerp(next.p, t),
            prev.n.clone().lerp(next.n, t).normalize(),
            radius,
            screw,
          );
          remaining += spacing;
        }
        remaining -= length;
        prev = next;
      }
    }
    function seam(path, width = 0.0016) {
      const pts = Array.from({ length: 101 }, (_, i) => at(...path(i / 100)).p);
      const curve = new T.CatmullRomCurve3(pts);
      const segments = Math.min(
        120,
        Math.max(
          pts[0].distanceTo(pts[100]) < 0.001 ? 56 : 10,
          Math.ceil(curve.getLength() * 32),
        ),
      );
      edges.push(new T.TubeGeometry(curve, segments, width, 5));
    }
    function hatch(u, v, w, h, round = 0.22) {
      const outline = (scale) => (t) => {
        const angle = 2 * Math.PI * t;
        const f = (x) => Math.sign(x) * Math.abs(x) ** round;
        return [
          u + w * scale * f(Math.cos(angle)),
          v + h * scale * f(Math.sin(angle)),
        ];
      };
      seam(outline(1), 0.002);
      row(outline(0.7), 0.069, 0.0065, true);
    }
    return { row, seam, hatch };
  }
  function finish() {
    const material = (color, metalness = 0.35) =>
      new T.MeshStandardMaterial({ color, metalness, roughness: 0.52 });
    const lines = new T.Mesh(mergeGeometries(edges), material(0x515254));
    lines.receiveShadow = true;
    parent.add(lines);

    // Cull each patch independently. At a distance each flush head becomes a
    // shaded disc on a single quad and its slot is smaller than one pixel.
    const groups = new Map();
    for (const matrix of heads) {
      const key = new T.Vector3()
        .setFromMatrixPosition(matrix)
        .multiplyScalar(1.6)
        .floor()
        .toArray()
        .join(",");
      if (!groups.has(key)) groups.set(key, { heads: [] });
      groups.get(key).heads.push(matrix);
    }
    const slotted = new Set(screws);
    const rim = new T.RingGeometry(0.77, 1, 12);
    const cap = new T.SphereGeometry(0.8, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2)
      .rotateX(Math.PI / 2)
      .scale(1, 1, 0.22);
    const slot = new T.BoxGeometry(1.38, 0.19, 0.09).translate(0, 0, 0.165);
    const rimMat = material(0x505054),
      capMat = material(0x979894, 0.63),
      slotMat = material(0x292a2b);
    const discs = document.createElement("canvas");
    discs.width = discs.height = 32;
    const c = discs.getContext("2d");
    for (const [color, r] of [
      ["#505254", 16],
      ["#999b9b", 12],
    ]) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(16, 16, r, 0, Math.PI * 2);
      c.fill();
    }
    const map = new T.CanvasTexture(discs);
    map.colorSpace = T.SRGBColorSpace;
    const farMat = material(0xffffff);
    farMat.map = map;
    farMat.alphaTest = 0.4;
    const quad = new T.PlaneGeometry(2, 2);
    function batch(group, geometry, mat, instances) {
      if (!instances.length) return;
      const obj = new T.InstancedMesh(geometry, mat, instances.length);
      instances.forEach((m, i) => obj.setMatrixAt(i, m));
      obj.receiveShadow = true;
      group.add(obj);
    }
    for (const cluster of groups.values()) {
      const near = new T.Group(),
        far = new T.Group();
      const items = cluster.heads;
      batch(near, rim, rimMat, items);
      batch(near, cap, capMat, items);
      batch(
        near,
        slot,
        slotMat,
        items.filter((m) => slotted.has(m)),
      );
      batch(far, quad, farMat, items);
      parent.add(near, far);
      cluster.near = near;
      cluster.far = far;
      cluster.center = new T.Box3()
        .setFromPoints(
          items.map((m) => new T.Vector3().setFromMatrixPosition(m)),
        )
        .getCenter(new T.Vector3());
    }
    function update(eye) {
      for (const { near, far, center } of groups.values()) {
        near.visible = center.distanceToSquared(eye) < 3.24;
        far.visible = !near.visible;
      }
    }
    return {
      update,
      rivets: heads.length - screws.length,
      screws: screws.length,
    };
  }
  return { surface, head, finish };
}
