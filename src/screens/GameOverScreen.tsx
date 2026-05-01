import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Theme } from '../theme';
import { NeonButton } from '../components/NeonButton';

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  onRetry: () => void;
  onMenu: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, bestScore, onRetry, onMenu }) => {
  const isNewBest = score >= bestScore && score > 0;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>SHIFT</Text>
            <Text style={styles.subtitle}>ENDED</Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>SCORE</Text>
              <Text style={styles.statValue}>{score}</Text>
            </View>
            
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>BEST</Text>
              <Text style={styles.statValue}>{isNewBest ? score : bestScore}</Text>
              {isNewBest && <Text style={styles.newBestLabel}>NEW BEST!</Text>}
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <NeonButton title="Retry" onPress={onRetry} variant="accent" />
            <NeonButton title="Main Menu" onPress={onMenu} variant="primary" />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 100,
  },
  card: {
    width: '85%',
    padding: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.glassBorder,
    backgroundColor: 'rgba(15, 9, 22, 0.92)',
  },
  content: {
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  title: {
    color: Theme.colors.danger,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: 12,
  },
  subtitle: {
    color: Theme.colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 6,
    opacity: 0.7,
  },
  statsContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Theme.spacing.xl,
  },
  statBox: {
    alignItems: 'center',
  },
  statLabel: {
    color: Theme.colors.textDim,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 4,
  },
  statValue: {
    color: Theme.colors.text,
    fontSize: 32,
    fontWeight: '900',
  },
  newBestLabel: {
    color: Theme.colors.aura,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
  },
  buttonContainer: {
    width: '100%',
  },
});
