import { create } from 'zustand';
import { defaultFilters } from '@/lib/filter-presets';

export interface FilterState {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  sepia: number;
  grayscale: number;
  setFilter: (filter: string, value: number) => void;
  resetFilters: () => void;
  applyPreset: (preset: typeof defaultFilters) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  ...defaultFilters,

  setFilter: (filter, value) => set({ [filter]: value }),

  resetFilters: () => set({ ...defaultFilters }),

  applyPreset: (preset) =>
    set({
      brightness: preset.brightness,
      contrast: preset.contrast,
      saturation: preset.saturation,
      hueRotate: preset.hueRotate,
      blur: preset.blur,
      sepia: preset.sepia,
      grayscale: preset.grayscale,
    }),
}));
