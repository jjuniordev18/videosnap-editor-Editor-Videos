import { create } from 'zustand';
import { generateId } from '@/lib/video-utils';
import { defaultFilters } from '@/lib/filter-presets';
import type { TextOverlay, AspectRatio } from '@/types';

export type TransitionType = 'none' | 'fade' | 'dissolve' | 'wipe-left' | 'wipe-right' | 'wipe-up' | 'wipe-down' | 'blur' | 'zoom';

export interface Marker {
  id: string;
  time: number;
  label: string;
  color: string;
}

export interface HistoryEntry {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  sepia: number;
  grayscale: number;
  textOverlays: TextOverlay[];
  trimStart: number;
  trimEnd: number;
  currentTransition: TransitionType;
  transitionDuration: number;
  markers: Marker[];
}

export interface VideoState {
  videoFile: File | null;
  videoUrl: string | null;
  videoDuration: number;
  videoWidth: number;
  videoHeight: number;
  videoLoading: boolean;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  playbackSpeed: number;
  trimStart: number;
  trimEnd: number;
  timelineZoom: number;
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  sepia: number;
  grayscale: number;
  textOverlays: TextOverlay[];
  selectedOverlayId: string | null;
  aspectRatio: AspectRatio;
  isExporting: boolean;
  exportProgress: number;
  isDetectingVoice: boolean;
  rightPanelTab: 'filters' | 'text' | 'settings' | 'voice' | 'background' | 'animation' | 'border' | 'transition' | 'audio' | 'crop' | 'watermark';
  canUndo: boolean;
  watermarkEnabled: boolean;
  watermarkArea: { x: number; y: number; width: number; height: number } | null;
  canRedo: boolean;
  currentTransition: TransitionType;
  transitionDuration: number;
  markers: Marker[];
  history: HistoryEntry[];
  historyIndex: number;
  splitPoints: number[];
  theme: 'dark' | 'light' | 'professional' | 'creative' | 'nature' | 'sunset';
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light' | 'professional' | 'creative' | 'nature' | 'sunset') => void;
  setVideoFile: (file: File) => void;
  setVideoUrl: (url: string | null) => void;
  setVideoDuration: (duration: number) => void;
  setVideoDimensions: (width: number, height: number) => void;
  setVideoLoading: (loading: boolean) => void;
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  setVolume: (volume: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  setTrimStart: (time: number) => void;
  setTrimEnd: (time: number) => void;
  setTimelineZoom: (zoom: number) => void;
  saveToHistory: () => void;
  setFilter: (filter: string, value: number) => void;
  resetFilters: () => void;
  applyPreset: (preset: typeof defaultFilters) => void;
  addTextOverlay: (videoDuration?: number) => void;
  updateTextOverlay: (id: string, updates: Partial<TextOverlay>) => void;
  removeTextOverlay: (id: string) => void;
  setSelectedOverlayId: (id: string | null) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setIsExporting: (exporting: boolean) => void;
  setExportProgress: (progress: number) => void;
  setRightPanelTab: (tab: 'filters' | 'text' | 'settings' | 'voice' | 'background' | 'animation' | 'border' | 'transition' | 'audio' | 'crop' | 'watermark') => void;
  setIsDetectingVoice: (detecting: boolean) => void;
  setWatermarkEnabled: (enabled: boolean) => void;
  setWatermarkArea: (area: { x: number; y: number; width: number; height: number } | null) => void;
  addTextOverlayWithData: (data: Partial<TextOverlay>) => string;
  resetEditor: () => void;
  undo: () => void;
  redo: () => void;
  setCurrentTransition: (transition: TransitionType) => void;
  setTransitionDuration: (duration: number) => void;
  addMarker: (time: number, label?: string, color?: string) => void;
  removeMarker: (id: string) => void;
  updateMarker: (id: string, updates: Partial<Marker>) => void;
  clearMarkers: () => void;
  setInPoint: () => void;
  setOutPoint: () => void;
  splitAtPlayhead: () => void;
  removeSplitPoint: (time: number) => void;
  clearAllSplitPoints: () => void;
  setTrimEndToPoint: (pointTime: number) => void;
  togglePlayPause: () => void;
  seekForward: (seconds?: number) => void;
  seekBackward: (seconds?: number) => void;
  goToStart: () => void;
  goToEnd: () => void;
  goToMarker: (marker: Marker) => void;
}

const initialState = {
  videoFile: null as File | null,
  videoUrl: null as string | null,
  videoDuration: 0,
  videoWidth: 0,
  videoHeight: 0,
  videoLoading: false,
  isPlaying: false,
  currentTime: 0,
  volume: 1,
  playbackSpeed: 1,
  trimStart: 0,
  trimEnd: 0,
  timelineZoom: 1,
  brightness: defaultFilters.brightness,
  contrast: defaultFilters.contrast,
  saturation: defaultFilters.saturation,
  hueRotate: defaultFilters.hueRotate,
  blur: defaultFilters.blur,
  sepia: defaultFilters.sepia,
  grayscale: defaultFilters.grayscale,
  textOverlays: [] as TextOverlay[],
  selectedOverlayId: null as string | null,
  aspectRatio: '9:16' as AspectRatio,
  isExporting: false,
  exportProgress: 0,
  isDetectingVoice: false,
  rightPanelTab: 'filters' as const,
  canUndo: false,
  canRedo: false,
  currentTransition: 'none' as TransitionType,
  transitionDuration: 0.5,
  markers: [] as Marker[],
  history: [] as HistoryEntry[],
  historyIndex: -1,
  splitPoints: [] as number[],
  theme: 'dark' as 'dark' | 'light',
  watermarkEnabled: false,
  watermarkArea: null,
};

export const useEditorStore = create<VideoState>((set, get) => ({
  ...initialState,

  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  
  setTheme: (theme) => set({ theme }),

  setVideoFile: (file) => {
    const url = URL.createObjectURL(file);
    set({ videoFile: file, videoUrl: url, videoLoading: true });
  },

  setVideoUrl: (url) => set({ videoUrl: url }),

  setVideoDuration: (duration) => set({ videoDuration: duration, trimEnd: duration }),

  setVideoDimensions: (width, height) => set({ videoWidth: width, videoHeight: height }),

  setVideoLoading: (loading) => set({ videoLoading: loading }),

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

  saveToHistory: () =>
    set((state) => {
      const snapshot: HistoryEntry = {
        brightness: state.brightness,
        contrast: state.contrast,
        saturation: state.saturation,
        hueRotate: state.hueRotate,
        blur: state.blur,
        sepia: state.sepia,
        grayscale: state.grayscale,
        textOverlays: JSON.parse(JSON.stringify(state.textOverlays)),
        trimStart: state.trimStart,
        trimEnd: state.trimEnd,
        currentTransition: state.currentTransition,
        transitionDuration: state.transitionDuration,
        markers: JSON.parse(JSON.stringify(state.markers)),
      };
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(snapshot);
      if (newHistory.length > 50) newHistory.shift();
      return {
        history: newHistory,
        historyIndex: newHistory.length - 1,
        canUndo: true,
        canRedo: false,
      };
    }),

  setFilter: (filter, value) => {
    set({ [filter]: value });
    get().saveToHistory();
  },

  resetFilters: () => {
    set({
      brightness: defaultFilters.brightness,
      contrast: defaultFilters.contrast,
      saturation: defaultFilters.saturation,
      hueRotate: defaultFilters.hueRotate,
      blur: defaultFilters.blur,
      sepia: defaultFilters.sepia,
      grayscale: defaultFilters.grayscale,
    });
    get().saveToHistory();
  },

  applyPreset: (preset) => {
    set({
      brightness: preset.brightness,
      contrast: preset.contrast,
      saturation: preset.saturation,
      hueRotate: preset.hueRotate,
      blur: preset.blur,
      sepia: preset.sepia,
      grayscale: preset.grayscale,
    });
    get().saveToHistory();
  },

  addTextOverlay: (videoDuration = 0) => {
    const id = generateId();
    const duration = videoDuration > 0 ? videoDuration : 5;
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
      endTime: duration,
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
      rightPanelTab: 'text',
    }));
    get().saveToHistory();
  },

