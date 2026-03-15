import React, { createContext, useContext } from 'react';
import { loadLevel, saveLevel, NUM_LEVELS } from './levelStore';

interface LevelContextValue {
  level: number;
  setLevel: (n: number) => void;
  numLevels: number;
}

const LevelContext = createContext<LevelContextValue | null>(null);

export const LevelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [level, setLevelState] = React.useState<number>(() => loadLevel());

  React.useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'logica_skill_level_v1') {
        setLevelState(loadLevel());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setLevel = (n: number) => {
    const clamped = Math.max(1, Math.min(NUM_LEVELS, n));
    saveLevel(clamped);
    setLevelState(clamped);
  };

  return (
    <LevelContext.Provider value={{ level, setLevel, numLevels: NUM_LEVELS }}>
      {children}
    </LevelContext.Provider>
  );
};

export const useLevel = (): LevelContextValue => {
  const ctx = useContext(LevelContext);
  if (!ctx) throw new Error('useLevel must be used inside <LevelProvider>');
  return ctx;
};
