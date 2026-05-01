import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Theme } from '../theme';
import { GameEngineState } from '../types';
import { GameConfig } from '../constants';

interface HUDProps {
  gameState: GameEngineState;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const METER_WIDTH = SCREEN_WIDTH - 80;

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const focusPercent = gameState.focusMeter / GameConfig.focusMax;
  const fillWidth = focusPercent * METER_WIDTH;
  const fillColor = gameState.forcedFlow ? Theme.colors.danger : Theme.colors.aura;

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Top HUD: Score */}
      <View style={styles.topRow}>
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

      {/* Bottom HUD: Focus Meter */}
      <View style={styles.bottomRow}>
        <View style={styles.focusMeterContainer}>
          <View style={styles.focusMeterBackground}>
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
    marginTop: 40,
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
  bottomRow: {
    marginBottom: 40,
  },
  focusMeterContainer: {
    alignItems: 'center',
  },
  focusMeterBackground: {
    width: METER_WIDTH,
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
