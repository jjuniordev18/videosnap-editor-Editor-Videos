'use client';

import { useEditorStore } from '@/store/editor-store';
import { Button } from '@/components/ui/button';
import { Eraser, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function WatermarkPanel() {
  const watermarkEnabled = useEditorStore((s) => s.watermarkEnabled);
  const watermarkArea = useEditorStore((s) => s.watermarkArea);
  const setWatermarkEnabled = useEditorStore((s) => s.setWatermarkEnabled);
  const setWatermarkArea = useEditorStore((s) => s.setWatermarkArea);

  const handleToggle = () => {
    setWatermarkEnabled(!watermarkEnabled);
  };

  const handleClear = () => {
    setWatermarkEnabled(false);
    setWatermarkArea(null);
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <Eraser className="w-4 h-4 text-emerald-500" />
            Borrar Marca d'Água
          </h3>
          <Button
            variant={watermarkEnabled ? 'default' : 'ghost'}
            size="sm"
            onClick={handleToggle}
            className={`h-8 px-3 text-xs ${watermarkEnabled ? 'bg-emerald-600 hover:bg-emerald-700' : 'text-gray-400 hover:text-white'}`}
          >
            {watermarkEnabled ? 'Ativo' : 'Inativo'}
          </Button>
        </div>

        {watermarkEnabled && (
          <>
            <div className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a]">
              <p className="text-[11px] text-gray-500 mb-3">
                Arraste sobre a marca d'água no vídeo para selecionar a área a borrar
              </p>
            </div>

            {watermarkArea && (
              <div className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">Área selecionada:</span>
                  <span className="text-xs text-gray-500 font-mono">
                    {Math.round(watermarkArea.width)}x{Math.round(watermarkArea.height)}
                  </span>
                </div>
                <div className="text-[10px] text-gray-600 space-y-1">
                  <p>X: {Math.round(watermarkArea.x)}px</p>
                  <p>Y: {Math.round(watermarkArea.y)}px</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setWatermarkArea(null)}
                  className="w-full mt-3 h-8 text-xs text-gray-400 hover:text-red-400 hover:bg-[#2a2a2a]"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Limpar área
                </Button>
              </div>
            )}

            <div className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a]">
              <p className="text-[11px] text-gray-500">
                Após selecionar, a área será borrada com blur/pixelização ao exportar o vídeo.
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="w-full h-9 text-xs text-gray-400 hover:text-red-400 hover:bg-[#2a2a2a]"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Desativar
            </Button>
          </>
        )}
      </div>
    </ScrollArea>
  );
}