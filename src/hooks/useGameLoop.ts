import { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../GameEngine';

export const useGameLoop = (engine: GameEngine) => {
  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  const [_, setTick] = useState(0);

  const animate = (time: number) => {
    if (lastTimeRef.current !== 0) {
      const dt = (time - lastTimeRef.current) / 1000;
      engine.update(dt);
      setTick(t => t + 1); // Force re-render for Skia (if not using Skia-shared-values)
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);
};
