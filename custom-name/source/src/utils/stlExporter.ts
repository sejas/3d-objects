import * as THREE from 'three';
import { STLExporter } from 'three-stdlib';

const exporter = new STLExporter();

export function exportToSTL(mesh: THREE.Mesh, filename: string): void {
  const stlString = exporter.parse(mesh, { binary: true });
  const blob = new Blob([stlString], { type: 'application/octet-stream' });
  downloadBlob(blob, filename);
}

export function exportMultipleToSTL(
  meshes: { mesh: THREE.Mesh; filename: string }[]
): void {
  meshes.forEach(({ mesh, filename }) => {
    exportToSTL(mesh, filename);
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
