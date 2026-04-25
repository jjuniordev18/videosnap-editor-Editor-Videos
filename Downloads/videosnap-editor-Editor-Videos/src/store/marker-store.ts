import { create } from 'zustand';
import { generateId } from '@/lib/video-utils';

export interface Marker {
  id: string;
  time: number;
  label: string;
  color: string;
}

export interface MarkerStore {
  markers: Marker[];
  addMarker: (time: number, label?: string, color?: string) => void;
  removeMarker: (id: string) => void;
  updateMarker: (id: string, updates: Partial<Marker>) => void;
  clearMarkers: () => void;
}

export const useMarkerStore = create<MarkerStore>((set) => ({
  markers: [],

  addMarker: (time, label = 'Marker', color = '#3b82f6') => {
    const id = generateId();
    set((state) => ({
      markers: [...state.markers, { id, time, label, color }]
        .sort((a, b) => a.time - b.time),
    }));
  },

  removeMarker: (id) => {
    set((state) => ({
      markers: state.markers.filter((m) => m.id !== id),
    }));
  },

  updateMarker: (id, updates) => {
    set((state) => ({
      markers: state.markers.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    }));
  },

  clearMarkers: () => set({ markers: [] }),
}));