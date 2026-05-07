import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { GameEngine } from '../GameEngine';

/**
 * Drives the game loop via requestAnimationFrame.
 * - Throttles React re-renders to ~30fps (every other frame) while keeping
 *   physics updates at the native refresh rate.
 * - Properly cleans up on unmount via an isRunning guard.
 * - Pauses/resumes on AppState changes to prevent large dt spikes.
 * - Clamps dt to 100ms max to avoid physics explosions.
 */
export const useGameLoop = (engine: GameEngine, onTick: () => void) => {
  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  const isRunning = useRef(true);
  const frameCount = useRef(0);

  const animate = useCallback((time: number) => {
    if (!isRunning.current) return;

    if (lastTimeRef.current !== 0) {
      // Clamp dt to 100ms to prevent physics explosions after resume
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.1);
      engine.update(dt);

      // Throttle React re-renders to ~30fps (every other frame)
      frameCount.current++;
      if (frameCount.current % 2 === 0) {
        onTick();
      }
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, [engine, onTick]);

  useEffect(() => {
    isRunning.current = true;
    lastTimeRef.current = 0;
    requestRef.current = requestAnimationFrame(animate);

    // Pause/resume on app state changes
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        // Reset time reference so dt doesn't spike
        lastTimeRef.current = 0;
      }
    };
    const sub = AppState.addEventListener('change', handleAppState);

    return () => {
      isRunning.current = false;
      cancelAnimationFrame(requestRef.current);
      sub.remove();
    };
  }, [animate]);
};
