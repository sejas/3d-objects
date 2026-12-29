import { useCallback, useState } from "react";
import * as THREE from "three";
import type opentype from "opentype.js";
import { STLExporter } from "three-stdlib";
import { useDesignStore } from "../store/designStore";
import { getFontByName } from "../utils/fonts";
import {
  loadFont,
  createTextShape,
  createTextGeometry,
  centerGeometry,
  scaleGeometryToHeight,
} from "../utils/textGeometry";

export function ExportPanel() {
  const { initial, fullName } = useDesignStore();
  const [isExporting, setIsExporting] = useState(false);
  const [flipX, setFlipX] = useState(true);

  const generateMeshForExport = useCallback(
    async (
      text: string,
      fontUrl: string,
      height: number,
      depth: number,
      shouldFlipX: boolean,
    ): Promise<THREE.Mesh | null> => {
      if (!text) return null;

      try {
        const font: opentype.Font = await loadFont(fontUrl);
        const shapes = createTextShape(font, text, 100);
        if (shapes.length === 0) return null;

        const geometry = createTextGeometry(shapes, depth, false); // Disable bevel for cleaner export
        scaleGeometryToHeight(geometry, height);
        centerGeometry(geometry);

        // Flip on X axis if requested (mirror the object)
        if (shouldFlipX) {
          geometry.scale(-1, 1, 1);
        }

        // Create a non-indexed geometry for STL export compatibility
        const nonIndexedGeometry = geometry.toNonIndexed();
        nonIndexedGeometry.computeVertexNormals();

        const material = new THREE.MeshBasicMaterial();
        const mesh = new THREE.Mesh(nonIndexedGeometry, material);

        // Clean up the original geometry
        geometry.dispose();

        return mesh;
      } catch (error) {
        console.error("Error generating mesh for export:", error);
        return null;
      }
    },
    [],
  );

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportSingleSTL = async (
    text: string,
    fontUrl: string,
    height: number,
    depth: number,
    filename: string,
    shouldFlipX: boolean,
  ) => {
    const mesh = await generateMeshForExport(
      text,
      fontUrl,
      height,
      depth,
      shouldFlipX,
    );
    if (!mesh) {
      console.error("Failed to generate mesh for:", text);
      return;
    }

    try {
      const exporter = new STLExporter();
      const stlData = exporter.parse(mesh, { binary: true });
      const blob = new Blob([stlData], { type: "application/octet-stream" });
      downloadBlob(blob, filename);
    } finally {
      // Clean up
      mesh.geometry.dispose();
      if (mesh.material instanceof THREE.Material) {
        mesh.material.dispose();
      }
    }
  };

  const exportSTL = async (type: "initial" | "name" | "both") => {
    setIsExporting(true);

    try {
      const initialFont = getFontByName(initial.fontFamily);
      const nameFont = getFontByName(fullName.fontFamily);

      const flipSuffix = flipX ? "_flipped" : "";

      if (type === "initial" || type === "both") {
        if (initialFont) {
          await exportSingleSTL(
            initial.letter,
            initialFont.url,
            initial.height,
            initial.thickness,
            `initial_${initial.letter}${flipSuffix}.stl`,
            flipX,
          );
        }
      }

      if (type === "name" || type === "both") {
        const exportNameText = fullName.skipFirstLetter
          ? fullName.text.slice(1)
          : fullName.text;
        if (nameFont && exportNameText) {
          await exportSingleSTL(
            exportNameText,
            nameFont.url,
            fullName.height,
            fullName.thickness,
            `name_${exportNameText.toLowerCase().replace(/\s+/g, "_")}${flipSuffix}.stl`,
            flipX,
          );
        }
      }
    } catch (error) {
      console.error("Export error:", error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-white shadow-lg p-6 border-t">
      <h3 className="text-lg font-semibold mb-4 text-gray-700">
        Export STL Files
      </h3>

      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input
          type="checkbox"
          checked={flipX}
          onChange={(e) => setFlipX(e.target.checked)}
          className="w-4 h-4 text-blue-500 rounded focus:ring-blue-500"
        />
        <span className="text-sm text-gray-700">Flip on X axis (mirror)</span>
      </label>

      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => exportSTL("initial")}
          disabled={isExporting}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
        >
          {isExporting ? "Exporting..." : "Initial Only"}
        </button>
        <button
          onClick={() => exportSTL("name")}
          disabled={isExporting}
          className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
        >
          {isExporting ? "Exporting..." : "Name Only"}
        </button>
        <button
          onClick={() => exportSTL("both")}
          disabled={isExporting}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
        >
          {isExporting ? "Exporting..." : "Export Both"}
        </button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-md">
        <h4 className="text-sm font-medium text-gray-700 mb-2">
          Print Recommendations
        </h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>Layer height: 0.2mm</li>
          <li>Infill: 20%</li>
          <li>Supports: Not required for flat prints</li>
          <li>Material: PLA or PETG recommended</li>
        </ul>
      </div>
    </div>
  );
}
