import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Theme } from '../theme';

interface NeonButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'accent';
}

export const NeonButton: React.FC<NeonButtonProps> = ({ title, onPress, variant = 'primary' }) => {
  const colorMap = {
    primary: Theme.colors.primary,
    secondary: Theme.colors.secondary,
    accent: Theme.colors.accent,
  };

  const color = colorMap[variant];

  return (
    <TouchableOpacity style={[styles.button, { borderColor: color }]} onPress={onPress}>
      <Text style={[styles.buttonText, { color }]}>{title.toUpperCase()}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 2,
    alignItems: 'center',
    marginVertical: Theme.spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 4,
  },
});
