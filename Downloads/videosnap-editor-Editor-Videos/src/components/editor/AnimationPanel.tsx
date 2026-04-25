'use client';

import { useState } from 'react';
import { useOverlayStore } from '@/store/overlay-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
  Sparkles,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  Play,
  Zap,
} from 'lucide-react';

interface AnimationOption {
  id: string;
  name: string;
  icon: string;
  description: string;
}

const animations: AnimationOption[] = [
  { id: 'none', name: 'Nenhum', icon: '🚫', description: 'Sem animacao' },
  { id: 'fadeIn', name: 'Aparecer', icon: '🌅', description: 'Aparece gradualmente' },
  { id: 'fadeOut', name: 'Desaparecer', icon: '🌇', description: 'Desaparece gradualmente' },
  { id: 'fadeBoth', name: 'Fade In/Out', icon: '🔄', description: 'Aparece e desaparece' },
  { id: 'slideUp', name: 'Subir', icon: '⬆️', description: 'Desliza para cima' },
  { id: 'slideDown', name: 'Descer', icon: '⬇️', description: 'Desliza para baixo' },
  { id: 'slideLeft', name: 'Esquerda', icon: '⬅️', description: 'Desliza para esquerda' },
  { id: 'slideRight', name: 'Direita', icon: '➡️', description: 'Desliza para direita' },
  { id: 'zoomIn', name: 'Aumentar', icon: '🔍', description: 'Aumenta tamanho' },
  { id: 'zoomOut', name: 'Diminuir', icon: '🔎', description: 'Diminui tamanho' },
  { id: 'bounce', name: 'Pular', icon: '🏀', description: 'Pula suavemente' },
];

export default function AnimationPanel() {
  const textOverlays = useOverlayStore((s) => s.textOverlays);
  const selectedOverlayId = useOverlayStore((s) => s.selectedOverlayId);
  const updateTextOverlay = useOverlayStore((s) => s.updateTextOverlay);

  const selectedOverlay = textOverlays.find(o => o.id === selectedOverlayId);

  if (!selectedOverlay) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-4">
        <Zap className="w-8 h-8 text-gray-600 mb-2" />
        <p className="text-xs text-gray-500 text-center">
          Selecione um texto para adicionar animacoes
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium text-gray-300">Animacoes</span>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Animation selection */}
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-2">
              Tipo de Animacao
            </label>
            <div className="grid grid-cols-3 gap-2">
              {animations.map((anim) => (
                <button
                  key={anim.id}
                  onClick={() => updateTextOverlay(selectedOverlay.id, { animation: anim.id as any })}
                  className={`p-2 rounded-lg border-2 transition-all flex flex-col items-center gap-1 ${
                    selectedOverlay.animation === anim.id
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-[#2a2a2a] hover:border-gray-500'
                  }`}
                >
                  <span className="text-lg">{anim.icon}</span>
                  <span className="text-[10px] text-gray-400">{anim.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Animation preview tip */}
          <div className="p-3 bg-[#1a1a1a] rounded-lg border border-[#2a2a2a]">
            <div className="flex items-start gap-2">
              <Play className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-gray-300 font-medium mb-1">Dica</p>
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  A animacao sera reproduzida quando o video atingir o tempo de inicio do texto.
                  Configure os tempos no painel de texto.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
