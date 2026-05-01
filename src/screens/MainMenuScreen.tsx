import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Theme } from '../theme';
import { NeonButton } from '../components/NeonButton';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MainMenuScreenProps {
  onPlay: () => void;
  onSettings: () => void;
  bestScore: number;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({ onPlay, onSettings, bestScore }) => {
  return (
    <View style={styles.container}>
      {/* Decorative background circles */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <View style={styles.bgCircle3} />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.titlePrefix}>AURA</Text>
          <Text style={styles.titleSuffix}>SHIFT</Text>
          <View style={styles.divider} />
          {bestScore > 0 && (
             <Text style={styles.bestScore}>BEST: {bestScore}</Text>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <NeonButton title="Play" onPress={onPlay} variant="accent" />
          <NeonButton title="Settings" onPress={onSettings} variant="primary" />
        </View>
        
        <Text style={styles.footer}>HOLD TO FLOW • RELEASE TO SHIFT</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  bgCircle1: {
    position: 'absolute',
    right: -30,
    top: SCREEN_HEIGHT * 0.15,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Theme.colors.primary,
    opacity: 0.06,
  },
  bgCircle2: {
    position: 'absolute',
    left: -40,
    bottom: SCREEN_HEIGHT * 0.2,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Theme.colors.secondary,
    opacity: 0.05,
  },
  bgCircle3: {
    position: 'absolute',
    left: SCREEN_WIDTH * 0.3,
    top: SCREEN_HEIGHT * 0.35,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Theme.colors.accent,
    opacity: 0.03,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 100,
  },
  header: {
    alignItems: 'center',
  },
  titlePrefix: {
    color: Theme.colors.text,
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: 8,
    lineHeight: 80,
  },
  titleSuffix: {
    color: Theme.colors.accent,
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: 8,
    lineHeight: 80,
  },
  divider: {
    width: 60,
    height: 4,
    backgroundColor: Theme.colors.aura,
    marginVertical: 20,
    borderRadius: 2,
  },
  bestScore: {
    color: Theme.colors.textDim,
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 4,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 60,
  },
  footer: {
    color: Theme.colors.textDim,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    opacity: 0.5,
  },
});
