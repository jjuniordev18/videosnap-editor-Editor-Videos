'use client';

import { useVideoStore } from '@/store/video-store';
import { useEditorStore } from '@/store/editor-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Info, Film, Clock, Maximize2 } from 'lucide-react';

export default function InfoPanel() {
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const videoWidth = useEditorStore((s) => s.videoWidth);
  const videoHeight = useEditorStore((s) => s.videoHeight);
  const aspectRatio = useVideoStore((s) => s.aspectRatio);
  const rotation = useVideoStore((s) => s.rotation);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium text-gray-300">Informacoes do Video</span>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Video info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
                <Film className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase">Resolucao</p>
                <p className="text-xs text-gray-300">
                  {videoWidth} x {videoHeight}
                  {rotation !== 0 && (
                    <span className="text-emerald-400 ml-1">({rotation}°)</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
                <Clock className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase">Duracao</p>
                <p className="text-xs text-gray-300">
                  {formatTime(videoDuration)}
                  {trimEnd > 0 && trimEnd < videoDuration && (
                    <span className="text-gray-500 ml-1">
                      (corte: {formatTime(trimEnd - trimStart)})
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
                <Maximize2 className="w-4 h-4 text-gray-400" />
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase">Proporcao</p>
                <p className="text-xs text-gray-300">{aspectRatio}</p>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="p-3 bg-[#1a1a1a] rounded-lg border border-[#2a2a2a]">
            <p className="text-xs text-gray-300 font-medium mb-2">Dicas</p>
            <ul className="text-[11px] text-gray-500 space-y-1.5">
              <li>- Use o painel <span className="text-emerald-400">Filtros</span> para ajustar cores</li>
              <li>- Use <span className="text-emerald-400">Fundo</span> para adicionar fundos</li>
              <li>- Use <span className="text-emerald-400">Texto</span> para legendas</li>
              <li>- Use <span className="text-emerald-400">Anim</span> para animacoes</li>
              <li>- Use <span className="text-emerald-400">Voz</span> para legendas automaticas</li>
              <li>- Arraste as pegas na timeline para cortar</li>
            </ul>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
