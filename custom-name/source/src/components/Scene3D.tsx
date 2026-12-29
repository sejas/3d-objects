import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { NameSign } from './NameSign';
import { useDesignStore } from '../store/designStore';

export function Scene3D() {
  const { backgroundMode } = useDesignStore();

  const bgColor = backgroundMode === 'dark' ? '#1a1a2e' : '#f5f5f5';

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 200], fov: 50 }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <color attach="background" args={[bgColor]} />

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 10]} intensity={1} />
        <directionalLight position={[-10, -10, 5]} intensity={0.5} />

        {/* Environment for better reflections */}
        <Environment preset="studio" />

        {/* The 3D Name Sign */}
        <NameSign />

        {/* Camera Controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={50}
          maxDistance={500}
        />
      </Canvas>
    </div>
  );
}
