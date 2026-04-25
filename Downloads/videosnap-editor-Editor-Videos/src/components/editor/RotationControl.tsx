'use client';

import { RotateCw, RotateCcw } from 'lucide-react';
import { useVideoStore } from '@/store/video-store';

export default function RotationControl() {
  const rotation = useVideoStore((s) => s.rotation);
  const rotateVideo = useVideoStore((s) => s.rotateVideo);
  const setRotation = useVideoStore((s) => s.setRotation);

  if (rotation === 0) return null;

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setRotation((rotation - 90 + 360) % 360)}
        className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
        title="Girar 90° anti-horário"
      >
        <RotateCcw className="w-4 h-4 text-gray-400" />
      </button>
      <span className="text-[10px] text-gray-500 w-8 text-center">{rotation}°</span>
      <button
        onClick={() => setRotation((rotation + 90) % 360)}
        className="w-7 h-7 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
        title="Girar 90° horário"
      >
        <RotateCw className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
}
