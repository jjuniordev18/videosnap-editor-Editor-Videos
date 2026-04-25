'use client';

import { useRef, useCallback, useState } from 'react';

export interface SpeechRecognitionResult {
  id: string;
  text: string;
  isFinal: boolean;
  startTime: number;
  endTime: number;
  confidence: number;
}

type SpeechRecognitionInstance = unknown;

interface UseSpeechRecognitionReturn {
  isSupported: boolean;
  isListening: boolean;
  interimText: string;
  results: SpeechRecognitionResult[];
  error: string | null;
  startListening: (videoElement: HTMLVideoElement, videoCurrentTime: number) => void;
  stopListening: () => void;
  clearResults: () => void;
}

export function useSpeechRecognition(): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [results, setResults] = useState<SpeechRecognitionResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const segmentStartRef = useRef<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastResultIndexRef = useRef<number>(0);

  // Check browser support
  const SpeechRecognitionAPI =
    typeof window !== 'undefined'
      ? (window.SpeechRecognition || (window as unknown as { webkitSpeechRecognition: typeof window.SpeechRecognition }).webkitSpeechRecognition)
      : null;

  const isSupported = !!SpeechRecognitionAPI;

  const startListening = useCallback(
    (videoElement: HTMLVideoElement, videoCurrentTime: number) => {
      if (!SpeechRecognitionAPI) {
        setError('Navegador nao suporta reconhecimento de fala. Use Chrome ou Edge.');
        return;
      }

      // Clean up previous instance
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'pt-BR';
      recognition.maxAlternatives = 1;

      videoRef.current = videoElement;
      segmentStartRef.current = videoCurrentTime;
      lastResultIndexRef.current = 0;

      recognition.onstart = () => {
        setIsListening(true);
        setError(null);
        setInterimText('');
      };

      recognition.onresult = (event: { results: { length: number; isFinal: boolean; [index: number]: { isFinal: boolean; 0: { transcript: string; confidence: number } } } }) => {
        const currentTime = videoRef.current?.currentTime ?? 0;
        let interim = '';

        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];

          if (result.isFinal) {
            const transcript = result[0].transcript.trim();
            if (transcript) {
              const segment: SpeechRecognitionResult = {
                id: `speech-${Date.now()}-${i}`,
                text: transcript,
                isFinal: true,
                startTime: segmentStartRef.current,
                endTime: currentTime,
                confidence: result[0].confidence,
              };
              segmentStartRef.current = currentTime;

              setResults((prev) => [...prev, segment]);
            }
          } else {
            interim += result[0].transcript;
          }
        }

        setInterimText(interim);
      };

      recognition.onerror = (event: { error: string }) => {
        const errorMessages: Record<string, string> = {
          'not-allowed': 'Permissao de microfone negada. Permita o acesso ao microfone nas configuracoes do navegador.',
          'no-speech': 'Nenhuma fala detectada. Tente falar mais perto do microfone.',
          'audio-capture': 'Nenhum microfone encontrado. Verifique se ha um microfone conectado.',
          'network': 'Erro de rede. Verifique sua conexao com a internet.',
          'aborted': 'Reconhecimento interrompido.',
          'service-not-allowed': 'Servico de reconhecimento de fala nao disponivel.',
        };
        setError(errorMessages[event.error] || `Erro: ${event.error}`);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch {
        setError('Falha ao iniciar reconhecimento. Tente novamente.');
      }
    },
    [SpeechRecognitionAPI]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimText('');
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setInterimText('');
    setError(null);
  }, []);

  return {
    isSupported,
    isListening,
    interimText,
    results,
    error,
    startListening,
    stopListening,
    clearResults,
  };
}
