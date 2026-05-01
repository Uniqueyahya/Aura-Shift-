import * as Haptics from 'expo-haptics';
import { StorageService } from './StorageService';

export const HapticService = {
  enabled: true,

  async init() {
    const settings = await StorageService.getSettings();
    this.enabled = settings.haptic;
  },

  light() {
    if (this.enabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  },

  medium() {
    if (this.enabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  },

  heavy() {
    if (this.enabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  },
};
