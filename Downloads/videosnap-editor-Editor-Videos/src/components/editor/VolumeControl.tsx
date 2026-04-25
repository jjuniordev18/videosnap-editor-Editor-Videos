'use client';

import { useEditorStore } from '@/store/editor-store';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Volume2, VolumeX } from 'lucide-react';

export default function VolumeControl() {
  const volume = useEditorStore((s) => s.volume);
  const setVolume = useEditorStore((s) => s.setVolume);

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setVolume(volume === 0 ? 1 : 0)}
        className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
      >
        {volume === 0 ? (
          <VolumeX className="w-4 h-4 text-gray-400" />
        ) : (
          <Volume2 className="w-4 h-4 text-gray-400" />
        )}
      </button>
      <div className="w-20">
        <Slider
          value={[volume]}
          min={0}
          max={1}
          step={0.01}
          onValueChange={([val]) => setVolume(val)}
        />
      </div>
      <span className="text-[10px] text-gray-500 w-7 text-right font-mono">
        {Math.round(volume * 100)}%
      </span>
    </div>
  );
}
