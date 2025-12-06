import React, { useState, useRef, useCallback } from 'react';
import SceneContainer from './components/SceneContainer';
import UIControls from './components/UIControls';
import HandTracker from './components/HandTracker';
import { ShapeType } from './types';

const App: React.FC = () => {
  // Application State
  const [currentShape, setCurrentShape] = useState<ShapeType>(ShapeType.HEART);
  const [particleColor, setParticleColor] = useState<string>('#ff0055');

  // Shared Mutable Ref for high-frequency hand data (avoids React re-renders)
  const handFactorRef = useRef<number>(0);

  // Callback to update the ref from HandTracker
  const handleHandDistance = useCallback((factor: number) => {
    // Smooth the input slightly (Simple Linear Interpolation)
    const smoothFactor = 0.1;
    handFactorRef.current += (factor - handFactorRef.current) * smoothFactor;
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 3D Scene Background */}
      <SceneContainer 
        shape={currentShape} 
        color={particleColor} 
        handFactorRef={handFactorRef} 
      />

      {/* UI Overlay */}
      <UIControls 
        currentShape={currentShape}
        onShapeChange={setCurrentShape}
        currentColor={particleColor}
        onColorChange={setParticleColor}
      />

      {/* Hand Tracking (Camera Preview) */}
      <HandTracker onHandDistanceChange={handleHandDistance} />

      {/* Instructions Overlay (Fades out or stays subtle) */}
      <div className="absolute top-4 left-4 z-30 pointer-events-none">
        <h1 className="text-white text-2xl font-bold tracking-tight drop-shadow-md">
          Gesture Particles
        </h1>
        <p className="text-white/60 text-sm max-w-xs mt-2 drop-shadow-sm">
          Bring your hands together or apart to control the particles.
        </p>
      </div>
    </div>
  );
};

export default App;
