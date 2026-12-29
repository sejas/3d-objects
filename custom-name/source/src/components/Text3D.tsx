import { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import type opentype from 'opentype.js';
import { loadFont, createTextShape, createTextGeometry, centerGeometry, scaleGeometryToHeight } from '../utils/textGeometry';

interface Text3DProps {
  text: string;
  fontUrl: string;
  height: number; // Target height in mm
  depth: number; // Extrusion depth in mm
  color: string;
  position?: [number, number, number];
}

export interface Text3DRef {
  mesh: THREE.Mesh | null;
}

export const Text3D = forwardRef<Text3DRef, Text3DProps>(function Text3D(
  { text, fontUrl, height, depth, color, position = [0, 0, 0] },
  ref
) {
  const [geometry, setGeometry] = useState<THREE.ExtrudeGeometry | null>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  useImperativeHandle(ref, () => ({
    get mesh() {
      return meshRef.current;
    },
  }));

  useEffect(() => {
    let cancelled = false;

    async function generateGeometry() {
      if (!text) {
        setGeometry(null);
        return;
      }

      try {
        console.log(`Loading font from: ${fontUrl}`);
        const font: opentype.Font = await loadFont(fontUrl);
        if (cancelled) return;
        console.log(`Font loaded successfully for text: "${text}"`);

        const shapes = createTextShape(font, text, 100); // Base font size of 100
        console.log(`Created ${shapes.length} shapes for text: "${text}"`);

        if (shapes.length === 0) {
          console.warn(`No shapes created for text: "${text}"`);
          setGeometry(null);
          return;
        }

        const geo = createTextGeometry(shapes, depth);
        scaleGeometryToHeight(geo, height);
        centerGeometry(geo);

        if (!cancelled) {
          console.log(`Geometry created successfully for text: "${text}"`);
          setGeometry(geo);
        }
      } catch (error) {
        console.error('Error generating text geometry:', error);
        console.error('Font URL:', fontUrl);
        console.error('Text:', text);
        setGeometry(null);
      }
    }

    generateGeometry();

    return () => {
      cancelled = true;
    };
  }, [text, fontUrl, height, depth]);

  if (!geometry) {
    return null;
  }

  return (
    <mesh ref={meshRef} geometry={geometry} position={position}>
      <meshStandardMaterial color={color} />
    </mesh>
  );
});
