import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  BEST_SCORE: 'aura_shift_best_score',
  SETTINGS: 'aura_shift_settings',
};

export const StorageService = {
  async getBestScore(): Promise<number> {
    try {
      const val = await AsyncStorage.getItem(KEYS.BEST_SCORE);
      return val ? parseInt(val, 10) : 0;
    } catch {
      return 0;
    }
  },

  async saveBestScore(score: number): Promise<void> {
    try {
      const current = await this.getBestScore();
      if (score > current) {
        await AsyncStorage.setItem(KEYS.BEST_SCORE, score.toString());
      }
    } catch (e) {
      console.error('Failed to save best score', e);
    }
  },

  async getSettings(): Promise<any> {
    try {
      const val = await AsyncStorage.getItem(KEYS.SETTINGS);
      return val ? JSON.parse(val) : { sound: true, haptic: true };
    } catch {
      return { sound: true, haptic: true };
    }
  },

  async saveSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  },
};
