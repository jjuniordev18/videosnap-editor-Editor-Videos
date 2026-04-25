export interface FilterPreset {
  id: string;
  name: string;
  icon: string;
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
    hueRotate: number;
    blur: number;
    sepia: number;
    grayscale: number;
  };
}

export const defaultFilters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueRotate: 0,
  blur: 0,
  sepia: 0,
  grayscale: 0,
};

export const filterPresets: FilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    icon: '🔄',
    filters: { ...defaultFilters },
  },
  {
    id: 'warm',
    name: 'Quente',
    icon: '🔥',
    filters: {
      brightness: 105,
      contrast: 105,
      saturation: 130,
      hueRotate: -10,
      blur: 0,
      sepia: 20,
      grayscale: 0,
    },
  },
  {
    id: 'cool',
    name: 'Frio',
    icon: '❄️',
    filters: {
      brightness: 105,
      contrast: 110,
      saturation: 110,
      hueRotate: 20,
      blur: 0,
      sepia: 0,
      grayscale: 0,
    },
  },
  {
    id: 'vintage',
    name: 'Vintage',
    icon: '📷',
    filters: {
      brightness: 110,
      contrast: 85,
      saturation: 70,
      hueRotate: -20,
      blur: 0,
      sepia: 40,
      grayscale: 0,
    },
  },
  {
    id: 'bw',
    name: 'P&B',
    icon: '🖤',
    filters: {
      brightness: 110,
      contrast: 120,
      saturation: 0,
      hueRotate: 0,
      blur: 0,
      sepia: 0,
      grayscale: 100,
    },
  },
  {
    id: 'dramatic',
    name: 'Dramático',
    icon: '🎭',
    filters: {
      brightness: 90,
      contrast: 150,
      saturation: 130,
      hueRotate: 0,
      blur: 0,
      sepia: 0,
      grayscale: 0,
    },
  },
  {
    id: 'fade',
    name: 'Desbotado',
    icon: '🌫️',
    filters: {
      brightness: 120,
      contrast: 80,
      saturation: 80,
      hueRotate: 0,
      blur: 0,
      sepia: 10,
      grayscale: 0,
    },
  },
  {
    id: 'vivid',
    name: 'Vívido',
    icon: '🌈',
    filters: {
      brightness: 105,
      contrast: 120,
      saturation: 170,
      hueRotate: 5,
      blur: 0,
      sepia: 0,
      grayscale: 0,
    },
  },
  {
    id: 'noir',
    name: 'Noir',
    icon: '🎬',
    filters: {
      brightness: 95,
      contrast: 140,
      saturation: 0,
      hueRotate: 0,
      blur: 0,
      sepia: 15,
      grayscale: 100,
    },
  },
  {
    id: 'sunset',
    name: 'Pôr do Sol',
    icon: '🌅',
    filters: {
      brightness: 108,
      contrast: 105,
      saturation: 140,
      hueRotate: -15,
      blur: 0,
      sepia: 25,
      grayscale: 0,
    },
  },
  {
    id: 'soft',
    name: 'Suave',
    icon: '🌸',
    filters: {
      brightness: 115,
      contrast: 90,
      saturation: 90,
      hueRotate: 5,
      blur: 1,
      sepia: 10,
      grayscale: 0,
    },
  },
  {
    id: 'cinematic',
    name: 'Cinemático',
    icon: '🎞️',
    filters: {
      brightness: 95,
      contrast: 130,
      saturation: 85,
      hueRotate: -5,
      blur: 0,
      sepia: 15,
      grayscale: 10,
    },
  },
];

export function buildFilterString(filters: {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  sepia: number;
  grayscale: number;
}): string {
  return [
    `brightness(${filters.brightness}%)`,
    `contrast(${filters.contrast}%)`,
    `saturate(${filters.saturation}%)`,
    `hue-rotate(${filters.hueRotate}deg)`,
    filters.blur > 0 ? `blur(${filters.blur}px)` : '',
    `sepia(${filters.sepia}%)`,
    `grayscale(${filters.grayscale}%)`,
  ]
    .filter(Boolean)
    .join(' ');
}
