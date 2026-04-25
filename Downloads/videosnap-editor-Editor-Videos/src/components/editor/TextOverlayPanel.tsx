'use client';

import { useEditorStore } from '@/store/editor-store';
import { generateId } from '@/lib/video-utils';
import type { TextOverlay } from '@/types';
import { formatTime } from '@/lib/video-utils';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  Trash2,
  Type,
  Clock,
  Palette,
  Settings2,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Scissors,
  TextCursor,
} from 'lucide-react';

export default function TextOverlayPanel() {
  const textOverlays = useEditorStore((s) => s.textOverlays);
  const selectedOverlayId = useEditorStore((s) => s.selectedOverlayId);
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const videoUrl = useEditorStore((s) => s.videoUrl);

  const addTextOverlay = useEditorStore((s) => s.addTextOverlay);
  const removeTextOverlay = useEditorStore((s) => s.removeTextOverlay);
  const setSelectedOverlayId = useEditorStore((s) => s.setSelectedOverlayId);
  const updateTextOverlay = useEditorStore((s) => s.updateTextOverlay);

  const selectedOverlay = textOverlays.find((o) => o.id === selectedOverlayId);

  const handleAddText = () => {
    if (!videoUrl) {
      alert('Carregue um vídeo primeiro!');
      return;
    }
    (addTextOverlay as (duration?: number) => void)(videoDuration);
  };

  const handleSplitText = () => {
    if (!selectedOverlay || !videoDuration) return;
    
    const text = selectedOverlay.text;
    if (!text.trim()) return;
    
    const phrases = text.split(/([.!?]+)/).filter(s => s.trim());
    const totalDuration = selectedOverlay.endTime - selectedOverlay.startTime;
    const phraseDuration = totalDuration / Math.max(phrases.length, 1);
    
    let currentTime = selectedOverlay.startTime;
    
    phrases.forEach((phrase, index) => {
      if (!phrase.trim()) return;
      
      const newOverlay: TextOverlay = {
        ...selectedOverlay,
        id: `${selectedOverlay.id}-${index}`,
        text: phrase.trim(),
        startTime: currentTime,
        endTime: currentTime + phraseDuration,
        fontSize: selectedOverlay.fontSize,
        animation: 'fadeBoth',
      };
      
      useEditorStore.setState(state => ({
        textOverlays: [...state.textOverlays, newOverlay],
      }));
      
      currentTime += phraseDuration;
    });
    
    removeTextOverlay(selectedOverlay.id);
  };

  const handleSplitByPhrases = () => {
    if (!selectedOverlay || !videoDuration) return;
    
    const text = selectedOverlay.text;
    if (!text.trim()) return;
    
    const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim());
    const totalDuration = selectedOverlay.endTime - selectedOverlay.startTime;
    const sentenceDuration = totalDuration / Math.max(sentences.length, 1);
    
    let currentTime = selectedOverlay.startTime;
    
    sentences.forEach((sentence, index) => {
      const newOverlay: TextOverlay = {
        ...selectedOverlay,
        id: `${selectedOverlay.id}-sent-${index}`,
        text: sentence.trim(),
        startTime: currentTime,
        endTime: currentTime + sentenceDuration,
        fontSize: selectedOverlay.fontSize,
        animation: 'fadeBoth',
      };
      
      useEditorStore.setState(state => ({
        textOverlays: [...state.textOverlays, newOverlay],
      }));
      
      currentTime += sentenceDuration;
    });
    
    removeTextOverlay(selectedOverlay.id);
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
            <Type className="w-4 h-4 text-emerald-500" />
            Sobreposições de Texto
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddText}
            className="h-7 px-2 text-xs border-[#3a3a3a] bg-[#1a1a1a] hover:bg-[#252525] text-gray-300"
          >
            <Plus className="w-3 h-3 mr-1" />
            Adicionar Texto
          </Button>
        </div>

        {textOverlays.length === 0 ? (
          <div className="text-center py-8">
            <Type className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-sm text-gray-500">
              Nenhum texto adicionado
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Clique em &quot;Adicionar Texto&quot; para começar
            </p>
          </div>
        ) : (
          <>
            {/* Overlay list */}
            <div className="space-y-1.5">
              {textOverlays.map((overlay) => (
                <div
                  key={overlay.id}
                  onClick={() => setSelectedOverlayId(overlay.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                    overlay.id === selectedOverlayId
                      ? 'bg-emerald-500/15 border border-emerald-500/40'
                      : 'bg-[#1a1a1a] border border-[#2a2a2a] hover:bg-[#252525]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: overlay.color }}
                    />
                    <span className="text-sm text-gray-300 truncate">
                      {overlay.text || 'Sem texto'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-[10px] text-gray-500 font-mono">
                      {formatTime(overlay.startTime)}-{formatTime(overlay.endTime)}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTextOverlay(overlay.id);
                      }}
                      className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-3 h-3 text-gray-500 hover:text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Separator className="bg-[#2a2a2a]" />

            {/* Split text button */}
            {selectedOverlay && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSplitByPhrases}
                  disabled={!selectedOverlay.text.includes('.') && !selectedOverlay.text.includes('!') && !selectedOverlay.text.includes('?')}
                  className="flex-1 h-8 text-xs border-[#3a3a3a] bg-[#1a1a1a] hover:bg-[#252525] text-emerald-400 disabled:opacity-50"
                >
                  <TextCursor className="w-3 h-3 mr-1" />
                  Por Frases
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSplitText}
                  className="flex-1 h-8 text-xs border-[#3a3a3a] bg-[#1a1a1a] hover:bg-[#252525] text-emerald-400"
                >
                  <Scissors className="w-3 h-3 mr-1" />
                  Por Palavras
                </Button>
              </div>
            )}

            {/* Selected overlay editor */}
            {selectedOverlay && (
              <TextOverlayEditor
                overlay={selectedOverlay}
                videoDuration={videoDuration}
                onUpdate={(updates) =>
                  updateTextOverlay(selectedOverlay.id, updates)
                }
              />
            )}
          </>
        )}
      </div>
    </ScrollArea>
  );
}

