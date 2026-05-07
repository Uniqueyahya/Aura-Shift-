import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { MainMenuScreen } from './src/screens/MainMenuScreen';
import { GameScreen } from './src/screens/GameScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StorageService } from './src/services/StorageService';
import { HapticService } from './src/services/HapticService';
import { AudioService } from './src/services/AudioService';
import { Theme } from './src/theme';

type Screen = 'menu' | 'game' | 'settings';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [bestScore, setBestScore] = useState(0);

  useEffect(() => {
    const init = async () => {
      await HapticService.init();
      await AudioService.init();
      const score = await StorageService.getBestScore();
      setBestScore(score);
    };
    init();
  }, []);

  const handlePlay = useCallback(() => {
    HapticService.light();
    setCurrentScreen('game');
  }, []);

  const handleSettings = useCallback(() => {
    HapticService.light();
    setCurrentScreen('settings');
  }, []);

  const handleMenu = useCallback(async () => {
    HapticService.light();
    const score = await StorageService.getBestScore();
    setBestScore(score);
    setCurrentScreen('menu');
  }, []);

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.container}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        
        {currentScreen === 'menu' && (
          <MainMenuScreen 
            onPlay={handlePlay} 
            onSettings={handleSettings} 
            bestScore={bestScore} 
          />
        )}

        {currentScreen === 'game' && (
          <GameScreen onMenu={handleMenu} />
        )}

        {currentScreen === 'settings' && (
          <SettingsScreen onBack={handleMenu} />
        )}
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
});
