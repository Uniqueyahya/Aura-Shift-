import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { PanGestureHandler, PanGestureHandlerGestureEvent, State } from 'react-native-gesture-handler';
import { GameEngine } from '../GameEngine';
import { GameRenderer } from '../components/GameRenderer';
import { HUD } from '../components/HUD';
import { GameOverScreen } from './GameOverScreen';
import { useGameLoop } from '../hooks/useGameLoop';
import { Theme } from '../theme';
import { StorageService } from '../services/StorageService';
import { HapticService } from '../services/HapticService';
import { AudioService, SfxType } from '../services/AudioService';

interface GameScreenProps {
  onMenu: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ onMenu }) => {
  const { width, height } = useWindowDimensions();

  const engine = useMemo(() => {
    const e = new GameEngine();
    e.setScreenSize(width, height);
    return e;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update engine's screen size when dimensions change (e.g. foldables)
  useEffect(() => {
    engine.setScreenSize(width, height);
  }, [engine, width, height]);

  const [gameState, setGameState] = useState(engine.getState());
  const [showGameOver, setShowGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);
  const bestScoreRef = useRef(0);
  const retryGuardRef = useRef(false);

  // Sync ref with state
  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  // Initialise engine + wire callbacks — runs once
  useEffect(() => {
    let mounted = true;

    const loadBest = async () => {
      const score = await StorageService.getBestScore();
      if (!mounted) return;
      setBestScore(score);
      bestScoreRef.current = score;
      engine.startGame(score);
    };
    loadBest();

    engine.onStateChange = () => {
      if (mounted) setGameState(engine.getState());
    };

    engine.onGameOver = () => {
      HapticService.heavy();
      AudioService.playSfx(SfxType.hit);
      if (mounted) setShowGameOver(true);
      if (engine.displayScore > bestScoreRef.current) {
        bestScoreRef.current = engine.displayScore;
        if (mounted) setBestScore(engine.displayScore);
        StorageService.saveBestScore(engine.displayScore);
      }
    };

    engine.onNearMiss = () => {
      HapticService.medium();
      AudioService.playSfx(SfxType.nearMiss);
    };

    engine.onFreeze = () => AudioService.playSfx(SfxType.freeze);
    engine.onUnfreeze = () => AudioService.playSfx(SfxType.unfreeze);

    return () => {
      mounted = false;
      engine.onStateChange = undefined;
      engine.onGameOver = undefined;
    };
  }, [engine]);

  // Tick callback for useGameLoop — triggers re-render
  const onTick = useCallback(() => {
    setGameState(engine.getState());
  }, [engine]);

  useGameLoop(engine, onTick);

  const onGestureEvent = useCallback((event: PanGestureHandlerGestureEvent) => {
    const { x } = event.nativeEvent;
    engine.onTouchMove(x);
  }, [engine]);

  const onHandlerStateChange = useCallback((event: any) => {
    const { state: s, x } = event.nativeEvent;
    if (s === State.BEGAN) {
      engine.onTouchDown(x);
    } else if (s === State.END || s === State.CANCELLED) {
      engine.onTouchUp();
    }
  }, [engine]);

  const handleRetry = useCallback(() => {
    if (retryGuardRef.current) return;
    retryGuardRef.current = true;
    setShowGameOver(false);
    engine.startGame(bestScoreRef.current);
    setTimeout(() => { retryGuardRef.current = false; }, 300);
  }, [engine]);

  return (
    <View style={styles.container}>
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        <View style={styles.container}>
          <GameRenderer engine={engine} width={width} height={height} />
          <HUD gameState={gameState} />
          {showGameOver && (
            <GameOverScreen 
              score={engine.displayScore} 
              bestScore={bestScore} 
              onRetry={handleRetry} 
              onMenu={onMenu} 
            />
          )}
        </View>
      </PanGestureHandler>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
});
