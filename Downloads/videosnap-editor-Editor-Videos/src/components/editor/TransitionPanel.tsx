'use client';

import { useEditorStore } from '@/store/editor-store';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const transitionOptions = [
  { value: 'none', label: 'Nenhuma' },
  { value: 'fade', label: 'Fade' },
  { value: 'dissolve', label: 'Dissolve' },
  { value: 'wipe-left', label: 'Wipe Esquerda' },
  { value: 'wipe-right', label: 'Wipe Direita' },
  { value: 'wipe-up', label: 'Wipe Cima' },
  { value: 'wipe-down', label: 'Wipe Baixo' },
  { value: 'blur', label: 'Blur' },
  { value: 'zoom', label: 'Zoom' },
];

export default function TransitionPanel() {
  const currentTransition = useEditorStore((s) => s.currentTransition);
  const transitionDuration = useEditorStore((s) => s.transitionDuration);
  const setCurrentTransition = useEditorStore((s) => s.setCurrentTransition);
  const setTransitionDuration = useEditorStore((s) => s.setTransitionDuration);

  return (
    <div className="space-y-4 p-4">
      <div className="space-y-2">
        <Label className="text-xs text-gray-400">Transição</Label>
        <Select 
          value={currentTransition} 
          onValueChange={(value: any) => setCurrentTransition(value)}
        >
          <SelectTrigger className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {transitionOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentTransition !== 'none' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs text-gray-400">Duração</Label>
            <span className="text-xs text-gray-500">{transitionDuration}s</span>
          </div>
          <Slider
            value={[transitionDuration]}
            onValueChange={([value]) => setTransitionDuration(value)}
            min={0.1}
            max={3}
            step={0.1}
            className="w-full"
          />
        </div>
      )}
    </div>
  );
}