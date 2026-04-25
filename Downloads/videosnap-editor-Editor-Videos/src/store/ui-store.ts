import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UIState {
  rightPanelTab: 'filters' | 'text' | 'settings' | 'voice';
  isExporting: boolean;
  exportProgress: number;
  isDetectingVoice: boolean;
  theme: 'dark' | 'light';
  setRightPanelTab: (tab: 'filters' | 'text' | 'settings' | 'voice') => void;
  setIsExporting: (exporting: boolean) => void;
  setExportProgress: (progress: number) => void;
  setIsDetectingVoice: (detecting: boolean) => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      rightPanelTab: 'filters',
      isExporting: false,
      exportProgress: 0,
      isDetectingVoice: false,
      theme: 'dark',

      setRightPanelTab: (tab) => set({ rightPanelTab: tab }),

      setIsExporting: (exporting) => set({ isExporting: exporting }),

      setExportProgress: (progress) => set({ exportProgress: progress }),

      setIsDetectingVoice: (detecting) => set({ isDetectingVoice: detecting }),

      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    {
      name: 'videosnap-ui-storage',
    }
  )
);
