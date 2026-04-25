import { create } from 'zustand';

export interface AudioSettings {
  volume: number;
  fadeIn: number;
  fadeOut: number;
  noiseReduction: number;
  eqBass: number;
  eqMid: number;
  eqTreble: number;
  voiceEnhance: boolean;
  normalize: boolean;
}

interface AudioStore extends AudioSettings {
  setVolume: (volume: number) => void;
  setFadeIn: (seconds: number) => void;
  setFadeOut: (seconds: number) => void;
  setNoiseReduction: (level: number) => void;
  setEqBass: (value: number) => void;
  setEqMid: (value: number) => void;
  setEqTreble: (value: number) => void;
  setVoiceEnhance: (enabled: boolean) => void;
  setNormalize: (enabled: boolean) => void;
  resetAudio: () => void;
}

const initialState: AudioSettings = {
  volume: 1,
  fadeIn: 0,
  fadeOut: 0,
  noiseReduction: 0,
  eqBass: 0,
  eqMid: 0,
  eqTreble: 0,
  voiceEnhance: false,
  normalize: false,
};

export const useAudioStore = create<AudioStore>((set) => ({
  ...initialState,

  setVolume: (volume) => set({ volume: Math.max(0, Math.min(2, volume)) }),
  setFadeIn: (seconds) => set({ fadeIn: Math.max(0, Math.min(5, seconds)) }),
  setFadeOut: (seconds) => set({ fadeOut: Math.max(0, Math.min(5, seconds)) }),
  setNoiseReduction: (level) => set({ noiseReduction: Math.max(0, Math.min(100, level)) }),
  setEqBass: (value) => set({ eqBass: Math.max(-12, Math.min(12, value)) }),
  setEqMid: (value) => set({ eqMid: Math.max(-12, Math.min(12, value)) }),
  setEqTreble: (value) => set({ eqTreble: Math.max(-12, Math.min(12, value)) }),
  setVoiceEnhance: (enabled) => set({ voiceEnhance: enabled }),
  setNormalize: (enabled) => set({ normalize: enabled }),
  resetAudio: () => set(initialState),
}));