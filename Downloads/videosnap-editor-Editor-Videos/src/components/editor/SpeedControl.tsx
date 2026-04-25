'use client';

import { useEditorStore } from '@/store/editor-store';
import { Button } from '@/components/ui/button';
import { Gauge } from 'lucide-react';

const speeds = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

export default function SpeedControl() {
  const playbackSpeed = useEditorStore((s) => s.playbackSpeed);
  const setPlaybackSpeed = useEditorStore((s) => s.setPlaybackSpeed);

  return (
    <div className="flex items-center gap-1.5">
      <Gauge className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
      <div className="flex items-center gap-0.5 bg-[#1a1a1a] rounded-lg p-0.5">
        {speeds.map((speed) => (
          <Button
            key={speed}
            variant="ghost"
            size="sm"
            onClick={() => setPlaybackSpeed(speed)}
            className={`h-6 px-1.5 text-[10px] font-mono transition-all ${
              playbackSpeed === speed
                ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                : 'text-gray-500 hover:text-white hover:bg-[#2a2a2a]'
            }`}
          >
            {speed}x
          </Button>
        ))}
      </div>
    </div>
  );
}
