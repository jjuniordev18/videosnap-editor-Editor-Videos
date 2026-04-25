'use client';

import { useAudioStore } from '@/store/audio-store';
import { useEditorStore } from '@/store/editor-store';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, RotateCcw, Mic, Wand2, Sparkles } from 'lucide-react';
import Waveform from './Waveform';

export default function AudioTreatmentPanel() {
  const {
    volume,
    fadeIn,
    fadeOut,
    noiseReduction,
    eqBass,
    eqMid,
    eqTreble,
    voiceEnhance,
    normalize,
    setVolume,
    setFadeIn,
    setFadeOut,
    setNoiseReduction,
    setEqBass,
    setEqMid,
    setEqTreble,
    setVoiceEnhance,
    setNormalize,
    resetAudio,
  } = useAudioStore();

  const videoUrl = useEditorStore((s) => s.videoUrl);
  const currentTime = useEditorStore((s) => s.currentTime);
  const duration = useEditorStore((s) => s.videoDuration);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);

  const presets = [
    { name: 'Podcast', settings: { voiceEnhance: true, normalize: true, eqMid: 2 } },
    { name: 'Musical', settings: { eqBass: 3, eqTreble: 2 } },
    { name: 'Narrativa', settings: { voiceEnhance: true, eqMid: 1, eqBass: -1 } },
    { name: 'Ambiente', settings: { noiseReduction: 30, eqBass: 2 } },
  ];

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-200">Tratamento de Audio</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetAudio}
          className="h-7 text-xs text-gray-400 hover:text-white"
        >
          <RotateCcw className="w-3 h-3 mr-1" />
          Resetar
        </Button>
      </div>

      <Waveform 
        audioUrl={videoUrl || undefined}
        currentTime={currentTime}
        duration={duration}
        onSeek={setCurrentTime}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-gray-400">Volume</Label>
          <div className="flex items-center gap-2">
            {volume === 0 ? (
              <VolumeX className="w-4 h-4 text-gray-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-gray-500" />
            )}
            <span className="text-xs text-gray-500 w-8 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
        <Slider
          value={[volume]}
          onValueChange={([v]) => setVolume(v)}
          min={0}
          max={2}
          step={0.1}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label className="text-xs text-gray-400">Fade In (s)</Label>
          <div className="flex items-center gap-2">
            <Slider
              value={[fadeIn]}
              onValueChange={([v]) => setFadeIn(v)}
              min={0}
              max={3}
              step={0.1}
              className="flex-1"
            />
            <span className="text-xs text-gray-500 w-8">{fadeIn.toFixed(1)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-gray-400">Fade Out (s)</Label>
          <div className="flex items-center gap-2">
            <Slider
              value={[fadeOut]}
              onValueChange={([v]) => setFadeOut(v)}
              min={0}
              max={3}
              step={0.1}
              className="flex-1"
            />
            <span className="text-xs text-gray-500 w-8">{fadeOut.toFixed(1)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-[#2a2a2a]">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-gray-400">Equalizador</Label>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-8">Baixo</span>
            <Slider
              value={[eqBass]}
              onValueChange={([v]) => setEqBass(v)}
              min={-12}
              max={12}
              step={1}
              className="flex-1"
            />
            <span className="text-[10px] text-gray-500 w-6">{eqBass > 0 ? '+' : ''}{eqBass}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-8">Medio</span>
            <Slider
              value={[eqMid]}
              onValueChange={([v]) => setEqMid(v)}
              min={-12}
              max={12}
              step={1}
              className="flex-1"
            />
            <span className="text-[10px] text-gray-500 w-6">{eqMid > 0 ? '+' : ''}{eqMid}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-8">Agudo</span>
            <Slider
              value={[eqTreble]}
              onValueChange={([v]) => setEqTreble(v)}
              min={-12}
              max={12}
              step={1}
              className="flex-1"
            />
            <span className="text-[10px] text-gray-500 w-6">{eqTreble > 0 ? '+' : ''}{eqTreble}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-[#2a2a2a]">
        <div className="space-y-2">
          <Label className="text-xs text-gray-400">Reducao de Ruído</Label>
          <div className="flex items-center gap-2">
            <Slider
              value={[noiseReduction]}
              onValueChange={([v]) => setNoiseReduction(v)}
              min={0}
              max={100}
              step={5}
              className="flex-1"
            />
            <span className="text-xs text-gray-500 w-8">{noiseReduction}%</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <Mic className="w-4 h-4 text-gray-500" />
            <Label className="text-xs text-gray-400">Melhorar Voz</Label>
          </div>
          <Switch
            checked={voiceEnhance}
            onCheckedChange={setVoiceEnhance}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gray-500" />
            <Label className="text-xs text-gray-400">Normalizar Audio</Label>
          </div>
          <Switch
            checked={normalize}
            onCheckedChange={setNormalize}
          />
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-[#2a2a2a]">
        <Label className="text-xs text-gray-400">Presets</Label>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => {
                const { settings } = preset;
                if (settings.voiceEnhance !== undefined) setVoiceEnhance(settings.voiceEnhance);
                if (settings.normalize !== undefined) setNormalize(settings.normalize);
                if (settings.eqBass !== undefined) setEqBass(settings.eqBass);
                if (settings.eqMid !== undefined) setEqMid(settings.eqMid);
                if (settings.eqTreble !== undefined) setEqTreble(settings.eqTreble);
                if (settings.noiseReduction !== undefined) setNoiseReduction(settings.noiseReduction);
              }}
              className="px-3 py-2 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] hover:border-emerald-500/30 transition-colors text-xs text-gray-400 hover:text-white"
            >
              <Wand2 className="w-3 h-3 mr-1.5 inline" />
              {preset.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}