import React, { useMemo } from 'react';

const SYMBOLS = ['∧', '∨', '¬', '→', '↔', '∀', '∃'];

interface SymbolConfig {
  char: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  rotation: number;
}

const Atmosphere: React.FC = () => {
  const symbols = useMemo(() => {
    const arr: SymbolConfig[] = [];
    const count = 40; // Number of floating symbols
    
    // Seeded random-like generation so it doesn't shift wildly on re-renders,
    // though Math.random() is fine for a one-time mount
    for (let i = 0; i < count; i++) {
      arr.push({
        char: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        x: Math.random() * 100, // vw
        y: Math.random() * 100, // vh
        size: Math.random() * 2.2 + 1.1, // rem
        opacity: Math.random() * 0.08 + 0.06,
        rotation: Math.random() * 360,
      });
    }
    return arr;
  }, []);

  return (
    <div className="atmosphere-container" aria-hidden="true">
      <div className="atmosphere-gradient" />
      <div className="atmosphere-symbols">
        {symbols.map((s, i) => (
          <span
            key={i}
            className="atmosphere-symbol"
            style={{
              left: `${s.x}vw`,
              top: `${s.y}vh`,
              fontSize: `${s.size}rem`,
              opacity: s.opacity,
              transform: `rotate(${s.rotation}deg)`,
            }}
          >
            {s.char}
          </span>
        ))}
      </div>
    </div>
  );
};

export default Atmosphere;
