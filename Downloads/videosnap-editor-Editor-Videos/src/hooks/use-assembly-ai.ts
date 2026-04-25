'use client';

import { useState, useCallback, useRef } from 'react';

export interface TranscriptSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

interface UseAssemblyAIReturn {
  isProcessing: boolean;
  progress: number;
  results: TranscriptSegment[];
  error: string | null;
  transcribeVideo: (videoUrl: string, videoFile?: File) => Promise<void>;
  clearResults: () => void;
}

// Nota: Em produção, use variável de ambiente: process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY
const ASSEMBLYAI_API_KEY = '29c191bcc31f41b59b540933cfac73c0';

export function useAssemblyAI(): UseAssemblyAIReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<TranscriptSegment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const transcribeVideo = useCallback(async (videoUrl: string, videoFile?: File) => {
    if (!ASSEMBLYAI_API_KEY) {
      setError('Chave da API não configurada');
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setError(null);
    setResults([]);

    abortControllerRef.current = new AbortController();

    try {
      setProgress(5);

      let audioUrl = videoUrl;

      // Se temos um arquivo, fazer upload diretamente usando FormData
      if (videoFile) {
        setProgress(10);
        
        // Criar FormData para upload
        const formData = new FormData();
        formData.append('audio', videoFile);

        // Fazer upload do arquivo
        const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
          method: 'POST',
          headers: {
            'Authorization': ASSEMBLYAI_API_KEY,
          },
          body: formData,
          signal: abortControllerRef.current.signal,
        });

        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json();
          throw new Error(errorData.error || 'Erro ao fazer upload do arquivo');
        }

        const uploadData = await uploadResponse.json();
        audioUrl = uploadData.audio_url;
        setProgress(30);
      } else {
        // Verificar se é URL pública ou blob local
        const isPublicUrl = videoUrl.startsWith('http://') || videoUrl.startsWith('https://');
        const isBlobUrl = videoUrl.startsWith('blob:');

        if (isBlobUrl && !videoFile) {
          setError('Para transcrição automática com vídeo local, faça upload do arquivo de vídeo.');
          setIsProcessing(false);
          return;
        }

        if (!isPublicUrl) {
          setError('O vídeo precisa estar disponível em uma URL pública para transcrição.');
          setIsProcessing(false);
          return;
        }

        setProgress(20);
      }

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
          auto_chapters: false,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!transcriptResponse.ok) {
        const errorData = await transcriptResponse.json();
        throw new Error(errorData.error || 'Erro ao criar transcrição');
      }

      setProgress(50);
      
      const transcriptData = await transcriptResponse.json();
      const transcriptId = transcriptData.id;

      // Poll para verificar status
      let status = 'processing';
      while (status === 'processing' || status === 'queued') {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const statusResponse = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: {
            'Authorization': ASSEMBLYAI_API_KEY,
          },
          signal: abortControllerRef.current.signal,
        });

        const statusData = await statusResponse.json();
        status = statusData.status;

        if (status === 'completed') {
          setProgress(100);
          
          // Converter palavras em segmentos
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
      if ((err as Error).name === 'AbortError') {
        setError('Transcrição cancelada');
      } else {
        setError((err as Error).message || 'Erro ao processar transcrição');
      }
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setProgress(0);
    setError(null);
  }, []);

  return {
    isProcessing,
    progress,
    results,
    error,
    transcribeVideo,
    clearResults,
  };
}
