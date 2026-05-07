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
  },

  async playSfx(_type: SfxType) {
    if (!this.sfxEnabled) return;
    // TODO: Implement actual playback when sound assets are added.
    // Audio files should be loaded once via Audio.Sound.createAsync()
    // and cached, then replayed via sound.replayAsync().
  },
};
