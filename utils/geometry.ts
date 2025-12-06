import * as THREE from 'three';
import { ShapeType } from '../types';

const PARTICLE_COUNT = 4000;

const getRandomPointOnSphere = (r: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
};

export const generateShapePositions = (type: ShapeType): Float32Array => {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const vector = new THREE.Vector3();

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.HEART: {
        // Parametric Heart
        const t = Math.random() * Math.PI * 2;
        const u = Math.random() * Math.PI; // Add volume
        const scale = 0.5;
        // Basic 2D heart extrusion + noise
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Spread in Z to make it 3D
        const hz = (Math.random() - 0.5) * 10 * Math.sin(u);
        
        vector.set(hx * scale, hy * scale, hz * scale);
        break;
      }

      case ShapeType.FLOWER: {
        // 3D Rose / Flower
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const k = 3; // Petals
        const r = 4 * Math.cos(k * theta) + 5; 
        
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi); // Rotate to face up mostly
        z = r * Math.sin(phi) * Math.sin(theta);
        
        vector.set(x, y * 0.5, z).multiplyScalar(0.8);
        break;
      }

      case ShapeType.SATURN: {
        // Sphere + Ring
        if (i < PARTICLE_COUNT * 0.4) {
          // Planet Body
          const p = getRandomPointOnSphere(3.5);
          vector.copy(p);
        } else {
          // Ring
          const angle = Math.random() * Math.PI * 2;
          const radius = 5 + Math.random() * 4;
          x = Math.cos(angle) * radius;
          z = Math.sin(angle) * radius;
          y = (Math.random() - 0.5) * 0.2; // Thin ring
          
          // Tilt the ring
          vector.set(x, y, z).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.4);
        }
        break;
      }

      case ShapeType.BUDDHA: {
        // Abstract Sitting Figure (Stacked Spheres/Ellipsoids)
        const part = Math.random();
        
        if (part < 0.25) {
          // Head
          const p = getRandomPointOnSphere(1.2);
          vector.set(p.x, p.y + 3.5, p.z);
        } else if (part < 0.6) {
          // Body
          const p = getRandomPointOnSphere(2.2);
          // Scale y to make it more torso-like
          vector.set(p.x * 1.2, p.y * 1.4, p.z * 1.1);
        } else {
          // Legs / Base (Lotus position approx - flattened sphere)
          const p = getRandomPointOnSphere(3.5);
          vector.set(p.x * 1.2, p.y * 0.5 - 2.5, p.z * 1.2);
        }
        break;
      }

      case ShapeType.FIREWORKS: {
        // Explosion snapshot
        const p = getRandomPointOnSphere(1);
        const dist = Math.random() * 8 + 1; // Variable distance from center
        vector.copy(p).multiplyScalar(dist);
        break;
      }
      
      default:
        vector.set(0, 0, 0);
    }

    positions[i * 3] = vector.x;
    positions[i * 3 + 1] = vector.y;
    positions[i * 3 + 2] = vector.z;
  }

  return positions;
};
