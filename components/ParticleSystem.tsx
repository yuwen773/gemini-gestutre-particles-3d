import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ShapeType } from '../types';
import { generateShapePositions } from '../utils/geometry';

interface ParticleSystemProps {
  shape: ShapeType;
  color: string;
  handFactorRef: React.MutableRefObject<number>;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ shape, color, handFactorRef }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  
  // Store current shape positions to morph from
  const currentPositionsRef = useRef<Float32Array | null>(null);
  // Store target positions
  const targetPositionsRef = useRef<Float32Array | null>(null);

  // Initialize geometries
  const { initialPositions, count } = useMemo(() => {
    const pos = generateShapePositions(shape);
    return { initialPositions: pos, count: pos.length / 3 };
  }, []); // Only run once on mount for initialization

  useEffect(() => {
    // When shape changes, update target
    const newPositions = generateShapePositions(shape);
    targetPositionsRef.current = newPositions;
    
    // If it's the first run, set current to initial
    if (!currentPositionsRef.current) {
        currentPositionsRef.current = new Float32Array(initialPositions);
        targetPositionsRef.current = new Float32Array(initialPositions);
    }
  }, [shape, initialPositions]);

  useFrame((state, delta) => {
    if (!pointsRef.current || !geometryRef.current || !targetPositionsRef.current || !currentPositionsRef.current) return;

    const positions = geometryRef.current.attributes.position.array as Float32Array;
    const target = targetPositionsRef.current;
    const current = currentPositionsRef.current;
    
    // Smooth easing for hand input
    // We can use a ref for smoothed factor to avoid jitter
    // But direct is usually fine for 60fps
    const expansionFactor = 1 + (handFactorRef.current * 2.5); // 1x to 3.5x scale
    
    // Morph speed
    const lerpFactor = 4.0 * delta; // Adjust for transition speed

    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      // 1. Interpolate base shape (Morphing)
      current[ix] += (target[ix] - current[ix]) * lerpFactor;
      current[iy] += (target[iy] - current[iy]) * lerpFactor;
      current[iz] += (target[iz] - current[iz]) * lerpFactor;

      // 2. Apply expansion based on Hand Factor
      // We expand outwards from center (0,0,0)
      positions[ix] = current[ix] * expansionFactor;
      positions[iy] = current[iy] * expansionFactor;
      positions[iz] = current[iz] * expansionFactor;
      
      // Optional: Add some noise/jitter when expanded for "Energy" feel
      if (handFactorRef.current > 0.1) {
          const jitter = handFactorRef.current * 0.05;
          positions[ix] += (Math.random() - 0.5) * jitter;
          positions[iy] += (Math.random() - 0.5) * jitter;
          positions[iz] += (Math.random() - 0.5) * jitter;
      }
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    
    // Slowly rotate the whole system
    pointsRef.current.rotation.y += delta * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef}>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={initialPositions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        attach="material"
        size={0.12}
        color={color}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleSystem;
