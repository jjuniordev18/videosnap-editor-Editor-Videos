import { create } from 'zustand';
import { generateId } from '@/lib/video-utils';
import type { TextOverlay } from '@/types';

export interface OverlayState {
  textOverlays: TextOverlay[];
  selectedOverlayId: string | null;
  addTextOverlay: () => void;
  addTextOverlayWithData: (data: Partial<TextOverlay>) => string;
  updateTextOverlay: (id: string, updates: Partial<TextOverlay>) => void;
  removeTextOverlay: (id: string) => void;
  setSelectedOverlayId: (id: string | null) => void;
}

export const useOverlayStore = create<OverlayState>((set) => ({
  textOverlays: [],
  selectedOverlayId: null,

  addTextOverlay: () => {
    const id = generateId();
    const newOverlay: TextOverlay = {
      id,
      text: 'Novo Texto',
      x: 50,
      y: 90,
      fontSize: 28,
      color: '#ffffff',
      bgColor: '#000000',
      bgOpacity: 0.7,
      fontWeight: 'bold',
      startTime: 0,
      endTime: 5,
      animation: 'fadeBoth',
      padding: 12,
      borderRadius: 8,
      textAlign: 'center',
      boxWidth: 80,
      boxHeight: 20,
    };
    set((state) => ({
      textOverlays: [...state.textOverlays, newOverlay],
      selectedOverlayId: id,
    }));
  },

  addTextOverlayWithData: (data) => {
    const id = generateId();
    const newOverlay: TextOverlay = {
      id,
      text: 'Novo Texto',
      x: 50,
      y: 90,
      fontSize: 28,
      color: '#ffffff',
      bgColor: '#000000',
      bgOpacity: 0.7,
      fontWeight: 'bold',
      startTime: 0,
      endTime: 5,
      animation: 'fadeBoth',
      padding: 12,
      borderRadius: 8,
      textAlign: 'center',
      boxWidth: 80,
      boxHeight: 20,
      ...data,
    };
    set((state) => ({
      textOverlays: [...state.textOverlays, newOverlay],
      selectedOverlayId: id,
    }));
    return id;
  },

  updateTextOverlay: (id, updates) =>
    set((state) => ({
      textOverlays: state.textOverlays.map((o) =>
        o.id === id ? { ...o, ...updates } : o
      ),
    })),

  removeTextOverlay: (id) =>
    set((state) => ({
      textOverlays: state.textOverlays.filter((o) => o.id !== id),
      selectedOverlayId:
        state.selectedOverlayId === id ? null : state.selectedOverlayId,
    })),

  setSelectedOverlayId: (id) => set({ selectedOverlayId: id }),
}));
