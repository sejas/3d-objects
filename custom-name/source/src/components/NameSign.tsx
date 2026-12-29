import { useRef } from "react";
import * as THREE from "three";
import { Text3D, type Text3DRef } from "./Text3D";
import { useDesignStore } from "../store/designStore";
import { getFontByName } from "../utils/fonts";

interface NameSignProps {
  onMeshesReady?: (initial: THREE.Mesh | null, name: THREE.Mesh | null) => void;
}

export function NameSign({ onMeshesReady }: NameSignProps) {
  const { initial, fullName, viewMode } = useDesignStore();
  const initialRef = useRef<Text3DRef>(null);
  const nameRef = useRef<Text3DRef>(null);

  const initialFont = getFontByName(initial.fontFamily);
  const nameFont = getFontByName(fullName.fontFamily);

  const displayedNameText = fullName.skipFirstLetter
    ? fullName.text.slice(1)
    : fullName.text;

  const explodeOffset = viewMode === "exploded" ? 30 : 0;

  // Calculate positions
  // Initial is centered at z=0, so its top surface is at z = thickness/2
  // Full name should sit on top of initial, starting at z = initial.thickness
  const initialPosition: [number, number, number] = [0, 0, -explodeOffset];
  const namePosition: [number, number, number] = [
    fullName.offsetX,
    fullName.offsetY,
    initial.thickness + fullName.thickness / 2 + explodeOffset, // Name sits on top of initial
  ];

  // Expose meshes for export
  if (onMeshesReady) {
    setTimeout(() => {
      onMeshesReady(
        initialRef.current?.mesh || null,
        nameRef.current?.mesh || null,
      );
    }, 100);
  }

  return (
    <group>
      {/* Initial Letter (Back Layer) */}
      {initialFont && (
        <Text3D
          ref={initialRef}
          text={initial.letter}
          fontUrl={initialFont.url}
          height={initial.height}
          depth={initial.thickness}
          color="#d4a574"
          position={initialPosition}
        />
      )}

      {/* Full Name (Front Layer) */}
      {nameFont && displayedNameText && (
        <Text3D
          ref={nameRef}
          text={displayedNameText}
          fontUrl={nameFont.url}
          height={fullName.height}
          depth={fullName.thickness}
          color="#ffffff"
          position={namePosition}
        />
      )}
    </group>
  );
}
