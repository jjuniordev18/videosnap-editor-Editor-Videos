'use client';

import { useEditorStore } from '@/store/editor-store';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const themes = [
  { id: 'dark', label: 'Escuro', color: '#0f0f0f' },
  { id: 'light', label: 'Claro', color: '#ffffff' },
  { id: 'professional', label: 'Profissional', color: '#1a1a2e' },
  { id: 'creative', label: 'Criativo', color: '#2d1b4e' },
  { id: 'nature', label: 'Natureza', color: '#1a2f1a' },
  { id: 'sunset', label: 'Pôr do Sol', color: '#1a0f0f' },
];

export default function ThemeSelector() {
  const theme = useEditorStore((s) => s.theme);
  const setTheme = useEditorStore((s) => s.setTheme);

  return (
    <div className="flex items-center gap-1 bg-[#1a1a1a] rounded-lg p-1">
      {themes.map((t) => (
        <button
          key={t.id}
          onClick={() => setTheme(t.id as any)}
          className={`h-6 w-6 rounded flex items-center justify-center transition-all border-2 ${
            theme === t.id 
              ? 'border-emerald-500 scale-110' 
              : 'border-transparent hover:scale-110'
          }`}
          style={{ backgroundColor: t.color }}
          title={t.label}
        >
          {theme === t.id && (
            <Check className={`w-3 h-3 ${t.id === 'dark' ? 'text-white' : t.id === 'light' ? 'text-black' : 'text-white'}`} />
          )}
        </button>
      ))}
    </div>
  );
}