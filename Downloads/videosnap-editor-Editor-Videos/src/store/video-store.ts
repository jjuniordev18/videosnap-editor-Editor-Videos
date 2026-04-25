import { create } from 'zustand';
import type { AspectRatio, BackgroundEffect, BorderEffect } from '@/types';

export interface CropArea {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface VideoState {
  videoFile: File | null;
  videoUrl: string | null;
  videoDuration: number;
  videoWidth: number;
  videoHeight: number;
  videoLoading: boolean;
  aspectRatio: AspectRatio;
  rotation: number;
  background: BackgroundEffect | null;
  border: BorderEffect | null;
  crop: CropArea;
  setVideoFile: (file: File) => void;
  setVideoUrl: (url: string | null) => void;
  setVideoDuration: (duration: number) => void;
  setVideoDimensions: (width: number, height: number) => void;
  setVideoLoading: (loading: boolean) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setRotation: (rotation: number) => void;
  rotateVideo: () => void;
  setBackground: (background: BackgroundEffect | null) => void;
  setBorder: (border: BorderEffect | null) => void;
  setCrop: (crop: Partial<CropArea>) => void;
  resetCrop: () => void;
}

const defaultCrop: CropArea = {
  top: 0,
  bottom: 0,
  left: 0,
  right: 0,
};

export const useVideoStore = create<VideoState>((set) => ({
  videoFile: null,
  videoUrl: null,
  videoDuration: 0,
  videoWidth: 0,
  videoHeight: 0,
  videoLoading: false,
  aspectRatio: '9:16',
  rotation: 0,
  background: null,
  border: null,
  crop: defaultCrop,

  setVideoFile: (file) => {
    const url = URL.createObjectURL(file);
    set({ videoFile: file, videoUrl: url, videoLoading: true });
  },

  setVideoUrl: (url) => set({ videoUrl: url }),

  setVideoDuration: (duration) => set({ videoDuration: duration }),

  setVideoDimensions: (width, height) => set({ videoWidth: width, videoHeight: height }),

  setVideoLoading: (loading) => set({ videoLoading: loading }),

  setAspectRatio: (ratio) => set({ aspectRatio: ratio }),

  setRotation: (rotation) => set({ rotation }),

  rotateVideo: () => set((state) => ({ rotation: (state.rotation + 90) % 360 })),

  setBackground: (background) => set({ background }),

  setBorder: (border) => set({ border }),

  setCrop: (crop) => set((state) => ({ crop: { ...state.crop, ...crop } })),

  resetCrop: () => set({ crop: defaultCrop }),
}));
