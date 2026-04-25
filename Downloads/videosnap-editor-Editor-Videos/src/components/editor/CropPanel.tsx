'use client';

import { useVideoStore } from '@/store/video-store';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { RotateCcw, Scissors } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function CropPanel() {
  const crop = useVideoStore((s) => s.crop);
  const setCrop = useVideoStore((s) => s.setCrop);
  const resetCrop = useVideoStore((s) => s.resetCrop);

  const isCropActive = crop.top > 0 || crop.bottom > 0 || crop.left > 0 || crop.right > 0;

  const sliders = [
    { key: 'top' as const, label: 'Superior', value: crop.top, max: 50 },
    { key: 'bottom' as const, label: 'Inferior', value: crop.bottom, max: 50 },
    { key: 'left' as const, label: 'Esquerda', value: crop.left, max: 50 },
    { key: 'right' as const, label: 'Direita', value: crop.right, max: 50 },
  ];

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-emerald-500" />
            Recortar Video
          </h3>
          {isCropActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetCrop}
              className="h-7 px-2 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Resetar
            </Button>
          )}
        </div>

        <div className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a]">
          <p className="text-[11px] text-gray-500 mb-3">
            Ajuste as margens para remover bordas indesejadas
          </p>
          
          <div className="space-y-4">
            {sliders.map((slider) => (
              <div key={slider.key} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-gray-400">{slider.label}</label>
                  <span className="text-xs text-gray-500 font-mono">
                    {slider.value}%
                  </span>
                </div>
                <Slider
                  value={[slider.value]}
                  min={0}
                  max={slider.max}
                  step={1}
                  onValueChange={([val]) => setCrop({ [slider.key]: val })}
                  className="w-full"
                />
              </div>
            ))}
          </div>
        </div>

        {isCropActive && (
          <div className="text-xs text-gray-500 text-center">
            O video sera exportado com as dimensoes cortadas
          </div>
        )}
      </div>
    </ScrollArea>
  );
}