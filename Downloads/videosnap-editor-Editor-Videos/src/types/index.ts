export type AspectRatio = '9:16' | '16:9' | '1:1';

export type AnimationType = 'none' | 'fadeIn' | 'fadeOut' | 'fadeBoth' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'zoomIn' | 'zoomOut' | 'bounce';

export type FontWeight = 'normal' | 'bold';

export type TextAlign = 'left' | 'center' | 'right';

export type BackgroundType = 'none' | 'solid' | 'gradient' | 'blur' | 'image';

export interface TextOverlay {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  bgColor: string;
  bgOpacity: number;
  fontWeight: FontWeight;
  startTime: number;
  endTime: number;
  animation: AnimationType;
  padding: number;
  borderRadius: number;
  textAlign: TextAlign;
  boxWidth: number;
  boxHeight: number;
}

export interface FilterPreset {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  sepia: number;
  grayscale: number;
}

export interface BackgroundEffect {
  id?: string;
  type: BackgroundType;
  value: string;
}

export interface BorderEffect {
  type: 'solid' | 'gradient';
  color?: string;
  gradient?: string;
  width: number;
}