  updateTextOverlay: (id, updates) => {
    set((state) => ({
      textOverlays: state.textOverlays.map((o) =>
        o.id === id ? { ...o, ...updates } : o
      ),
    }));
    get().saveToHistory();
  },

  removeTextOverlay: (id) => {
    set((state) => ({
      textOverlays: state.textOverlays.filter((o) => o.id !== id),
      selectedOverlayId:
        state.selectedOverlayId === id ? null : state.selectedOverlayId,
    }));
    get().saveToHistory();
  },

  setSelectedOverlayId: (id) => set({ selectedOverlayId: id }),

  setAspectRatio: (ratio) => set({ aspectRatio: ratio }),

  setIsExporting: (exporting) => set({ isExporting: exporting }),

  setExportProgress: (progress) => set({ exportProgress: progress }),

  setRightPanelTab: (tab) => set({ rightPanelTab: tab }),

  setIsDetectingVoice: (detecting) => set({ isDetectingVoice: detecting }),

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
      rightPanelTab: 'text',
    }));
    return id;
  },

  undo: () => {
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const historyItem = state.history[newIndex];
      return {
        ...historyItem,
        historyIndex: newIndex,
        canUndo: newIndex > 0,
        canRedo: true,
      };
    });
  },

  redo: () => {
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const historyItem = state.history[newIndex];
      return {
        ...historyItem,
        historyIndex: newIndex,
        canUndo: true,
        canRedo: newIndex < state.history.length - 1,
      };
    });
  },

  resetEditor: () => {
    const { videoUrl } = get();
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    set({ ...initialState });
  },

  setCurrentTransition: (transition) => {
    set({ currentTransition: transition });
    get().saveToHistory();
  },

  setTransitionDuration: (duration) => {
    set({ transitionDuration: duration });
    get().saveToHistory();
  },

  addMarker: (time, label = 'Marker', color = '#3b82f6') => {
    const id = generateId();
    set((state) => ({
      markers: [...state.markers, { id, time, label, color }]
        .sort((a, b) => a.time - b.time),
    }));
    get().saveToHistory();
  },

  removeMarker: (id) => {
    set((state) => ({
      markers: state.markers.filter((m) => m.id !== id),
    }));
    get().saveToHistory();
  },

  updateMarker: (id, updates) => {
    set((state) => ({
      markers: state.markers.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    }));
    get().saveToHistory();
  },

  clearMarkers: () => {
    set({ markers: [] });
    get().saveToHistory();
  },

  setInPoint: () => {
    const { currentTime } = get();
    set({ trimStart: currentTime });
    get().saveToHistory();
  },

  setOutPoint: () => {
    const { currentTime } = get();
    set({ trimEnd: currentTime });
    get().saveToHistory();
  },

  splitAtPlayhead: () => {
    const { currentTime, splitPoints } = get();
    if (!splitPoints.includes(currentTime)) {
      set({ splitPoints: [...splitPoints, currentTime].sort((a, b) => a - b) });
      get().saveToHistory();
    }
  },

  removeSplitPoint: (time: number) => {
    const { splitPoints } = get();
    set({ splitPoints: splitPoints.filter((p) => p !== time) });
    get().saveToHistory();
  },

  clearAllSplitPoints: () => {
    set({ splitPoints: [] });
    get().saveToHistory();
  },

  setTrimEndToPoint: (pointTime: number) => {
    set({ trimEnd: pointTime });
    get().saveToHistory();
  },

  togglePlayPause: () => {
    const { isPlaying, setIsPlaying } = get();
    setIsPlaying(!isPlaying);
  },

  seekForward: (seconds = 5) => {
    const { currentTime, videoDuration, setCurrentTime } = get();
    setCurrentTime(Math.min(videoDuration, currentTime + seconds));
  },

  seekBackward: (seconds = 5) => {
    const { currentTime, setCurrentTime } = get();
    setCurrentTime(Math.max(0, currentTime - seconds));
  },

  goToStart: () => {
    const { setCurrentTime, trimStart } = get();
    setCurrentTime(trimStart);
  },

  goToEnd: () => {
    const { setCurrentTime, trimEnd } = get();
    setCurrentTime(trimEnd);
  },

  goToMarker: (marker) => {
    const { setCurrentTime } = get();
    setCurrentTime(marker.time);
  },

  setWatermarkEnabled: (enabled) => set({ watermarkEnabled: enabled }),
  
  setWatermarkArea: (area) => set({ watermarkArea: area }),
}));