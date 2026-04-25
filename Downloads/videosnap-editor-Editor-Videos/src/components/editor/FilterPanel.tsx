'use client';

import { useEditorStore } from '@/store/editor-store';
import { filterPresets, defaultFilters, FilterPreset } from '@/lib/filter-presets';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RotateCcw, Sparkles } from 'lucide-react';
import { buildFilterString } from '@/lib/filter-presets';

export default function FilterPanel() {
  const brightness = useEditorStore((s) => s.brightness);
  const contrast = useEditorStore((s) => s.contrast);
  const saturation = useEditorStore((s) => s.saturation);
  const hueRotate = useEditorStore((s) => s.hueRotate);
  const blur = useEditorStore((s) => s.blur);
  const sepia = useEditorStore((s) => s.sepia);
  const grayscale = useEditorStore((s) => s.grayscale);

  const setFilter = useEditorStore((s) => s.setFilter);
  const resetFilters = useEditorStore((s) => s.resetFilters);
  const applyPreset = useEditorStore((s) => s.applyPreset);

  const currentFilterStr = buildFilterString({
    brightness,
    contrast,
    saturation,
    hueRotate,
    blur,
    sepia,
    grayscale,
  });

  const isDefault =
    brightness === defaultFilters.brightness &&
    contrast === defaultFilters.contrast &&
    saturation === defaultFilters.saturation &&
    hueRotate === defaultFilters.hueRotate &&
    blur === defaultFilters.blur &&
    sepia === defaultFilters.sepia &&
    grayscale === defaultFilters.grayscale;

  const handlePresetClick = (preset: FilterPreset) => {
    applyPreset(preset.filters);
  };

  const sliders = [
    { key: 'brightness', label: 'Brilho', value: brightness, min: 0, max: 200, step: 1 },
    { key: 'contrast', label: 'Contraste', value: contrast, min: 0, max: 200, step: 1 },
    { key: 'saturation', label: 'Saturação', value: saturation, min: 0, max: 300, step: 1 },
    { key: 'hueRotate', label: 'Matiz', value: hueRotate, min: -180, max: 180, step: 1 },
    { key: 'blur', label: 'Desfoque', value: blur, min: 0, max: 20, step: 0.5 },
    { key: 'sepia', label: 'Sépia', value: sepia, min: 0, max: 100, step: 1 },
    { key: 'grayscale', label: 'Escala de Cinza', value: grayscale, min: 0, max: 100, step: 1 },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-5">
        {/* Presets */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Presets
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 px-2 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Redefinir
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {filterPresets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handlePresetClick(preset)}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all duration-200 ${
                  currentFilterStr === buildFilterString(preset.filters)
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#252525] hover:border-[#3a3a3a]'
                }`}
              >
                <div
                  className="w-full h-10 rounded-md bg-gradient-to-br from-gray-400 to-gray-600"
                  style={{ filter: buildFilterString(preset.filters) }}
                />
                <span className="text-[11px] text-gray-400">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        <Separator className="bg-[#2a2a2a]" />

        {/* Manual sliders */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-3">Ajustes Manuais</h3>
          <div className="space-y-4">
            {sliders.map((slider) => (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-gray-400">{slider.label}</label>
                  <span className="text-xs text-gray-500 font-mono">
                    {Number.isInteger(slider.step) ? slider.value : slider.value.toFixed(1)}
                  </span>
                </div>
                <Slider
                  value={[slider.value]}
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  onValueChange={([val]) => setFilter(slider.key, val)}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
