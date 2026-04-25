'use client';

import { useRef, useCallback, useEffect, useState } from 'react';
import { useSpeechRecognition, SpeechRecognitionResult } from '@/hooks/use-speech-recognition';
import { useAudioExtraction, TranscriptSegment } from '@/hooks/use-audio-extraction';
import { useEditorStore } from '@/store/editor-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  Mic,
  MicOff,
  Trash2,
  Captions,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Check,
  Copy,
  Volume2,
  Monitor,
} from 'lucide-react';

type DetectionMode = 'capture' | 'microphone';

export default function VoiceDetectionPanel() {
  const [detectionMode, setDetectionMode] = useState<DetectionMode>('capture');
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedAll, setCopiedAll] = useState(false);

  // Web Speech (microphone)
  const {
    isSupported,
    isListening,
    interimText,
    results: micResults,
    error: micError,
    startListening,
    stopListening,
    clearResults: clearMicResults,
  } = useSpeechRecognition();

  // Audio extraction (capture system audio)
  const {
    isCapturing,
    isProcessing,
    progress,
    results: captureResults,
    error: captureError,
    startCapture,
    stopCapture,
    clearResults: clearCaptureResults,
  } = useAudioExtraction();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoUrl = useEditorStore((s) => s.videoUrl);
  const currentTime = useEditorStore((s) => s.currentTime);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const addTextOverlayWithData = useEditorStore((s) => s.addTextOverlayWithData);
  const setIsDetectingVoice = useEditorStore((s) => s.setIsDetectingVoice);

  const results = detectionMode === 'microphone' ? micResults : captureResults;
  const error = detectionMode === 'microphone' ? micError : captureError;
  const isActive = detectionMode === 'microphone' ? isListening : (isCapturing || isProcessing);

  const clearResults = detectionMode === 'microphone' ? clearMicResults : clearCaptureResults;

  // Get video element from the DOM
  const getVideoElement = useCallback((): HTMLVideoElement | null => {
    const videoEl = document.querySelector('video');
    videoRef.current = videoEl;
    return videoEl;
  }, []);

  // Auto-stop when video reaches trim end
  const lastCurrentTimeRef = useRef(currentTime);
  useEffect(() => {
    if (isListening && trimEnd > 0) {
      if (lastCurrentTimeRef.current < trimEnd && currentTime >= trimEnd) {
        stopListening();
        setIsPlaying(false);
        setIsDetectingVoice(false);
      }
    }
    lastCurrentTimeRef.current = currentTime;
  }, [currentTime, trimEnd, isListening, stopListening, setIsPlaying]);

  const handleToggleMicDetection = useCallback(() => {
    const videoEl = getVideoElement();
    if (!videoEl) {
      alert('Nenhum vídeo carregado. Carregue um vídeo primeiro.');
      return;
    }

    if (isListening) {
      stopListening();
      setIsPlaying(false);
      setIsDetectingVoice(false);
    } else {
      const startTime = Math.max(currentTime, 0);
      videoEl.currentTime = startTime;
      setCurrentTime(startTime);
      setIsPlaying(true);
      setIsDetectingVoice(true);
      setTimeout(() => {
        startListening(videoEl, startTime);
      }, 300);
    }
  }, [isListening, currentTime, getVideoElement, stopListening, setIsPlaying, setIsDetectingVoice, setCurrentTime, startListening]);

  const handleToggleCapture = useCallback(() => {
    if (isCapturing || isProcessing) {
      stopCapture();
      setIsDetectingVoice(false);
    } else {
      setIsDetectingVoice(true);
      startCapture();
    }
  }, [isCapturing, isProcessing, startCapture, stopCapture, setIsDetectingVoice]);

  const handleApplyAsCaptions = useCallback(() => {
    if (results.length === 0) return;

    results.forEach((segment, index) => {
      const safeStart = Math.max(0, (segment.startTime || 0) - 0.2);
      const safeEnd = Math.max(safeStart + 0.5, (segment.endTime || 0) + 0.5);

      setTimeout(() => {
        addTextOverlayWithData({
          text: segment.text,
          x: 50,
          y: 80,
          fontSize: 28,
          color: '#ffffff',
          bgColor: '#000000',
          bgOpacity: 0.7,
          fontWeight: 'bold',
          startTime: safeStart,
          endTime: safeEnd,
          animation: 'fadeBoth',
        });
      }, index * 50);
    });
  }, [results, addTextOverlayWithData]);

  const handleCopyTranscription = useCallback(() => {
    const fullText = results.map((r) => r.text).join(' ');
    navigator.clipboard.writeText(fullText).then(() => {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    });
  }, [results]);

  const handleJumpToSegment = useCallback(
    (segment: TranscriptSegment | SpeechRecognitionResult) => {
      setCurrentTime(segment.startTime);
      const videoEl = getVideoElement();
      if (videoEl) {
        videoEl.currentTime = segment.startTime;
      }
    },
    [setCurrentTime, getVideoElement]
  );

  const formatSegmentTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header - always visible */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-[var(--border)] flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`} />
          <span className="text-xs font-medium text-[var(--foreground)]">Detecção de Voz</span>
          {results.length > 0 && (
            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full">
              {results.length} {results.length === 1 ? 'segmento' : 'segmentos'}
            </span>
          )}
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-[var(--accent)] transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Mode selector */}
          <div className="px-3 pt-3 flex-shrink-0">
            <div className="flex gap-1 p-1 bg-[var(--muted)] rounded-lg">
              <button
                onClick={() => setDetectionMode('capture')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] rounded transition-colors ${
                  detectionMode === 'capture'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                }`}
              >
                <Monitor className="w-3 h-3" />
                Captura
              </button>
              <button
                onClick={() => setDetectionMode('microphone')}
                disabled={!isSupported}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] rounded transition-colors ${
                  detectionMode === 'microphone'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                } ${!isSupported ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Mic className="w-3 h-3" />
                Microfone
              </button>
            </div>
          </div>

          {/* Main control button */}
          <div className="px-3 py-3 flex-shrink-0">
            {detectionMode === 'capture' ? (
              <button
                onClick={handleToggleCapture}
                disabled={!videoUrl}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30 disabled:opacity-50"
              >
                {isCapturing || isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isCapturing ? 'Capturando...' : `Processando... ${progress}%`}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span>Iniciar Captura de Áudio</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleToggleMicDetection}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                  isListening
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Parar Detecção</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Iniciar Detecção</span>
                  </>
                )}
              </button>
            )}

            {/* Status indicator */}
            {isActive && (
              <div className="mt-2 flex items-center gap-2 px-1">
                <div className="flex items-center gap-0.5">
                  <div className="w-1 bg-red-400 rounded-full animate-pulse" style={{ height: '8px', animationDelay: '0ms' }} />
                  <div className="w-1 bg-red-400 rounded-full animate-pulse" style={{ height: '14px', animationDelay: '150ms' }} />
                  <div className="w-1 bg-red-400 rounded-full animate-pulse" style={{ height: '10px', animationDelay: '300ms' }} />
                  <div className="w-1 bg-red-400 rounded-full animate-pulse" style={{ height: '16px', animationDelay: '450ms' }} />
                  <div className="w-1 bg-red-400 rounded-full animate-pulse" style={{ height: '6px', animationDelay: '600ms' }} />
                </div>
                <span className="text-[11px] text-red-400">
                  {detectionMode === 'capture' 
                    ? (isCapturing ? 'Capturando áudio do sistema...' : 'Processando áudio...') 
                    : 'Ouvindo... Reproduza o vídeo com áudio'}
                </span>
              </div>
            )}

            {/* Progress bar for capture mode */}
            {detectionMode === 'capture' && isProcessing && (
              <div className="mt-2 w-full bg-[var(--muted)] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="mx-3 mb-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg flex-shrink-0">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-red-400 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Interim text (microphone mode only) */}
          {detectionMode === 'microphone' && isListening && interimText && (
            <div className="mx-3 mb-2 p-2 bg-[var(--muted)] border border-[var(--border)] rounded-lg flex-shrink-0">
              <div className="flex items-center gap-1.5 mb-1">
                <Loader2 className="w-3 h-3 text-amber-400 animate-spin" />
                <span className="text-[10px] text-amber-400 font-medium uppercase tracking-wider">
                  Detectando...
                </span>
              </div>
              <p className="text-xs text-[var(--foreground)] italic">"{interimText}"</p>
            </div>
          )}

          {/* Results list */}
          <ScrollArea className="flex-1 min-h-0">
            <div className="px-3 pb-2">
              {results.length === 0 && !isActive && (
                <div className="text-center py-6">
                  {detectionMode === 'capture' ? (
                    <Volume2 className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  ) : (
                    <Mic className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  )}
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {detectionMode === 'capture'
                      ? 'Clique em "Iniciar Captura" para capturar o áudio do vídeo'
                      : 'Clique em "Iniciar" para detectar a voz do vídeo'}
                  </p>
                  <p className="text-[10px] text-gray-600 mt-1">
                    {detectionMode === 'capture'
                      ? 'O vídeo será reproduzido e o áudio será captado pelo microfone'
                      : 'O vídeo será reproduzido automaticamente e a fala será transcrita'}
                  </p>
                </div>
              )}

              {results.length > 0 && (
                <div className="space-y-1.5">
                  {results.map((segment, index) => (
                    <button
                      key={segment.id}
                      onClick={() => handleJumpToSegment(segment)}
                      className="w-full text-left p-2 rounded-lg bg-[var(--muted)] border border-[var(--border)] hover:border-emerald-500/30 hover:bg-[var(--accent)] transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] text-[var(--muted-foreground)] font-mono">
                          {formatSegmentTime(segment.startTime)} - {formatSegmentTime(segment.endTime)}
                        </span>
                        <span className="text-[10px] text-gray-600">
                          {Math.round((segment.confidence || 0) * 100)}%
                        </span>
                      </div>
                      <p className="text-xs text-[var(--foreground)] leading-relaxed">
                        {segment.text}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Actions bar */}
          {results.length > 0 && (
            <div className="px-3 py-2 border-t border-[var(--border)] flex-shrink-0 space-y-2">
              {/* Apply as captions */}
              <Button
                size="sm"
                onClick={handleApplyAsCaptions}
                className="w-full h-8 text-xs bg-emerald-500 hover:bg-emerald-600 text-white font-medium"
              >
                <Captions className="w-3.5 h-3.5 mr-1.5" />
                Gerar Legendas Automáticas ({results.length})
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyTranscription}
                  className="flex-1 h-7 text-[11px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)]"
                >
                  {copiedAll ? (
                    <Check className="w-3 h-3 mr-1 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3 mr-1" />
                  )}
                  {copiedAll ? 'Copiado!' : 'Copiar Texto'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearResults}
                  className="flex-1 h-7 text-[11px] text-[var(--muted-foreground)] hover:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  Limpar
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
