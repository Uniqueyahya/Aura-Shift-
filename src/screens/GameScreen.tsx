import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface GameScreenProps {
  onMenu: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ onMenu }) => {
  const engine = useMemo(() => {
    const e = new GameEngine();
    e.setScreenSize(SCREEN_WIDTH, SCREEN_HEIGHT);
    return e;
  }, []);

  const [gameState, setGameState] = useState(engine.getState());
  const [showGameOver, setShowGameOver] = useState(false);
  const [bestScore, setBestScore] = useState(0);

  useEffect(() => {
    const loadBest = async () => {
      const score = await StorageService.getBestScore();
      setBestScore(score);
      engine.startGame(score);
    };
    loadBest();

    engine.onStateChange = () => {
      setGameState(engine.getState());
    };

    engine.onGameOver = () => {
      HapticService.heavy();
      AudioService.playSfx(SfxType.hit);
      setShowGameOver(true);
      if (engine.displayScore > bestScore) {
        setBestScore(engine.displayScore);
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
      engine.onStateChange = undefined;
      engine.onGameOver = undefined;
    };
  }, [engine, bestScore]);

  useGameLoop(engine);

  const onGestureEvent = useCallback((event: PanGestureHandlerGestureEvent) => {
    const { x } = event.nativeEvent;
    engine.onTouchMove(x);
  }, [engine]);

  const onHandlerStateChange = useCallback((event: any) => {
    const { state, x } = event.nativeEvent;
    if (state === State.BEGAN) {
      engine.onTouchDown(x);
    } else if (state === State.END || state === State.CANCELLED) {
      engine.onTouchUp();
    }
  }, [engine]);

  const handleRetry = useCallback(() => {
    setShowGameOver(false);
    engine.startGame(bestScore);
  }, [engine, bestScore]);

  return (
    <View style={styles.container}>
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        <View style={styles.container}>
          <GameRenderer engine={engine} width={SCREEN_WIDTH} height={SCREEN_HEIGHT} />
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
