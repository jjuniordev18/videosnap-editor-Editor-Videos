'use client';

import { useState } from 'react';
import { useVideoStore } from '@/store/video-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Image,
  Palette,
  Sparkles,
  Upload,
  X,
  Check,
} from 'lucide-react';

interface BackgroundPreset {
  id: string;
  name: string;
  type: 'solid' | 'gradient' | 'blur';
  value: string;
}

const backgroundPresets: BackgroundPreset[] = [
  { id: 'transparent', name: 'Transparente', type: 'solid', value: 'transparent' },
  { id: 'black', name: 'Preto', type: 'solid', value: '#000000' },
  { id: 'white', name: 'Branco', type: 'solid', value: '#ffffff' },
  { id: 'gray', name: 'Cinza', type: 'solid', value: '#808080' },
  { id: 'red', name: 'Vermelho', type: 'solid', value: '#ff0000' },
  { id: 'blue', name: 'Azul', type: 'solid', value: '#0000ff' },
  { id: 'green', name: 'Verde', type: 'solid', value: '#00ff00' },
  { id: 'yellow', name: 'Amarelo', type: 'solid', value: '#ffff00' },
  { id: 'pink', name: 'Rosa', type: 'solid', value: '#ff69b4' },
  { id: 'purple', name: 'Roxo', type: 'solid', value: '#800080' },
  { id: 'gradient-sunset', name: 'Pôr do Sol', type: 'gradient', value: 'linear-gradient(to bottom, #ff7e5f, #feb47b)' },
  { id: 'gradient-ocean', name: 'Oceano', type: 'gradient', value: 'linear-gradient(to bottom, #2193b0, #6dd5ed)' },
  { id: 'gradient-forest', name: 'Floresta', type: 'gradient', value: 'linear-gradient(to bottom, #134e5e, #71b280)' },
  { id: 'gradient-purple', name: 'Roxo', type: 'gradient', value: 'linear-gradient(to bottom, #8e2de2, #4a00e0)' },
  { id: 'gradient-gold', name: 'Ouro', type: 'gradient', value: 'linear-gradient(to bottom, #f7971e, #ffd200)' },
  { id: 'gradient-midnight', name: 'Meia Noite', type: 'gradient', value: 'linear-gradient(to bottom, #0f2027, #203a43, #2c5364)' },
  { id: 'blur-light', name: 'Desfocagem Clara', type: 'blur', value: 'blur(10px)' },
  { id: 'blur-medium', name: 'Desfocagem Média', type: 'blur', value: 'blur(20px)' },
  { id: 'blur-heavy', name: 'Desfocagem Forte', type: 'blur', value: 'blur(40px)' },
];

export default function BackgroundPanel() {
  const background = useVideoStore((s) => s.background);
  const setBackground = useVideoStore((s) => s.setBackground);
  const [customColor, setCustomColor] = useState('#000000');

  const handleSelectPreset = (preset: BackgroundPreset) => {
    setBackground({
      type: preset.type === 'blur' ? 'blur' : preset.type,
      value: preset.value,
    });
  };

  const handleCustomColor = () => {
    setBackground({
      type: 'solid',
      value: customColor,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setBackground({
        type: 'image',
        value: url,
      });
    }
  };

  const handleRemoveBackground = () => {
    setBackground(null);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-2">
          <Image className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium text-gray-300">Fundo</span>
        </div>
        {background && (
          <button
            onClick={handleRemoveBackground}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#2a2a2a] transition-colors"
          >
            <X className="w-3.5 h-3.5 text-gray-400" />
          </button>
        )}
      </div>

      <div className="flex-1 min-h-0 flex flex-col">
        {/* Custom color input */}
        <div className="px-3 py-3 border-b border-[#2a2a2a] flex-shrink-0">
          <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-2">
            Cor Personalizada
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="w-10 h-8 rounded cursor-pointer bg-transparent border-0"
            />
            <Input
              type="text"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="flex-1 h-8 text-xs bg-[#1a1a1a] border-[#2a2a2a]"
              placeholder="#000000"
            />
            <Button size="sm" onClick={handleCustomColor} className="h-8 px-3">
              <Check className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Image upload */}
        <div className="px-3 py-3 border-b border-[#2a2a2a] flex-shrink-0">
          <label className="text-[10px] text-gray-500 uppercase tracking-wider block mb-2">
            Imagem de Fundo
          </label>
          <label className="flex items-center justify-center gap-2 px-4 py-2 border border-dashed border-[#3a3a3a] rounded-lg cursor-pointer hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors">
            <Upload className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-400">Enviar imagem</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Presets */}
        <ScrollArea className="flex-1">
          <div className="px-3 py-2">
            {/* Solid colors */}
            <div className="mb-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">
                Cores Sólidas
              </p>
              <div className="grid grid-cols-5 gap-2">
                {backgroundPresets.filter(p => p.type === 'solid').map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`aspect-square rounded-lg border-2 transition-all ${
                      background?.value === preset.value
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'border-[#2a2a2a] hover:border-gray-500'
                    }`}
                    style={{ backgroundColor: preset.value }}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            {/* Gradients */}
            <div className="mb-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">
                Gradientes
              </p>
              <div className="grid grid-cols-3 gap-2">
                {backgroundPresets.filter(p => p.type === 'gradient').map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`h-10 rounded-lg border-2 transition-all ${
                      background?.value === preset.value
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'border-[#2a2a2a] hover:border-gray-500'
                    }`}
                    style={{ background: preset.value }}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            {/* Blur effects */}
            <div className="mb-4">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-2">
                Desfocagem
              </p>
              <div className="space-y-2">
                {backgroundPresets.filter(p => p.type === 'blur').map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`w-full h-8 rounded-lg border-2 transition-all flex items-center justify-center ${
                      background?.value === preset.value
                        ? 'border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'border-[#2a2a2a] hover:border-gray-500'
                    }`}
                    style={{
                      background: 'linear-gradient(135deg, #1a1a1a 25%, #2a2a2a 50%, #1a1a1a 75%)',
                      filter: preset.value,
                    }}
                  >
                    <span className="text-[10px] text-gray-400">{preset.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        {/* Current background indicator */}
        {background && (
          <div className="px-3 py-2 border-t border-[#2a2a2a] flex-shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[10px] text-gray-400">
                Fundo ativo: {background.type}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
