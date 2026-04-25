'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useEditorStore } from '@/store/editor-store';
import { useVideoStore } from '@/store/video-store';
import type { TextOverlay } from '@/types';
import { buildFilterString } from '@/lib/filter-presets';
import { getAspectRatioDimensions } from '@/lib/video-utils';
import { Download, Loader2, X, CheckCircle2, Eye, Play, Pause, Maximize2 } from 'lucide-react';

export default function ExportDialog() {
  const isExporting = useEditorStore((s) => s.isExporting);
  const exportProgress = useEditorStore((s) => s.exportProgress);
  const videoUrl = useEditorStore((s) => s.videoUrl);
  const aspectRatio = useEditorStore((s) => s.aspectRatio);
  const background = useVideoStore((s) => s.background);
  const border = useVideoStore((s) => s.border);
  const crop = useVideoStore((s) => s.crop);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const brightness = useEditorStore((s) => s.brightness);
  const contrast = useEditorStore((s) => s.contrast);
  const saturation = useEditorStore((s) => s.saturation);
  const hueRotate = useEditorStore((s) => s.hueRotate);
  const blur = useEditorStore((s) => s.blur);
  const sepia = useEditorStore((s) => s.sepia);
  const grayscale = useEditorStore((s) => s.grayscale);
  const textOverlays = useEditorStore((s) => s.textOverlays);
  const volume = useEditorStore((s) => s.volume);
  const watermarkEnabled = useEditorStore((s) => s.watermarkEnabled);
  const watermarkArea = useEditorStore((s) => s.watermarkArea);
  const setIsExporting = useEditorStore((s) => s.setIsExporting);
  const setExportProgress = useEditorStore((s) => s.setExportProgress);

  const [resolution, setResolution] = useState('1080p');
  const [format, setFormat] = useState<'webm' | 'mp4'>('webm');

  const [status, setStatus] = useState<'idle' | 'preview' | 'exporting' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const abortRef = useRef(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const getResolutionMultiplier = () => {
    switch (resolution) {
      case '720p': return 0.667;
      case '1080p': return 1;
      case '4k': return 2;
      default: return 1;
    }
  };

  const getEstimatedSize = () => {
    const m = getResolutionMultiplier();
    const width = Math.round(baseDims.width * m);
    const height = Math.round(baseDims.height * m);
    const duration = trimEnd - trimStart;
    
    const pixelsPerSecond = width * height * 30;
    const bitrate = resolution === '4k' ? 20000000 : 8000000;
    const bytesPerSecond = (bitrate / 8);
    const totalBytes = bytesPerSecond * duration;
    
    if (totalBytes < 1024 * 1024) {
      return `${Math.round(totalBytes / 1024)} KB`;
    } else if (totalBytes < 1024 * 1024 * 1024) {
      return `${Math.round(totalBytes / (1024 * 1024))} MB`;
    } else {
      return `${(totalBytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
  };

  const getResolutionLabel = (base: { width: number; height: number }) => {
    const m = getResolutionMultiplier();
    return `${Math.round(base.width * m)}×${Math.round(base.height * m)}`;
  };

  const baseDims = getAspectRatioDimensions(aspectRatio);

  const handlePreviewFrame = useCallback(() => {
    const video = previewVideoRef.current;
    const canvas = previewCanvasRef.current;
    if (!video || !canvas) {
      return;
    }

    if (video.paused || video.ended) {
      setIsPreviewPlaying(false);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const multiplier = getResolutionMultiplier();
    const canvasWidth = Math.round(baseDims.width * multiplier);
    const canvasHeight = Math.round(baseDims.height * multiplier);

    if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
    }

    // Draw background (if set)
    if (background) {
      if (background.type === 'solid' || background.type === 'gradient') {
        ctx.fillStyle = background.value;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      } else if (background.type === 'blur') {
        ctx.filter = background.value;
        ctx.fillStyle = '#333333';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        ctx.filter = 'none';
      }
    } else {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // Apply filters to video
    const filterStr = buildFilterString({
      brightness, contrast, saturation, hueRotate, blur, sepia, grayscale,
    });
    ctx.filter = filterStr;

    const videoAspect = video.videoWidth / video.videoHeight;
    const canvasAspect = canvasWidth / canvasHeight;
    
    const cropTopPct = crop.top / 100;
    const cropBottomPct = crop.bottom / 100;
    const cropLeftPct = crop.left / 100;
    const cropRightPct = crop.right / 100;
    
    const effectiveCanvasWidth = canvasWidth * (1 - cropLeftPct - cropRightPct);
    const effectiveCanvasHeight = canvasHeight * (1 - cropTopPct - cropBottomPct);
    const cropLeft = cropLeftPct * canvasWidth;
    const cropTop = cropTopPct * canvasHeight;
    
    const srcX = cropLeftPct * video.videoWidth;
    const srcY = cropTopPct * video.videoHeight;
    const srcW = video.videoWidth * (1 - cropLeftPct - cropRightPct);
    const srcH = video.videoHeight * (1 - cropTopPct - cropBottomPct);
    
    let drawW, drawH, drawX, drawY;

    if (videoAspect > canvasAspect) {
      drawW = canvasWidth;
      drawH = canvasWidth / videoAspect;
      drawX = 0;
      drawY = (canvasHeight - drawH) / 2;
    } else {
      drawH = canvasHeight;
      drawW = canvasHeight * videoAspect;
      drawX = (canvasWidth - drawW) / 2;
      drawY = 0;
    }

    ctx.drawImage(video, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
    ctx.filter = 'none';

    if (watermarkEnabled && watermarkArea) {
      const wmX = (watermarkArea.x / 100) * drawW + drawX;
      const wmY = (watermarkArea.y / 100) * drawH + drawY;
      const wmW = (watermarkArea.width / 100) * drawW;
      const wmH = (watermarkArea.height / 100) * drawH;
      
      if (wmW > 0 && wmH > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(wmX, wmY, wmW, wmH);
        ctx.clip();
        ctx.filter = 'blur(15px)';
        ctx.drawImage(video, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
        ctx.restore();
      }
    }

    const currentVideoTime = video.currentTime;
    textOverlays.forEach((overlay: TextOverlay) => {
      if (currentVideoTime < overlay.startTime || currentVideoTime > overlay.endTime) return;

      let opacity = 1;
      if (overlay.animation === 'fadeIn') {
        const elapsed = currentVideoTime - overlay.startTime;
        opacity = Math.min(elapsed / 0.5, 1);
      } else if (overlay.animation === 'fadeOut') {
        const remaining = overlay.endTime - currentVideoTime;
        opacity = Math.min(remaining / 0.5, 1);
      } else if (overlay.animation === 'fadeBoth') {
        const overlayDuration = overlay.endTime - overlay.startTime;
        const fadeTime = Math.min(0.5, overlayDuration / 3);
        const elapsed = currentVideoTime - overlay.startTime;
        const remaining = overlay.endTime - currentVideoTime;
        if (elapsed < fadeTime) opacity = elapsed / fadeTime;
        else if (remaining < fadeTime) opacity = remaining / fadeTime;
      }

      const x = (overlay.x / 100) * effectiveCanvasWidth + cropLeft;
      const y = (overlay.y / 100) * effectiveCanvasHeight + cropTop;
      const scaledFontSize = overlay.fontSize * multiplier;

      ctx.globalAlpha = opacity;
      ctx.font = `${overlay.fontWeight} ${scaledFontSize}px sans-serif`;
      ctx.textAlign = overlay.textAlign || 'center';
      ctx.textBaseline = 'middle';

      const boxW = ((overlay.boxWidth || 80) / 100) * canvasWidth;
      const boxH = ((overlay.boxHeight || 20) / 100) * canvasHeight;
      const boxPadding = (overlay.padding || 12) * multiplier;
      const boxRadius = (overlay.borderRadius || 8) * multiplier;

      const boxX = x - boxW / 2;
      const boxY = y - boxH / 2;

      if (overlay.bgOpacity > 0) {
        const bgR = parseInt(overlay.bgColor.slice(1, 3), 16);
        const bgG = parseInt(overlay.bgColor.slice(3, 5), 16);
        const bgB = parseInt(overlay.bgColor.slice(5, 7), 16);
        ctx.fillStyle = `rgba(${bgR}, ${bgG}, ${bgB}, ${overlay.bgOpacity})`;
        
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, boxRadius);
        ctx.fill();
      }

      ctx.fillStyle = overlay.color;
      ctx.fillText(overlay.text, x, y);
      ctx.globalAlpha = 1;
    });

    // Draw border around video
    if (border && border.width > 0) {
      ctx.strokeStyle = border.type === 'gradient' ? border.gradient || '#fff' : border.color || '#fff';
      ctx.lineWidth = border.width * multiplier;
      
      let borderX = drawX;
      let borderY = drawY;
      let borderW = drawW;
      let borderH = drawH;
      
      if (ctx.strokeStyle.includes('gradient')) {
        const gradient = ctx.createLinearGradient(borderX, borderY, borderX + borderW, borderY + borderH);
        ctx.strokeStyle = gradient;
      }
      
      ctx.strokeRect(borderX, borderY, borderW, borderH);
    }

    if (video.paused || video.ended) {
      setIsPreviewPlaying(false);
      return;
    }

    animationFrameRef.current = requestAnimationFrame(handlePreviewFrame);
  }, [brightness, contrast, saturation, hueRotate, blur, sepia, grayscale, textOverlays, background, border, crop, baseDims]);

  const handlePreviewStart = async () => {
    if (!videoUrl) {
      alert('Nenhum vídeo carregado');
      return;
    }
    
    setStatus('preview');
    
    await new Promise(resolve => setTimeout(resolve, 200));
    
    const video = previewVideoRef.current;
    if (video) {
      video.currentTime = trimStart;
      try {
        await video.play();
        setIsPreviewPlaying(true);
        animationFrameRef.current = requestAnimationFrame(handlePreviewFrame);
      } catch (e) {
        console.error('Play error:', e);
      }
    }
  };

  const togglePreviewPlayback = () => {
    const video = previewVideoRef.current;
    if (!video) return;

    if (isPreviewPlaying) {
      video.pause();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setIsPreviewPlaying(false);
    } else {
      video.currentTime = trimStart;
      video.play();
      setIsPreviewPlaying(true);
      animationFrameRef.current = requestAnimationFrame(handlePreviewFrame);
    }
  };

  const handleExport = async () => {
    if (!videoUrl) return;

    abortRef.current = false;
    setStatus('exporting');
    setExportProgress(0);

    try {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = false;
      video.crossOrigin = 'anonymous';
      video.preload = 'auto';
      video.volume = volume;

      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Falha ao carregar vídeo'));
      });

      const multiplier = getResolutionMultiplier();
      const canvasWidth = Math.round(baseDims.width * multiplier);
      const canvasHeight = Math.round(baseDims.height * multiplier);

      const canvas = document.createElement('canvas');
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d')!;

      const filterStr = buildFilterString({
        brightness, contrast, saturation, hueRotate, blur, sepia, grayscale,
      });

      const canvasStream = canvas.captureStream(60);
      
      // Use higher quality settings
      const mimeType = 'video/webm;codecs=vp9';
      const supportedMime = MediaRecorder.isTypeSupported(mimeType) ? mimeType : 'video/webm';
      
      // Capture audio from video element
      let audioContext: AudioContext | null = null;
      let mediaStreamDestination: MediaStreamAudioDestinationNode | null = null;
      
      try {
        audioContext = new AudioContext();
        mediaStreamDestination = audioContext.createMediaStreamDestination();
        const source = audioContext.createMediaElementSource(video);
        
        // Add gain node to control volume
        const gainNode = audioContext.createGain();
        gainNode.gain.value = volume;
        
        source.connect(gainNode);
        gainNode.connect(mediaStreamDestination);
        source.connect(audioContext.destination);
        
        if (mediaStreamDestination.stream.getAudioTracks().length > 0) {
          canvasStream.addTrack(mediaStreamDestination.stream.getAudioTracks()[0]);
        }
      } catch (e) {
        console.log('Audio capture not available:', e);
      }

      const mediaRecorder = new MediaRecorder(canvasStream, {
        mimeType: supportedMime,
        videoBitsPerSecond: resolution === '4k' ? 25_000_000 : 12_000_000,
      });

      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const exportDone = new Promise<Blob>((resolve, reject) => {
        mediaRecorder.onstop = () => {
          // Always export as webm for browser compatibility, rename to mp4 only
          const blobType = 'video/webm';
          resolve(new Blob(chunks, { type: blobType }));
        };
        mediaRecorder.onerror = () => reject(new Error('Erro na gravação'));
      });

      mediaRecorder.start(100);

      video.currentTime = trimStart;
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
      });

      const durationToExport = trimEnd - trimStart;
      
      const frameInterval = 1000 / 60;
      let lastFrameTime = performance.now();

      const renderFrame = async () => {
        if (abortRef.current) {
          mediaRecorder.stop();
          video.pause();
          return;
        }

        const now = performance.now();
        const delta = now - lastFrameTime;
        
        if (delta < frameInterval) {
          requestAnimationFrame(renderFrame);
          return;
        }
        
        lastFrameTime = now;
        
        if (video.paused || video.ended || video.currentTime >= trimEnd) {
          mediaRecorder.stop();
          video.pause();
          return;
        }

        if (video.readyState < 2) {
          requestAnimationFrame(renderFrame);
          return;
        }

        // Draw background
        if (background) {
          if (background.type === 'solid' || background.type === 'gradient') {
            ctx.fillStyle = background.value;
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
          } else if (background.type === 'blur') {
            ctx.filter = background.value;
            ctx.fillStyle = '#333333';
            ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            ctx.filter = 'none';
          }
        } else {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);
        }

        ctx.filter = filterStr;

        const videoAspect = video.videoWidth / video.videoHeight;
        const canvasAspect = canvasWidth / canvasHeight;
        
        const cropTopPct = crop.top / 100;
        const cropBottomPct = crop.bottom / 100;
        const cropLeftPct = crop.left / 100;
        const cropRightPct = crop.right / 100;
        
        const srcX = cropLeftPct * video.videoWidth;
        const srcY = cropTopPct * video.videoHeight;
        const srcW = video.videoWidth * (1 - cropLeftPct - cropRightPct);
        const srcH = video.videoHeight * (1 - cropTopPct - cropBottomPct);
        
        let drawW, drawH, drawX, drawY;

        if (videoAspect > canvasAspect) {
          drawW = canvasWidth;
          drawH = canvasWidth / videoAspect;
          drawX = 0;
          drawY = (canvasHeight - drawH) / 2;
        } else {
          drawH = canvasHeight;
          drawW = canvasHeight * videoAspect;
          drawX = (canvasWidth - drawW) / 2;
          drawY = 0;
        }

        ctx.drawImage(video, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
        ctx.filter = 'none';

        if (watermarkEnabled && watermarkArea) {
          const wmX = (watermarkArea.x / 100) * drawW + drawX;
          const wmY = (watermarkArea.y / 100) * drawH + drawY;
          const wmW = (watermarkArea.width / 100) * drawW;
          const wmH = (watermarkArea.height / 100) * drawH;
          
          if (wmW > 0 && wmH > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(wmX, wmY, wmW, wmH);
            ctx.clip();
            ctx.filter = 'blur(15px)';
            ctx.drawImage(video, srcX, srcY, srcW, srcH, drawX, drawY, drawW, drawH);
            ctx.restore();
          }
        }

        const effectiveCanvasWidth = canvasWidth - (crop.left / 100) * canvasWidth - (crop.right / 100) * canvasWidth;
        const effectiveCanvasHeight = canvasHeight - (crop.top / 100) * canvasHeight - (crop.bottom / 100) * canvasHeight;
        const cropLeftPx = (crop.left / 100) * canvasWidth;
        const cropTopPx = (crop.top / 100) * canvasHeight;

        const currentVideoTime = video.currentTime;
        console.log('Current time:', currentVideoTime, 'Overlays:', textOverlays.length);
        
        textOverlays.forEach((overlay: TextOverlay) => {
          console.log('Overlay:', overlay.text, 'Start:', overlay.startTime, 'End:', overlay.endTime);
          
          if (currentVideoTime < overlay.startTime || currentVideoTime > overlay.endTime) return;

          let opacity = 1;
          if (overlay.animation === 'fadeIn') {
            const elapsed = currentVideoTime - overlay.startTime;
            opacity = Math.min(elapsed / 0.5, 1);
          } else if (overlay.animation === 'fadeOut') {
            const remaining = overlay.endTime - currentVideoTime;
            opacity = Math.min(remaining / 0.5, 1);
          } else if (overlay.animation === 'fadeBoth') {
            const overlayDuration = overlay.endTime - overlay.startTime;
            const fadeTime = Math.min(0.5, overlayDuration / 3);
            const elapsed = currentVideoTime - overlay.startTime;
            const remaining = overlay.endTime - currentVideoTime;
            if (elapsed < fadeTime) opacity = elapsed / fadeTime;
            else if (remaining < fadeTime) opacity = remaining / fadeTime;
          }

          const x = (overlay.x / 100) * effectiveCanvasWidth + cropLeftPx;
          const y = (overlay.y / 100) * effectiveCanvasHeight + cropTopPx;
          const scaledFontSize = overlay.fontSize * multiplier;

          ctx.globalAlpha = opacity;
          ctx.font = `${overlay.fontWeight} ${scaledFontSize}px sans-serif`;
          ctx.textAlign = overlay.textAlign || 'center';
          ctx.textBaseline = 'middle';

          const boxW = ((overlay.boxWidth || 80) / 100) * effectiveCanvasWidth;
          const boxH = ((overlay.boxHeight || 20) / 100) * effectiveCanvasHeight;
          const boxPadding = (overlay.padding || 12) * multiplier;
          const boxRadius = (overlay.borderRadius || 8) * multiplier;

          const boxX = x - boxW / 2;
          const boxY = y - boxH / 2;

          if (overlay.bgOpacity > 0) {
            const bgR = parseInt(overlay.bgColor.slice(1, 3), 16);
            const bgG = parseInt(overlay.bgColor.slice(3, 5), 16);
            const bgB = parseInt(overlay.bgColor.slice(5, 7), 16);
            ctx.fillStyle = `rgba(${bgR}, ${bgG}, ${bgB}, ${overlay.bgOpacity})`;
            
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxW, boxH, boxRadius);
            ctx.fill();
          }

          ctx.fillStyle = overlay.color;
          ctx.fillText(overlay.text, x, y);
          ctx.globalAlpha = 1;
        });

        // Draw border
        if (border && border.width > 0) {
          ctx.strokeStyle = border.type === 'gradient' ? border.gradient || '#fff' : border.color || '#fff';
          ctx.lineWidth = border.width * multiplier;
          
          let borderX = drawX;
          let borderY = drawY;
          let borderW = drawW;
          let borderH = drawH;
          
          if (border.type === 'gradient' && border.gradient) {
            const gradient = ctx.createLinearGradient(borderX, borderY, borderX + borderW, borderY + borderH);
            gradient.addColorStop(0, '#ff7e5f');
            gradient.addColorStop(1, '#feb47b');
            ctx.strokeStyle = gradient;
          }
          
          ctx.strokeRect(borderX, borderY, borderW, borderH);
        }

        // Draw watermark - Bottom right
        const fontSize = Math.max(12, Math.floor(canvasWidth * 0.018));
        ctx.font = `bold ${fontSize}px Georgia, serif`;
        
        // Bottom right
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        const brPadding = fontSize * 0.8;
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;
        ctx.fillText('Jr Gomes', canvasWidth - brPadding, canvasHeight - brPadding);
        
        // Top left
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('Jr Gomes', brPadding, brPadding);
        
        ctx.shadowColor = 'transparent';
        ctx.globalAlpha = 1;

        const elapsed = video.currentTime - trimStart;
        const progress = Math.min((elapsed / durationToExport) * 100, 100);
        setExportProgress(progress);

        requestAnimationFrame(renderFrame);
      };

      video.playbackRate = 1;
      video.muted = false;
      video.volume = volume;
      
      // Wait for video to be ready
      if (video.readyState < 2) {
        await new Promise<void>((resolve) => {
          video.onloadeddata = () => resolve();
        });
      }
      
      await video.play();
      requestAnimationFrame(renderFrame);

      const blob = await exportDone;

      if (abortRef.current) {
        setStatus('idle');
        setExportProgress(0);
        return;
      }

      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      setStatus('done');
      setExportProgress(100);

      const ext = format === 'mp4' ? 'mp4' : 'webm';
      const a = document.createElement('a');
      a.href = url;
      a.download = `videosnap-${Date.now()}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Export error:', err);
      setErrorMsg(err instanceof Error ? err.message : 'Erro desconhecido');
      setStatus('error');
      setExportProgress(0);
    }
  };

  const handleCancel = () => {
    abortRef.current = true;
  };

  const handleClose = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    setIsExporting(false);
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setStatus('idle');
    setExportProgress(0);
    setErrorMsg('');
    setIsPreviewPlaying(false);
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  return (
    <Dialog open={isExporting} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="bg-[#1a1a1a] border-[#2a2a2a] text-gray-200 sm:max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-emerald-500" />
            Exportar Vídeo
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Visualize o resultado antes de exportar.
          </DialogDescription>
        </DialogHeader>

        {status === 'idle' && (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs text-gray-400">Formato</Label>
              <Select value={format} onValueChange={(v) => setFormat(v as 'mp4' | 'webm')}>
                <SelectTrigger className="bg-[#111111] border-[#2a2a2a] text-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="mp4">MP4 (H.264)</SelectItem>
                  <SelectItem value="webm">WebM (VP9)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-400">Proporção</Label>
              <div className="text-sm text-gray-200 bg-[#111111] rounded-lg px-3 py-2 border border-[#2a2a2a]">
                {aspectRatio === '9:16' ? '9:16 (Vertical)' : aspectRatio === '16:9' ? '16:9 (Horizontal)' : '1:1 (Quadrado)'}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-gray-400">Resolução</Label>
              <Select value={resolution} onValueChange={setResolution}>
                <SelectTrigger className="bg-[#111111] border-[#2a2a2a] text-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1a1a1a] border-[#2a2a2a]">
                  <SelectItem value="720p">
                    720p — {getResolutionLabel(baseDims)}
                  </SelectItem>
                  <SelectItem value="1080p">
                    1080p — {getResolutionLabel(baseDims)}
                  </SelectItem>
                  <SelectItem value="4k">
                    4K — {getResolutionLabel(baseDims)}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-[#111111] rounded-lg p-3 border border-[#2a2a2a] space-y-1">
              <p className="text-[11px] text-gray-500">Detalhes</p>
              <p className="text-xs text-gray-400">
                Duração: {Math.round((trimEnd - trimStart) * 10) / 10}s
              </p>
              <p className="text-xs text-gray-400">
                Resolução: {getResolutionLabel(baseDims)}
              </p>
              <p className="text-xs text-gray-400">
                Formato: {format.toUpperCase()} ({format === 'mp4' ? 'H.264' : 'VP9'})
              </p>
              <p className="text-xs text-gray-400">
                Legendas: {textOverlays.length}
              </p>
              <p className="text-xs text-gray-500 border-t border-[#2a2a2a] mt-1 pt-1">
                Tamanho estimado: ~{getEstimatedSize()}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={handlePreviewStart}
                variant="outline"
                className="w-full border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
              >
                <Eye className="w-4 h-4 mr-2" />
                Ver Preview
              </Button>

              <Button
                onClick={handleExport}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar Vídeo
              </Button>
            </div>
          </div>
        )}

        {status === 'preview' && (
          <div className="space-y-4 py-2 flex-1 overflow-hidden flex flex-col min-h-[350px]">
            <div className="flex-1 relative bg-black rounded-lg overflow-hidden">
              <video
                ref={previewVideoRef}
                src={videoUrl!}
                className="w-full h-full object-contain"
                muted={false}
                playsInline
                onPlay={() => {
                  setIsPreviewPlaying(true);
                  animationFrameRef.current = requestAnimationFrame(handlePreviewFrame);
                }}
                onPause={() => {
                  setIsPreviewPlaying(false);
                  if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current);
                  }
                }}
                onEnded={() => {
                  setIsPreviewPlaying(false);
                  if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current);
                  }
                }}
              />
              <canvas
                ref={previewCanvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none object-contain"
              />
            </div>
            
            <div className="flex items-center justify-center gap-3 py-2">
              <Button
                onClick={togglePreviewPlayback}
                variant="outline"
                className="border-[#3a3a3a] text-gray-400 hover:bg-[#252525]"
              >
                {isPreviewPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                {isPreviewPlaying ? 'Pausar' : 'Reproduzir'}
              </Button>
              
              <Button
                onClick={handleExport}
                className="bg-emerald-500 hover:bg-emerald-600 text-white"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </div>
          </div>
        )}

        {status === 'exporting' && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-center py-4">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-300">Exportando...</span>
                <span className="text-sm text-emerald-400 font-mono">
                  {Math.round(exportProgress)}%
                </span>
              </div>
              <Progress value={exportProgress} className="h-2" />
            </div>
            <Button
              variant="outline"
              onClick={handleCancel}
              className="w-full border-[#3a3a3a] text-gray-400 hover:bg-[#252525]"
            >
              <X className="w-4 h-4 mr-2" />
              Cancelar
            </Button>
          </div>
        )}

        {status === 'done' && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-center py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-gray-200">
                Exportação concluída!
              </p>
              <p className="text-xs text-gray-400">
                O download deve ter começado automaticamente.
              </p>
            </div>
            {downloadUrl && (
              <Button
                onClick={() => {
                  const a = document.createElement('a');
                  a.href = downloadUrl;
                  a.download = `videosnap-${Date.now()}.webm`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                }}
                variant="outline"
                className="w-full border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
              >
                <Download className="w-4 h-4 mr-2" />
                Baixar Vídeo
              </Button>
            )}
            <Button
              onClick={handleClose}
              variant="ghost"
              className="w-full text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
            >
              Fechar
            </Button>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="text-center space-y-2 py-2">
              <p className="text-sm text-red-400 font-medium">
                Erro na exportação
              </p>
              <p className="text-xs text-gray-500">{errorMsg}</p>
            </div>
            <Button
              onClick={() => setStatus('idle')}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
            >
              Tentar Novamente
            </Button>
            <Button
              onClick={handleClose}
              variant="ghost"
              className="w-full text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
            >
              Fechar
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
