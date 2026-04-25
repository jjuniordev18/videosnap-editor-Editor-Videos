export function formatTime(seconds: number, includeMs = false): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  
  if (includeMs) {
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  }
  
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getAspectRatioDimensions(ratio: '9:16' | '16:9' | '1:1'): { width: number; height: number } {
  switch (ratio) {
    case '9:16':
      return { width: 1080, height: 1920 };
    case '16:9':
      return { width: 1920, height: 1080 };
    case '1:1':
      return { width: 1080, height: 1080 };
    default:
      return { width: 1080, height: 1920 };
  }
}

export function getAspectRatioLabel(ratio: '9:16' | '16:9' | '1:1'): string {
  switch (ratio) {
    case '9:16':
      return '9:16 (Vertical)';
    case '16:9':
      return '16:9 (Horizontal)';
    case '1:1':
      return '1:1 (Quadrado)';
    default:
      return ratio;
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function generateId(): string {
  return `text-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export const ACCEPTED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
];

export const ACCEPTED_EXTENSIONS = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
