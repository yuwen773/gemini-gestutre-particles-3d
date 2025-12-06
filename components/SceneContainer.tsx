import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import ParticleSystem from './ParticleSystem';
import { ShapeType } from '../types';

interface SceneContainerProps {
  shape: ShapeType;
  color: string;
  handFactorRef: React.MutableRefObject<number>;
}

const SceneContainer: React.FC<SceneContainerProps> = ({ shape, color, handFactorRef }) => {
  return (
    <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <Canvas
        camera={{ position: [0, 0, 16], fov: 45 }}
        dpr={[1, 2]} // Handle high DPI screens
        gl={{ antialias: false, alpha: false }} // Performance optimization
      >
        <color attach="background" args={['#050505']} />
        
        <ambientLight intensity={0.5} />
        
        <Suspense fallback={null}>
          <ParticleSystem shape={shape} color={color} handFactorRef={handFactorRef} />
        </Suspense>

        <OrbitControls 
          enableZoom={true} 
          enablePan={false} 
          autoRotate={false}
          maxDistance={30}
          minDistance={5}
        />
        
        {/* Post-processing-like bloom simulation via fog or simple blending is in material */}
        <fog attach="fog" args={['#050505', 10, 40]} />
      </Canvas>
    </div>
  );
};

export default SceneContainer;