function TextOverlayEditor({
  overlay,
  videoDuration,
  onUpdate,
}: {
  overlay: TextOverlay;
  videoDuration: number;
  onUpdate: (updates: Partial<TextOverlay>) => void;
}) {
  return (
    <div className="space-y-4">
      {/* Content */}
      <div className="space-y-1.5">
        <Label className="text-xs text-gray-400 flex items-center gap-1.5">
          <Type className="w-3 h-3" />
          Conteúdo
        </Label>
        <Input
          value={overlay.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Digite o texto..."
          className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 text-sm h-8"
        />
      </div>

      {/* Timing */}
      <div className="space-y-3">
        <Label className="text-xs text-gray-400 flex items-center gap-1.5">
          <Clock className="w-3 h-3" />
          Tempo
        </Label>
        <div className="space-y-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-gray-500">Início (s)</span>
              <span className="text-[11px] text-gray-500 font-mono">
                {overlay.startTime.toFixed(1)}s
              </span>
            </div>
            <Slider
              value={[overlay.startTime]}
              min={0}
              max={Math.max(overlay.endTime - 0.1, videoDuration)}
              step={0.1}
              onValueChange={([val]) => onUpdate({ startTime: val })}
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-gray-500">Fim (s)</span>
              <span className="text-[11px] text-gray-500 font-mono">
                {overlay.endTime.toFixed(1)}s
              </span>
            </div>
            <Slider
              value={[overlay.endTime]}
              min={Math.min(overlay.startTime + 0.1, videoDuration)}
              max={videoDuration || 60}
              step={0.1}
              onValueChange={([val]) => onUpdate({ endTime: val })}
            />
          </div>
        </div>
      </div>

      <Separator className="bg-[#2a2a2a]" />

      {/* Style */}
      <div className="space-y-3">
        <Label className="text-xs text-gray-400 flex items-center gap-1.5">
          <Palette className="w-3 h-3" />
          Estilo
        </Label>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <span className="text-[11px] text-gray-500">Cor do Texto</span>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={overlay.color}
                onChange={(e) => onUpdate({ color: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
              <Input
                value={overlay.color}
                onChange={(e) => onUpdate({ color: e.target.value })}
                className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 text-xs h-7"
              />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[11px] text-gray-500">Cor de Fundo</span>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                value={overlay.bgColor}
                onChange={(e) => onUpdate({ bgColor: e.target.value })}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
              <Input
                value={overlay.bgColor}
                onChange={(e) => onUpdate({ bgColor: e.target.value })}
                className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 text-xs h-7"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Tamanho da Fonte</span>
            <span className="text-[11px] text-gray-500 font-mono">{overlay.fontSize}px</span>
          </div>
          <Slider
            value={[overlay.fontSize]}
            min={12}
            max={120}
            step={1}
            onValueChange={([val]) => onUpdate({ fontSize: val })}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Opacidade do Fundo</span>
            <span className="text-[11px] text-gray-500 font-mono">{Math.round(overlay.bgOpacity * 100)}%</span>
          </div>
          <Slider
            value={[overlay.bgOpacity]}
            min={0}
            max={1}
            step={0.05}
            onValueChange={([val]) => onUpdate({ bgOpacity: val })}
          />
        </div>

        {/* Box styling */}
        <div className="space-y-2">
          <Label className="text-xs text-gray-400 flex items-center gap-1.5">
            <Settings2 className="w-3 h-3" />
            Estilo da Caixa
          </Label>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">Espaçamento</span>
              <Slider
                value={[overlay.padding || 8]}
                min={0}
                max={30}
                step={1}
                onValueChange={([val]) => onUpdate({ padding: val })}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">Borda</span>
              <Slider
                value={[overlay.borderRadius || 0]}
                min={0}
                max={20}
                step={1}
                onValueChange={([val]) => onUpdate({ borderRadius: val })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">Largura caixa %</span>
              <Slider
                value={[overlay.boxWidth || 80]}
                min={20}
                max={100}
                step={5}
                onValueChange={([val]) => onUpdate({ boxWidth: val })}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">Altura caixa %</span>
              <Slider
                value={[overlay.boxHeight || 20]}
                min={5}
                max={50}
                step={5}
                onValueChange={([val]) => onUpdate({ boxHeight: val })}
              />
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            <Button
              size="sm"
              variant={overlay.textAlign === 'left' ? 'default' : 'outline'}
              className={`flex-1 h-7 text-xs ${overlay.textAlign === 'left' ? 'bg-emerald-500' : 'border-[#2a2a2a]'}`}
              onClick={() => onUpdate({ textAlign: 'left' })}
            >
              Esquerda
            </Button>
            <Button
              size="sm"
              variant={overlay.textAlign === 'center' ? 'default' : 'outline'}
              className={`flex-1 h-7 text-xs ${overlay.textAlign === 'center' ? 'bg-emerald-500' : 'border-[#2a2a2a]'}`}
              onClick={() => onUpdate({ textAlign: 'center' })}
            >
              Centro
            </Button>
            <Button
              size="sm"
              variant={overlay.textAlign === 'right' ? 'default' : 'outline'}
              className={`flex-1 h-7 text-xs ${overlay.textAlign === 'right' ? 'bg-emerald-500' : 'border-[#2a2a2a]'}`}
              onClick={() => onUpdate({ textAlign: 'right' })}
            >
              Direita
            </Button>
          </div>
        </div>

        {/* Position */}
        <div className="space-y-2">
          <Label className="text-xs text-gray-400 flex items-center gap-1.5">
            <Move className="w-3 h-3" />
            Posição
          </Label>
          <div className="grid grid-cols-3 gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ y: Math.max(0, overlay.y - 5) })}
              title="Mover para cima"
            >
              <ArrowUp className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ x: 50, y: 90 })}
              title="Centro-inferior (legenda)"
            >
              B
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ y: Math.min(100, overlay.y + 5) })}
              title="Mover para baixo"
            >
              <ArrowDown className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ x: Math.max(0, overlay.x - 5) })}
              title="Mover para esquerda"
            >
              <ArrowLeft className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ x: 50, y: 50 })}
              title="Centro"
            >
              C
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 text-xs border-[#2a2a2a]"
              onClick={() => onUpdate({ x: Math.min(100, overlay.x + 5) })}
              title="Mover para direita"
            >
              <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
          
          {/* Quick position presets */}
          <div className="flex gap-1 mt-2">
            <span className="text-[10px] text-gray-500 mr-1">Presets:</span>
            <button
              onClick={() => onUpdate({ x: 50, y: 90 })}
              className="text-[10px] px-2 py-1 bg-[#1a1a1a] rounded hover:bg-[#2a2a2a] text-gray-400"
              title="Parte inferior"
            >
              Inferior
            </button>
            <button
              onClick={() => onUpdate({ x: 50, y: 50 })}
              className="text-[10px] px-2 py-1 bg-[#1a1a1a] rounded hover:bg-[#2a2a2a] text-gray-400"
              title="Centro"
            >
              Centro
            </button>
            <button
              onClick={() => onUpdate({ x: 50, y: 15 })}
              className="text-[10px] px-2 py-1 bg-[#1a1a1a] rounded hover:bg-[#2a2a2a] text-gray-400"
              title="Topo"
            >
              Topo
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">X (%)</span>
              <Slider
                value={[overlay.x]}
                min={0}
                max={100}
                step={1}
                onValueChange={([val]) => onUpdate({ x: val })}
              />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500">Y (%)</span>
              <Slider
                value={[overlay.y]}
                min={0}
                max={100}
                step={1}
                onValueChange={([val]) => onUpdate({ y: val })}
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] text-gray-500">Peso da Fonte</span>
          <Select
            value={overlay.fontWeight}
            onValueChange={(val) =>
              onUpdate({ fontWeight: val as 'normal' | 'bold' })
            }
          >
            <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 text-xs h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">Normal</SelectItem>
              <SelectItem value="bold">Negrito</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator className="bg-[#2a2a2a]" />

      {/* Animation */}
      <div className="space-y-1.5">
        <Label className="text-xs text-gray-400 flex items-center gap-1.5">
          <Settings2 className="w-3 h-3" />
          Animação
        </Label>
        <Select
          value={overlay.animation}
          onValueChange={(val) =>
            onUpdate({ animation: val as TextOverlay['animation'] })
          }
        >
          <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 text-xs h-8">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sem animação</SelectItem>
            <SelectItem value="fadeIn">Fade In</SelectItem>
            <SelectItem value="fadeOut">Fade Out</SelectItem>
            <SelectItem value="fadeBoth">Fade In + Out</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
