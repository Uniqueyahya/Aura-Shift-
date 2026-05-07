import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Theme } from '../theme';
import { StorageService } from '../services/StorageService';
import { HapticService } from '../services/HapticService';
import { AudioService } from '../services/AudioService';
import { NeonButton } from '../components/NeonButton';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState({ sound: true, haptic: true });

  useEffect(() => {
    const load = async () => {
      const s = await StorageService.getSettings();
      setSettings(s);
    };
    load();
  }, []);

  const toggleSound = (val: boolean) => {
    const newSettings = { ...settings, sound: val };
    setSettings(newSettings);
    StorageService.saveSettings(newSettings);
    AudioService.sfxEnabled = val;
    HapticService.light();
  };

  const toggleHaptic = (val: boolean) => {
    const newSettings = { ...settings, haptic: val };
    setSettings(newSettings);
    StorageService.saveSettings(newSettings);
    HapticService.enabled = val;
    HapticService.light();
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.card}>
        <Text style={styles.title}>SETTINGS</Text>
        
        <View style={styles.row}>
          <Text style={styles.label}>SOUND EFFECTS</Text>
          <Switch 
            value={settings.sound} 
            onValueChange={toggleSound}
            trackColor={{ false: '#333', true: Theme.colors.primary }}
          />
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>HAPTIC FEEDBACK</Text>
          <Switch 
            value={settings.haptic} 
            onValueChange={toggleHaptic}
            trackColor={{ false: '#333', true: Theme.colors.primary }}
          />
        </View>

        <View style={styles.spacer} />
        
        <NeonButton title="Back" onPress={onBack} variant="accent" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
  },
  card: {
    width: '85%',
    padding: Theme.spacing.xl,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.glassBorder,
    backgroundColor: 'rgba(15, 9, 22, 0.92)',
  },
  title: {
    color: Theme.colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: Theme.spacing.xl,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: Theme.spacing.md,
  },
  label: {
    color: Theme.colors.textDim,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  spacer: {
    height: 40,
  },
});
