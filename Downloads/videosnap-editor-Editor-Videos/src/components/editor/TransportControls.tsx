'use client';

import { useEditorStore } from '@/store/editor-store';
import { 
  Scissors, 
  Split, 
  BookmarkPlus, 
  ArrowLeftToLine, 
  ArrowRightToLine,
  ChevronsLeft,
  ChevronsRight,
  Rewind,
  FastForward,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Bookmark,
  Undo2,
  RotateCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function TransportControls() {
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentTime = useEditorStore((s) => s.currentTime);
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const splitPoints = useEditorStore((s) => s.splitPoints);
  
  const togglePlayPause = useEditorStore((s) => s.togglePlayPause);
  const seekForward = useEditorStore((s) => s.seekForward);
  const seekBackward = useEditorStore((s) => s.seekBackward);
  const goToStart = useEditorStore((s) => s.goToStart);
  const goToEnd = useEditorStore((s) => s.goToEnd);
  const setInPoint = useEditorStore((s) => s.setInPoint);
  const setOutPoint = useEditorStore((s) => s.setOutPoint);
  const splitAtPlayhead = useEditorStore((s) => s.splitAtPlayhead);
  const removeSplitPoint = useEditorStore((s) => s.removeSplitPoint);
  const clearAllSplitPoints = useEditorStore((s) => s.clearAllSplitPoints);
  const addMarker = useEditorStore((s) => s.addMarker);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);

  const undoSplit = () => {
    if (splitPoints.length > 0) {
      removeSplitPoint(splitPoints[splitPoints.length - 1]);
    }
  };

  const clearAllSplits = () => {
    if (splitPoints.length > 0) {
      clearAllSplitPoints();
    }
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center justify-center px-2 py-1.5 bg-[var(--card)] border-t border-[var(--border)] rounded-b-lg">
        <div className="flex items-center gap-0.5 bg-[var(--muted)] rounded px-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={undo}
                disabled={!canUndo}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30"
              >
                <Undo2 className="w-3 h-3" />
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
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30"
              >
                <RotateCw className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Refazer (Ctrl+Shift+Z)
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-4 bg-[#2a2a2a] mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={goToStart}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <SkipBack className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Início (Home)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => seekBackward(5)}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <Rewind className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              -5s (J)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={togglePlayPause}
                className="h-7 w-7 p-0 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full"
              >
                {isPlaying ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3 ml-0.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Play/Pause (Espaço / K)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => seekForward(5)}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <FastForward className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              +5s (L)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={goToEnd}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <SkipForward className="w-3 h-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Fim (End)
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-4 bg-[#2a2a2a] mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={setInPoint}
                className="h-6 px-1.5 text-[10px] text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <ArrowLeftToLine className="w-3 h-3 mr-0.5" />
                In
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Definir ponto de entrada (I)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={setOutPoint}
                className="h-6 px-1.5 text-[10px] text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <ArrowRightToLine className="w-3 h-3 mr-0.5" />
                Out
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Definir ponto de saída (O)
            </TooltipContent>
          </Tooltip>

          <div className="w-px h-4 bg-[#2a2a2a] mx-0.5" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={splitAtPlayhead}
                className="h-6 px-1.5 text-[10px] text-amber-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <Split className="w-3 h-3 mr-0.5" />
                Dividir
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Dividir no playhead (B)
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={undoSplit}
                disabled={splitPoints.length === 0}
                className="h-6 px-1.5 text-[10px] text-gray-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30"
              >
                <Undo2 className="w-3 h-3 mr-0.5" />
                Desfazer
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Desfazer última divisão
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllSplits}
                disabled={splitPoints.length === 0}
                className="h-6 px-1.5 text-[10px] text-red-400 hover:text-white hover:bg-[#2a2a2a] disabled:opacity-30"
              >
                <Scissors className="w-3 h-3 mr-0.5" />
                Limpar
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Remover todas as divisões
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => addMarker(currentTime)}
                className="h-6 px-1.5 text-[10px] text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
              >
                <BookmarkPlus className="w-3 h-3 mr-0.5" />
                Marker
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Adicionar marcador (M)
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="ml-2 px-2 py-0.5 text-[10px] text-[var(--muted-foreground)] font-mono min-w-[60px] text-center">
          {formatTime(currentTime)} / {formatTime(videoDuration)}
        </div>
      </div>
    </TooltipProvider>
  );
}