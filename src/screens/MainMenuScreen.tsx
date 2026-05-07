import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Theme } from '../theme';
import { NeonButton } from '../components/NeonButton';

interface MainMenuScreenProps {
  onPlay: () => void;
  onSettings: () => void;
  bestScore: number;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({ onPlay, onSettings, bestScore }) => {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Scale factors for different screen sizes (reference: 400×800)
  const fontScale = Math.min(width / 400, 1.2);
  const titleSize = Math.round(72 * fontScale);

  return (
    <View style={styles.container}>
      {/* Decorative background circles — positioned relative to current screen */}
      <View style={[styles.bgCircle1, { top: height * 0.15 }]} />
      <View style={[styles.bgCircle2, { bottom: height * 0.2 }]} />
      <View style={[styles.bgCircle3, { left: width * 0.3, top: height * 0.35 }]} />

      <View style={[styles.content, {
        paddingTop: insets.top + height * 0.08,
        paddingBottom: insets.bottom + height * 0.05,
      }]}>
        <View style={styles.header}>
          <Text style={[styles.titlePrefix, { fontSize: titleSize, lineHeight: titleSize * 1.1 }]}>AURA</Text>
          <Text style={[styles.titleSuffix, { fontSize: titleSize, lineHeight: titleSize * 1.1 }]}>SHIFT</Text>
          <View style={styles.divider} />
          {bestScore > 0 && (
             <Text style={styles.bestScore}>BEST: {bestScore}</Text>
          )}
        </View>

        <View style={[styles.buttonContainer, { paddingHorizontal: width * 0.15 }]}>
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
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Theme.colors.primary,
    opacity: 0.06,
  },
  bgCircle2: {
    position: 'absolute',
    left: -40,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Theme.colors.secondary,
    opacity: 0.05,
  },
  bgCircle3: {
    position: 'absolute',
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
  },
  header: {
    alignItems: 'center',
  },
  titlePrefix: {
    color: Theme.colors.text,
    fontWeight: '900',
    letterSpacing: 8,
  },
  titleSuffix: {
    color: Theme.colors.accent,
    fontWeight: '900',
    letterSpacing: 8,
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
  },
  footer: {
    color: Theme.colors.textDim,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    opacity: 0.5,
  },
});
