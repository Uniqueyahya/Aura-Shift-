import { Audio } from 'expo-av';
import { StorageService } from './StorageService';

export enum SfxType {
  tapStart,
  nearMiss,
  hit,
  revive,
  freeze,
  unfreeze,
  combo,
  warning,
  forcedFlow,
  newBest,
}

export const AudioService = {
  sfxEnabled: true,
  musicEnabled: true,
  
  async init() {
    const settings = await StorageService.getSettings();
    this.sfxEnabled = settings.sound;
    // For now, we'll just handle SFX enabled state
  },

  async playSfx(type: SfxType) {
    if (!this.sfxEnabled) return;
    // TODO: Implement playback when assets are added
    console.log(`Playing SFX: ${SfxType[type]}`);
  },
};
