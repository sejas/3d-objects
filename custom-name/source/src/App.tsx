import { Scene3D } from './components/Scene3D';
import { ControlPanel } from './components/ControlPanel';
import { ExportPanel } from './components/ExportPanel';

function App() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* 3D Preview Canvas */}
      <div className="flex-1 relative">
        <Scene3D />

        {/* Header overlay */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/30 to-transparent pointer-events-none">
          <h1 className="text-2xl font-bold text-white drop-shadow-lg">
            3D Name Designer
          </h1>
          <p className="text-sm text-white/80 drop-shadow">
            Create personalized 3D name signs for printing
          </p>
        </div>

        {/* Controls hint */}
        <div className="absolute bottom-4 left-4 text-xs text-gray-500 bg-white/80 px-3 py-2 rounded-md">
          Drag to rotate | Scroll to zoom | Right-click to pan
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex flex-col h-full">
        <ControlPanel />
        <ExportPanel />
      </div>
    </div>
  );
}

export default App;
