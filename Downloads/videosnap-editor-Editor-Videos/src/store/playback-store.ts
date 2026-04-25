import { create } from 'zustand';

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  playbackSpeed: number;
  trimStart: number;
  trimEnd: number;
  timelineZoom: number;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  setTrimStart: (time: number) => void;
  setTrimEnd: (time: number) => void;
  setTimelineZoom: (zoom: number) => void;
}

export const usePlaybackStore = create<PlaybackState>((set) => ({
  isPlaying: false,
  currentTime: 0,
  volume: 1,
  playbackSpeed: 1,
  trimStart: 0,
  trimEnd: 0,
  timelineZoom: 1,

  setIsPlaying: (playing) => set({ isPlaying: playing }),

  setCurrentTime: (time) => set({ currentTime: time }),

  setVolume: (volume) => set({ volume }),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  setTrimStart: (time) =>
    set((state) => ({
      trimStart: Math.min(time, state.trimEnd - 0.1),
      currentTime: Math.max(state.currentTime, time),
    })),

  setTrimEnd: (time) =>
    set((state) => ({
      trimEnd: Math.max(time, state.trimStart + 0.1),
      currentTime: Math.min(state.currentTime, time),
    })),

  setTimelineZoom: (zoom) => set({ timelineZoom: Math.max(0.5, Math.min(5, zoom)) }),
}));
