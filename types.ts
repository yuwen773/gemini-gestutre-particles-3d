export enum ShapeType {
  HEART = 'Heart',
  FLOWER = 'Flower',
  SATURN = 'Saturn',
  BUDDHA = 'Buddha',
  FIREWORKS = 'Fireworks',
}

export interface AppState {
  currentShape: ShapeType;
  particleColor: string;
  setShape: (shape: ShapeType) => void;
  setColor: (color: string) => void;
  handFactor: number; // 0 to 1 (normalized distance)
  setHandFactor: (factor: number) => void;
}

// Fix for React Three Fiber JSX types if not automatically detected in the environment
declare global {
  namespace JSX {
    interface IntrinsicElements {
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      pointsMaterial: any;
      ambientLight: any;
      fog: any;
      color: any;
    }
  }
}