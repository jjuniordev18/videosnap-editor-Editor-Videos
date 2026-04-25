'use client';

import { useVideoStore } from '@/store/video-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
  Frame,
  Image,
  X,
  Check,
  Sparkles,
} from 'lucide-react';

interface BorderPreset {
  id: string;
  name: string;
  type: 'solid' | 'gradient' | 'none';
  color?: string;
  gradient?: string;
  width?: number;
}

const borderPresets: BorderPreset[] = [
  { id: 'none', name: 'Sem Moldura', type: 'none' },
  { id: 'white-thin', name: 'Branco Fino', type: 'solid', color: '#ffffff', width: 2 },
  { id: 'white-medium', name: 'Branco Médio', type: 'solid', color: '#ffffff', width: 8 },
  { id: 'white-thick', name: 'Branco Espesso', type: 'solid', color: '#ffffff', width: 16 },
  { id: 'black-thin', name: 'Preto Fino', type: 'solid', color: '#000000', width: 2 },
  { id: 'black-medium', name: 'Preto Médio', type: 'solid', color: '#000000', width: 8 },
  { id: 'black-thick', name: 'Preto Espesso', type: 'solid', color: '#000000', width: 16 },
  { id: 'gold', name: 'Dourado', type: 'solid', color: '#FFD700', width: 6 },
  { id: 'rose', name: 'Rose Gold', type: 'solid', color: '#B76E79', width: 6 },
  { id: 'gradient-sunset', name: 'Pôr do Sol', type: 'gradient', gradient: 'linear-gradient(to right, #ff7e5f, #feb47b)', width: 10 },
  { id: 'gradient-ocean', name: 'Oceano', type: 'gradient', gradient: 'linear-gradient(to right, #2193b0, #6dd5ed)', width: 10 },
  { id: 'gradient-purple', name: 'Roxo', type: 'gradient', gradient: 'linear-gradient(to right, #8e2de2, #4a00e0)', width: 10 },
  { id: 'gradient-gold', name: 'Ouro', type: 'gradient', gradient: 'linear-gradient(to right, #f7971e, #ffd200)', width: 10 },
  { id: 'gradient-rainbow', name: 'Arco-íris', type: 'gradient', gradient: 'linear-gradient(to right, red, orange, yellow, green, blue, indigo, violet)', width: 12 },
];

export default function BorderPanel() {
  const border = useVideoStore((s) => s.border);
  const setBorder = useVideoStore((s) => s.setBorder);

  const handleSelectPreset = (preset: BorderPreset) => {
    if (preset.type === 'none') {
      setBorder(null);
    } else {
      setBorder({
        type: preset.type as 'solid' | 'gradient',
        color: preset.color,
        gradient: preset.gradient,
        width: preset.width || 4,
      });
    }
  };

  const handleCustomColor = (color: string, width: number) => {
    setBorder({
      type: 'solid',
      color,
      width,
    });
  };

  const handleRemoveBorder = () => {
    setBorder(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-2">
          <Frame className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium text-gray-300">Molduras</span>
        </div>
        {border && (
          <button
            onClick={handleRemoveBorder}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3">
          {/* Solid colors */}
          <div className="mb-4">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">
              Cores Sólidas
            </p>
            <div className="grid grid-cols-3 gap-2">
              {borderPresets.filter(p => p.type === 'solid').map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-2 rounded-lg border-2 transition-all ${
                    border?.color === preset.color && border?.width === preset.width
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'border-[#2a2a2a] hover:border-gray-500'
                  }`}
                  style={{ backgroundColor: preset.color }}
                  title={preset.name}
                >
                  <span className="text-[8px] text-gray-800">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Gradients */}
          <div className="mb-4">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">
              Gradientes
            </p>
            <div className="grid grid-cols-2 gap-2">
              {borderPresets.filter(p => p.type === 'gradient').map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`h-8 rounded-lg border-2 transition-all ${
                    border?.gradient === preset.gradient
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                      : 'border-[#2a2a2a] hover:border-gray-500'
                  }`}
                  style={{ background: preset.gradient }}
                  title={preset.name}
                />
              ))}
            </div>
          </div>

          {/* Custom border */}
          <div className="space-y-3">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">
              Personalizada
            </p>
            <div className="flex gap-2">
              <Input
                type="color"
                value={border?.color || '#ffffff'}
                onChange={(e) => handleCustomColor(e.target.value, border?.width || 4)}
                className="w-10 h-8 p-0 border-0"
              />
              <Input
                type="text"
                value={border?.color || '#ffffff'}
                onChange={(e) => handleCustomColor(e.target.value, border?.width || 4)}
                className="flex-1 h-8 text-xs bg-[#1a1a1a] border-[#2a2a2a]"
                placeholder="#ffffff"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-500">Espessura</span>
                <span className="text-[11px] text-gray-500 font-mono">{border?.width || 0}px</span>
              </div>
              <Slider
                value={[border?.width || 0]}
                min={1}
                max={30}
                step={1}
                onValueChange={([val]) => setBorder(border ? { ...border, width: val } : null)}
              />
            </div>
          </div>
        </div>
      </ScrollArea>

      {border && (
        <div className="px-3 py-2 border-t border-[#2a2a2a] flex-shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[10px] text-gray-400">
              Moldura ativa: {border.width}px
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
