import React from 'react';
import { ShapeType } from '../types';

interface UIControlsProps {
  currentShape: ShapeType;
  onShapeChange: (shape: ShapeType) => void;
  currentColor: string;
  onColorChange: (color: string) => void;
}

const SHAPES = [
  { id: ShapeType.HEART, label: 'Heart', icon: '♥' },
  { id: ShapeType.FLOWER, label: 'Flower', icon: '❀' },
  { id: ShapeType.SATURN, label: 'Saturn', icon: '🪐' },
  { id: ShapeType.BUDDHA, label: 'Buddha', icon: '🧘' },
  { id: ShapeType.FIREWORKS, label: 'Fireworks', icon: '✨' },
];

const COLORS = [
  '#ff0055', // Hot Pink
  '#00ffff', // Cyan
  '#ffcc00', // Gold
  '#cc00ff', // Violet
  '#00ff66', // Green
  '#ffffff', // White
];

const UIControls: React.FC<UIControlsProps> = ({
  currentShape,
  onShapeChange,
  currentColor,
  onColorChange,
}) => {
  return (
    <div className="absolute top-0 right-0 h-full w-20 sm:w-64 bg-black/60 backdrop-blur-md border-l border-white/10 flex flex-col p-4 z-40 transition-all">
      <h1 className="text-white text-xl font-bold mb-6 hidden sm:block tracking-wider">
        CONTROL
      </h1>
      
      {/* Mobile-friendly simplistic header */}
      <div className="sm:hidden text-white font-bold mb-4 text-center text-xs">CTRL</div>

      <div className="flex-1 flex flex-col gap-6 overflow-y-auto">
        {/* Shapes Section */}
        <div>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-3 hidden sm:block">
            Morph Target
          </h2>
          <div className="flex flex-col gap-2">
            {SHAPES.map((shape) => (
              <button
                key={shape.id}
                onClick={() => onShapeChange(shape.id)}
                className={`
                  group flex items-center gap-3 p-3 rounded-xl transition-all duration-300
                  ${currentShape === shape.id 
                    ? 'bg-white/10 border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                    : 'hover:bg-white/5 border border-transparent'}
                `}
              >
                <span className="text-xl sm:text-lg">{shape.icon}</span>
                <span className={`text-sm font-medium hidden sm:block ${currentShape === shape.id ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                  {shape.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Section */}
        <div>
          <h2 className="text-white/50 text-xs font-semibold uppercase tracking-widest mb-3 hidden sm:block">
            Particle Color
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 justify-items-center">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => onColorChange(color)}
                className={`
                  w-8 h-8 rounded-full border-2 transition-transform duration-200
                  ${currentColor === color ? 'border-white scale-110 shadow-[0_0_10px_currentColor]' : 'border-transparent hover:scale-105'}
                `}
                style={{ backgroundColor: color, color: color }}
                aria-label={`Select color ${color}`}
              />
            ))}
            {/* Native Color Picker Trigger */}
            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-white/20 hover:border-white/50 transition-colors">
               <input 
                  type="color" 
                  value={currentColor}
                  onChange={(e) => onColorChange(e.target.value)}
                  className="absolute -top-2 -left-2 w-12 h-12 cursor-pointer p-0 border-0"
               />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/10 text-center">
        <p className="text-[10px] text-gray-500 hidden sm:block">
          Use gestures to control size.
        </p>
      </div>
    </div>
  );
};

export default UIControls;
