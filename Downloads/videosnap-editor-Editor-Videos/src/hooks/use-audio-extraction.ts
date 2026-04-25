'use client';

import { useState, useCallback, useRef } from 'react';

export interface TranscriptSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

interface UseAudioExtractionReturn {
  isCapturing: boolean;
  isProcessing: boolean;
  progress: number;
  results: TranscriptSegment[];
  error: string | null;
  startCapture: () => Promise<void>;
  stopCapture: () => void;
  clearResults: () => void;
}

const ASSEMBLYAI_API_KEY = '29c191bcc31f41b59b540933cfac73c0';

export function useAudioExtraction(): UseAudioExtractionReturn {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<TranscriptSegment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const processAudio = useCallback(async (audioBlob: Blob) => {
    if (!ASSEMBLYAI_API_KEY) {
      setError('Chave da API não configurada');
      return;
    }

    setIsProcessing(true);
    setProgress(10);
    setError(null);

    try {
      // Fazer upload do áudio
      const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
        method: 'POST',
        headers: {
          'Authorization': ASSEMBLYAI_API_KEY,
        },
        body: audioBlob,
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(errorData.error || 'Erro ao fazer upload do áudio');
      }

      const uploadData = await uploadResponse.json();
      const audioUrl = uploadData.audio_url;
      setProgress(30);

      // Criar job de transcrição
      const transcriptResponse = await fetch('https://api.assemblyai.com/v2/transcript', {
        method: 'POST',
        headers: {
          'Authorization': ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audio_url: audioUrl,
          language_code: 'pt',
          speech_models: ['universal-2'],
          speaker_labels: true,
        }),
      });

      if (!transcriptResponse.ok) {
        const errorData = await transcriptResponse.json();
        throw new Error(errorData.error || 'Erro ao criar transcrição');
      }

      const transcriptData = await transcriptResponse.json();
      const transcriptId = transcriptData.id;
      setProgress(50);

      // Poll para verificar status
      let status = 'processing';
      while (status === 'processing' || status === 'queued') {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const statusResponse = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: {
            'Authorization': ASSEMBLYAI_API_KEY,
          },
        });

        const statusData = await statusResponse.json();
        status = statusData.status;

        if (status === 'completed') {
          setProgress(100);
          
          const words = statusData.words || [];
          const segments: TranscriptSegment[] = [];
          
          let currentSegment: Partial<TranscriptSegment> = {};
          let currentSpeaker = '';
          
          words.forEach((word: { text: string; start: number; end: number; speaker: string; confidence: number }, index: number) => {
            if (word.speaker !== currentSpeaker || index === words.length - 1) {
              if (currentSegment.text) {
                segments.push({
                  id: `segment-${segments.length}`,
                  text: currentSegment.text.trim(),
                  startTime: currentSegment.startTime || 0,
                  endTime: currentSegment.endTime || 0,
                  confidence: currentSegment.confidence || 0,
                });
              }
              currentSegment = {
                text: word.text,
                startTime: word.start / 1000,
                endTime: word.end / 1000,
                confidence: word.confidence,
              };
              currentSpeaker = word.speaker;
            } else {
              currentSegment.text += ' ' + word.text;
              currentSegment.endTime = word.end / 1000;
            }
          });

          setResults(segments);
        } else if (status === 'error') {
          throw new Error(statusData.error || 'Erro na transcrição');
        }
        
        setProgress(prev => Math.min(prev + 5, 90));
      }
    } catch (err) {
      setError((err as Error).message || 'Erro ao processar transcrição');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const startCapture = useCallback(async () => {
    try {
      setError(null);
      setResults([]);
      setProgress(0);

      // Obter o elemento de vídeo
      const videoEl = document.querySelector('video') as HTMLVideoElement;
      if (!videoEl) {
        setError('Nenhum vídeo encontrado');
        return;
      }

      // Tentar capturar áudio do sistema usando AudioContext
      // Isso requer que o usuário compartilhe a tela ou que o navegador suporte captura de áudio
      try {
        // Método 1: Tentar captura de áudio do sistema (funciona no Chrome com tela compartilhada)
        const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          } 
        });
        
        streamRef.current = stream;
        
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: 'audio/webm;codecs=opus',
        });
        
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          await processAudio(audioBlob);
          
          // Limpar stream
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
          }
        };

        mediaRecorder.start(1000); // Capturar a cada segundo
        setIsCapturing(true);

        // Reproduzir vídeo
        videoEl.currentTime = 0;
        await videoEl.play();

      } catch (audioErr) {
        // Se falhar, tentar método alternativo
        console.log('Método 1 falhou, tentando método 2:', audioErr);
        
        // Método 2: Simplesmente usar o microfone enquanto o vídeo toca
        // O usuário precisa ter o áudio do vídeo alto o suficiente
        setError('Capturando áudio do microfone enquanto o vídeo toca. Asegure que o áudio do vídeo esteja alto.');
        
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          await processAudio(audioBlob);
          
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
          }
        };

        mediaRecorder.start(1000);
        setIsCapturing(true);
        
        // Reproduzir vídeo
        videoEl.currentTime = 0;
        await videoEl.play();
      }

    } catch (err) {
      setError((err as Error).message || 'Erro ao capturar áudio');
      setIsCapturing(false);
    }
  }, [processAudio]);

  const stopCapture = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsCapturing(false);
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setProgress(0);
    setError(null);
  }, []);

  return {
    isCapturing,
    isProcessing,
    progress,
    results,
    error,
    startCapture,
    stopCapture,
    clearResults,
  };
}
