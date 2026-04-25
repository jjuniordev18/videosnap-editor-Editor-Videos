'use client';

import { useEditorStore } from '@/store/editor-store';
import { useVideoStore } from '@/store/video-store';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Smartphone,
  Monitor,
  Square,
  Undo2,
  Download,
  Film,
  Mic,
  RotateCw,
  Settings,
  PanelLeft,
  Scissors,
} from 'lucide-react';
import ThemeSelector from './ThemeSelector';

export default function Toolbar({ onTogglePanel }: { onTogglePanel?: () => void }) {
  const videoUrl = useEditorStore((s) => s.videoUrl);
  const aspectRatio = useEditorStore((s) => s.aspectRatio);
  const isExporting = useEditorStore((s) => s.isExporting);
  const isDetectingVoice = useEditorStore((s) => s.isDetectingVoice);
  const setAspectRatio = useEditorStore((s) => s.setAspectRatio);
  const resetEditor = useEditorStore((s) => s.resetEditor);
  const setIsExporting = useEditorStore((s) => s.setIsExporting);
  const setRightPanelTab = useEditorStore((s) => s.setRightPanelTab);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const rotation = useVideoStore((s) => s.rotation);
  const rotateVideo = useVideoStore((s) => s.rotateVideo);
  const splitAtPlayhead = useEditorStore((s) => s.splitAtPlayhead);
  const currentTime = useEditorStore((s) => s.currentTime);

  const aspectButtons = [
    { ratio: '9:16' as const, icon: Smartphone, label: '9:16 Vertical' },
    { ratio: '16:9' as const, icon: Monitor, label: '16:9 Horizontal' },
    { ratio: '1:1' as const, icon: Square, label: '1:1 Quadrado' },
  ];

  const handleVoiceDetection = () => {
    setRightPanelTab('voice');
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center justify-between h-12 px-4 bg-[var(--secondary)] border-b border-[var(--border)]">
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center">
              <Film className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-bold text-[var(--foreground)] tracking-tight">
              VideoSnap
            </span>
            <span className="text-[10px] text-[var(--muted-foreground)] font-medium uppercase tracking-wider">
              Editor
            </span>
          </div>
        </div>

        {/* Center: Aspect ratio */}
        <div className="flex items-center gap-1 bg-[var(--muted)] rounded-lg p-1">
          {aspectButtons.map(({ ratio, icon: Icon, label }) => (
            <Tooltip key={ratio}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAspectRatio(ratio)}
                  className={`h-7 px-2.5 text-xs transition-all ${
                    aspectRatio === ratio
                      ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 mr-1" />
                  {ratio}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {label}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1">
          {videoUrl && (
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onTogglePanel}
                    className="md:hidden h-8 w-8 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                  >
                    <PanelLeft className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-xs">
                  Painel
                </TooltipContent>
              </Tooltip>

              <div className="hidden md:flex items-center gap-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleVoiceDetection}
                      className={`h-8 px-3 text-xs transition-all ${
                        isDetectingVoice
                          ? 'text-red-400 bg-red-500/10 hover:bg-red-500/20'
                          : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
                      }`}
                    >
                      <Mic className={`w-3.5 h-3.5 mr-1 ${isDetectingVoice ? 'animate-pulse' : ''}`} />
                      Voz
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Deteccao de voz e legendas automaticas
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={undo}
                      disabled={!canUndo}
                      className="h-8 px-2 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Desfazer (Ctrl+Z)
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={redo}
                      disabled={!canRedo}
                      className="h-8 px-2 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Refazer (Ctrl+Shift+Z)
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={rotateVideo}
                      className="h-8 px-3 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                    >
                      <RotateCw className={`w-3.5 h-3.5 mr-1 ${rotation !== 0 ? 'text-emerald-400' : ''}`} />
                      {rotation === 0 ? 'Girar' : `${rotation}°`}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Girar video 90°
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={splitAtPlayhead}
                      className="h-8 px-3 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                    >
                      <Scissors className="w-3.5 h-3.5 mr-1" />
                      Dividir
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Dividir no momento atual ({Math.round(currentTime)}s)
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetEditor}
                      className="h-8 px-3 text-xs text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                    >
                      <Undo2 className="w-3.5 h-3.5 mr-1" />
                      Novo
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">
                    Novo projeto
                  </TooltipContent>
                </Tooltip>

                <Button
                  size="sm"
                  onClick={() => setIsExporting(true)}
                  disabled={isExporting || !videoUrl}
                  className="h-8 px-4 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-medium"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Exportar
                </Button>

                <ThemeSelector />
              </div>
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}