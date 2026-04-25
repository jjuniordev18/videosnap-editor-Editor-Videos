'use client';

import { useState } from 'react';
import { useEditorStore } from '@/store/editor-store';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import MediaUploader from './MediaUploader';
import VideoPreview from './VideoPreview';
import Timeline from './Timeline';
import FilterPanel from './FilterPanel';
import TextOverlayPanel from './TextOverlayPanel';
import VoiceDetectionPanel from './VoiceDetectionPanel';
import BackgroundPanel from './BackgroundPanel';
import AnimationPanel from './AnimationPanel';
import BorderPanel from './BorderPanel';
import Toolbar from './Toolbar';
import SpeedControl from './SpeedControl';
import VolumeControl from './VolumeControl';
import ExportDialog from './ExportDialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sliders, Type, Settings, Mic, Image, Sparkles, Frame, X, Volume2, Scissors, Eraser } from 'lucide-react';
import TransportControls from './TransportControls';
import TransitionPanel from './TransitionPanel';
import AudioTreatmentPanel from './AudioTreatmentPanel';
import CropPanel from './CropPanel';
import WatermarkPanel from './WatermarkPanel';
import ThemeSelector from './ThemeSelector';

export default function VideoEditor() {
  useKeyboardShortcuts();
  
  const [showMobilePanel, setShowMobilePanel] = useState(false);
  
  const videoUrl = useEditorStore((s) => s.videoUrl);
  const rightPanelTab = useEditorStore((s) => s.rightPanelTab);
  const setRightPanelTab = useEditorStore((s) => s.setRightPanelTab);
  const isDetectingVoice = useEditorStore((s) => s.isDetectingVoice);

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--background)] overflow-hidden">
      {/* Toolbar */}
      <Toolbar onTogglePanel={() => setShowMobilePanel(!showMobilePanel)} />

      {/* Main content area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left: Video Preview */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Controls bar */}
          {videoUrl && (
            <div className="flex items-center gap-4 px-4 py-2 bg-[var(--secondary)] border-b border-[var(--border)] flex-shrink-0">
              <SpeedControl />
              <div className="w-px h-5 bg-[#2a2a2a]" />
              <VolumeControl />
              {isDetectingVoice && (
                <>
                  <div className="w-px h-5 bg-[#2a2a2a]" />
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[11px] text-red-400 font-medium">Detectando voz</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Preview area */}
          <div className="flex-1 p-1 min-h-0 relative flex flex-col">
            {videoUrl ? (
              <div className="flex-1 flex flex-col">
                <VideoPreview />
                <TransportControls />
              </div>
            ) : (
              <MediaUploader />
            )}
          </div>
        </div>

        {/* Right: Properties panel */}
        {videoUrl && (
          <div className="hidden md:flex w-80 flex-shrink-0 flex-col border-l border-[var(--border)] bg-[var(--card)]">
            <Tabs
              value={rightPanelTab}
              onValueChange={(v) => setRightPanelTab(v as 'filters' | 'text' | 'settings' | 'voice' | 'background' | 'animation' | 'border' | 'transition' | 'audio' | 'watermark')}
              className="flex flex-col h-full"
            >
              <TabsList className="w-full rounded-none border-b border-[var(--border)] bg-[var(--card)] min-h-[3.5rem] p-1 flex-wrap gap-0">
                <TabsTrigger value="filters" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Sliders className="w-3 h-3" />Filtros
                </TabsTrigger>
                <TabsTrigger value="crop" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-amber-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Scissors className="w-3 h-3" />Cortar
                </TabsTrigger>
                <TabsTrigger value="background" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Image className="w-3 h-3" />Fundo
                </TabsTrigger>
                <TabsTrigger value="text" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Type className="w-3 h-3" />Texto
                </TabsTrigger>
                <TabsTrigger value="animation" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Sparkles className="w-3 h-3" />Anim
                </TabsTrigger>
                <TabsTrigger value="border" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Frame className="w-3 h-3" />Mold
                </TabsTrigger>
                <TabsTrigger value="transition" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Sparkles className="w-3 h-3" />Trans
                </TabsTrigger>
                <TabsTrigger value="voice" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-red-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Mic className="w-3 h-3" />Voz
                </TabsTrigger>
                <TabsTrigger value="audio" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Volume2 className="w-3 h-3" />Audio
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-emerald-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Settings className="w-3 h-3" />Info
                </TabsTrigger>
                <TabsTrigger value="watermark" className="flex-1 rounded-none h-8 text-[9px] data-[state=active]:bg-[#1a1a1a] data-[state=active]:shadow-none data-[state=active]:text-red-400 text-gray-400 hover:text-gray-200 gap-1 px-1">
                  <Eraser className="w-3 h-3" />Borrar
                </TabsTrigger>
              </TabsList>
              <div className="flex-1 min-h-0">
                {rightPanelTab === 'filters' && <FilterPanel />}
                {rightPanelTab === 'crop' && <CropPanel />}
                {rightPanelTab === 'background' && <BackgroundPanel />}
                {rightPanelTab === 'text' && <TextOverlayPanel />}
                {rightPanelTab === 'animation' && <AnimationPanel />}
                {rightPanelTab === 'border' && <BorderPanel />}
                {rightPanelTab === 'transition' && <TransitionPanel />}
                {rightPanelTab === 'voice' && <VoiceDetectionPanel />}
                {rightPanelTab === 'audio' && <AudioTreatmentPanel />}
                {rightPanelTab === 'settings' && <InfoPanel />}
                {rightPanelTab === 'watermark' && <WatermarkPanel />}
              </div>
            </Tabs>
          </div>
        )}
      </div>

      {/* Timeline */}
      {videoUrl && <Timeline />}

      {/* Mobile Panel */}
      {videoUrl && showMobilePanel && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobilePanel(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-[#141414] flex flex-col shadow-xl">
            <div className="flex items-center justify-between p-3 border-b border-[#2a2a2a]">
              <span className="text-sm font-medium text-white">Painel</span>
              <button onClick={() => setShowMobilePanel(false)} className="p-1 text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {rightPanelTab === 'filters' && <FilterPanel />}
              {rightPanelTab === 'crop' && <CropPanel />}
              {rightPanelTab === 'background' && <BackgroundPanel />}
              {rightPanelTab === 'text' && <TextOverlayPanel />}
              {rightPanelTab === 'animation' && <AnimationPanel />}
              {rightPanelTab === 'border' && <BorderPanel />}
              {rightPanelTab === 'transition' && <TransitionPanel />}
              {rightPanelTab === 'voice' && <VoiceDetectionPanel />}
              {rightPanelTab === 'audio' && <AudioTreatmentPanel />}
              {rightPanelTab === 'settings' && <InfoPanel />}
            </div>
          </div>
        </div>
      )}

      <ExportDialog />
    </div>
  );
}

function InfoPanel() {
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const videoWidth = useEditorStore((s) => s.videoWidth);
  const videoHeight = useEditorStore((s) => s.videoHeight);
  const videoFile = useEditorStore((s) => s.videoFile);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const textOverlays = useEditorStore((s) => s.textOverlays);
  const aspectRatio = useEditorStore((s) => s.aspectRatio);

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        <h3 className="text-sm font-medium text-gray-300">Informacoes do Video</h3>

        <div className="space-y-2.5">
          <InfoRow label="Nome" value={videoFile?.name || '-'} />
          <InfoRow label="Tamanho" value={videoFile ? formatSize(videoFile.size) : '-'} />
          <InfoRow label="Resolucao" value={videoWidth && videoHeight ? `${videoWidth}x${videoHeight}` : '-'} />
          <InfoRow label="Duracao" value={`${videoDuration.toFixed(1)}s`} />
          <InfoRow label="Proporcao" value={aspectRatio} />
          <InfoRow label="Corte" value={`${trimStart.toFixed(1)}s — ${trimEnd.toFixed(1)}s`} />
          <InfoRow label="Duracao Cortada" value={`${(trimEnd - trimStart).toFixed(1)}s`} />
          <InfoRow label="Sobreposicoes" value={`${textOverlays.length}`} />
        </div>

        <div className="pt-3 border-t border-[#2a2a2a]">
          <p className="text-[11px] text-gray-500 leading-relaxed">
            VideoSnap Editor — Crie conteudo incrivel para TikTok, Instagram Reels, YouTube Shorts e Kwai.
          </p>
          <p className="text-[11px] text-gray-600 mt-2">
            Dica: Use os cortes para definir o trecho desejado, aplique filtros e adicione texto para personalizar seu video.
          </p>
        </div>
      </div>
    </ScrollArea>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs text-gray-300 font-mono truncate ml-4 max-w-[180px]">
        {value}
      </span>
    </div>
  );
}
