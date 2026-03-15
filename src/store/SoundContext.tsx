import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

interface SoundContextType {
  enabled: boolean;
  setEnabled: (val: boolean) => void;
  playClick: () => void;
  playCorrect: () => void;
  playWrong: () => void;
  playLevelUp: () => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

const STORAGE_KEY = 'logica_sound_enabled';

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabledState] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) !== 'false';
  });

  const setEnabled = (val: boolean) => {
    setEnabledState(val);
    localStorage.setItem(STORAGE_KEY, String(val));
  };

  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext only when needed on user interaction to avoid autoplay limits
    const handleFirstInteraction = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new window.AudioContext();
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    
    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(console.error);
      }
    };
  }, []);

  const getCtx = () => {
    if (!audioCtxRef.current && enabled) {
      audioCtxRef.current = new window.AudioContext();
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(console.error);
    }
    return ctx;
  };

  // Subtle futuristic click (short muted blip)
  const playClick = () => {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.04);
    
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  };

  // Subtle correct chord (soft major 3rd)
  const playCorrect = () => {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const freqs = [523.25, 659.25, 783.99]; // C5, E5, G5
    const duration = 0.3;
    freqs.forEach((freq, i) => {
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      }, i * 40);
    });
  };

  // Subtle error tone (muted low freq)
  const playWrong = () => {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  };

  // Level up (shimmering asc sweep)
  const playLevelUp = () => {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const freqs = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    const duration = 1.4;
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      
      const startTime = ctx.currentTime + i * 0.12;
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.025, startTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    });
  };

  return (
    <SoundContext.Provider value={{ enabled, setEnabled, playClick, playCorrect, playWrong, playLevelUp }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used within a SoundProvider');
  return ctx;
};
