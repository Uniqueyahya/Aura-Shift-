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
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  },

  medium() {
    if (this.enabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  },

  heavy() {
    if (this.enabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }
  },
};
