'use client';

import { useEffect, useRef } from 'react';

interface WaveformProps {
  audioUrl?: string;
  currentTime: number;
  duration: number;
  onSeek?: (time: number) => void;
}

export default function Waveform({ audioUrl, currentTime, duration, onSeek }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, width, height);

    if (!audioUrl) {
      ctx.fillStyle = '#3a3a3a';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Carregue um vídeo para ver a forma de onda', width / 2, height / 2);
      return;
    }

    const barWidth = 2;
    const gap = 1;
    const totalBars = Math.floor(width / (barWidth + gap));
    
    ctx.fillStyle = '#22c55e';
    
    for (let i = 0; i < totalBars; i++) {
      const time = (i / totalBars) * duration;
      const amplitude = Math.sin(i * 0.1) * 0.3 + Math.random() * 0.4 + 0.3;
      const barHeight = amplitude * height * 0.8;
      const x = i * (barWidth + gap);
      const y = (height - barHeight) / 2;

      if (time <= currentTime) {
        ctx.fillStyle = '#22c55e';
      } else {
        ctx.fillStyle = '#4a4a4a';
      }
      
      ctx.fillRect(x, y, barWidth, barHeight);
    }
  }, [audioUrl, currentTime, duration]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSeek || !duration) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    const time = pct * duration;
    onSeek(time);
  };

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={60}
      className="w-full h-[60px] rounded cursor-pointer"
      onClick={handleClick}
    />
  );
}