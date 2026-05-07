import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Theme } from '../theme';
import { GameEngineState } from '../types';
import { GameConfig } from '../constants';

interface HUDProps {
  gameState: GameEngineState;
}

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const meterWidth = width - 80;
  const focusPercent = gameState.focusMeter / GameConfig.focusMax;
  const fillWidth = focusPercent * meterWidth;
  const fillColor = gameState.forcedFlow ? Theme.colors.danger : Theme.colors.aura;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Top HUD: Score — respects notch/status bar */}
      <View style={[styles.topRow, { marginTop: insets.top + 8 }]}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{gameState.displayScore}</Text>
        </View>
        
        {gameState.combo > 1 && (
          <View style={styles.comboContainer}>
            <Text style={styles.comboValue}>x{gameState.comboMultiplier.toFixed(1)}</Text>
            <Text style={styles.comboLabel}>COMBO</Text>
          </View>
        )}
      </View>

      {/* Bottom HUD: Focus Meter — respects navigation bar */}
      <View style={[styles.bottomRow, { marginBottom: insets.bottom + 16 }]}>
        <View style={styles.focusMeterContainer}>
          <View style={[styles.focusMeterBackground, { width: meterWidth }]}>
            <View style={[styles.focusMeterFill, { width: fillWidth, backgroundColor: fillColor }]} />
          </View>
          <Text style={styles.focusLabel}>{gameState.forcedFlow ? 'FORCED FLOW' : 'FOCUS'}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    padding: Theme.spacing.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scoreContainer: {
    alignItems: 'flex-start',
  },
  scoreLabel: {
    color: Theme.colors.textDim,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  scoreValue: {
    color: Theme.colors.text,
    fontSize: 48,
    fontWeight: '900',
  },
  comboContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  comboValue: {
    color: Theme.colors.accent,
    fontSize: 24,
    fontWeight: 'bold',
  },
  comboLabel: {
    color: Theme.colors.accent,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  bottomRow: {},
  focusMeterContainer: {
    alignItems: 'center',
  },
  focusMeterBackground: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  focusMeterFill: {
    height: '100%',
    borderRadius: 4,
  },
  focusLabel: {
    color: Theme.colors.textDim,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
