'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { useEditorStore } from '@/store/editor-store';
import { useVideoStore } from '@/store/video-store';
import type { TextOverlay } from '@/types';
import { buildFilterString } from '@/lib/filter-presets';
import { clamp } from '@/lib/video-utils';
import { Play, Pause, RotateCcw, AlertCircle, Loader2 } from 'lucide-react';

export default function VideoPreview() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);
  const tickRef = useRef<() => void>(() => {});
  const [isDragging, setIsDragging] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 500, height: 700 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const [watermarkSelection, setWatermarkSelection] = useState<{ start: { x: number; y: number } | null; current: { x: number; y: number } | null }>({ start: null, current: null });
  const [isSelectingWatermark, setIsSelectingWatermark] = useState(false);

  const videoUrl = useEditorStore((s) => s.videoUrl);
  const videoFile = useEditorStore((s) => s.videoFile);
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const videoWidth = useEditorStore((s) => s.videoWidth);
  const videoHeight = useEditorStore((s) => s.videoHeight);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentTime = useEditorStore((s) => s.currentTime);
  const volume = useEditorStore((s) => s.volume);
  const playbackSpeed = useEditorStore((s) => s.playbackSpeed);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const aspectRatio = useEditorStore((s) => s.aspectRatio);
  const rotation = useVideoStore((s) => s.rotation);
  const brightness = useEditorStore((s) => s.brightness);
  const contrast = useEditorStore((s) => s.contrast);
  const saturation = useEditorStore((s) => s.saturation);
  const hueRotate = useEditorStore((s) => s.hueRotate);
  const blur = useEditorStore((s) => s.blur);
  const sepia = useEditorStore((s) => s.sepia);
  const grayscale = useEditorStore((s) => s.grayscale);
  const textOverlays = useEditorStore((s) => s.textOverlays);
  const selectedOverlayId = useEditorStore((s) => s.selectedOverlayId);
  
  const background = useVideoStore((s) => s.background);
  const border = useVideoStore((s) => s.border);
  const crop = useVideoStore((s) => s.crop);

  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);
  const updateTextOverlay = useEditorStore((s) => s.updateTextOverlay);
  const setSelectedOverlayId = useEditorStore((s) => s.setSelectedOverlayId);
  const watermarkEnabled = useEditorStore((s) => s.watermarkEnabled);
  const watermarkArea = useEditorStore((s) => s.watermarkArea);
  const setWatermarkArea = useEditorStore((s) => s.setWatermarkArea);

  const filterString = buildFilterString({
    brightness,
    contrast,
    saturation,
    hueRotate,
    blur,
    sepia,
    grayscale,
  });

  // Measure container size with ResizeObserver
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setContainerSize({ width: Math.floor(width), height: Math.floor(height) });
        }
      }
    });

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  const tickFn = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) {
      if (trimEnd > 0 && video.currentTime >= trimEnd) {
        video.currentTime = trimStart;
      }
      setCurrentTime(video.currentTime);
      animFrameRef.current = requestAnimationFrame(tickRef.current);
    }
  }, [trimEnd, trimStart, setCurrentTime]);

  useEffect(() => {
    tickRef.current = tickFn;
  }, [tickFn]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.playbackRate = playbackSpeed;
  }, [volume, playbackSpeed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoReady) return;

    if (isPlaying) {
      if (video.currentTime < trimStart || video.currentTime >= trimEnd) {
        video.currentTime = trimStart;
      }
      video.play().catch(() => {});
      animFrameRef.current = requestAnimationFrame(tickRef.current);
    } else {
      video.pause();
      cancelAnimationFrame(animFrameRef.current);
    }

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [isPlaying, trimStart, trimEnd, tickFn, videoReady]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;
    useEditorStore.getState().setVideoDuration(video.duration);
    if (video.videoWidth && video.videoHeight) {
      useEditorStore.getState().setVideoDimensions(video.videoWidth, video.videoHeight);
    }
    useEditorStore.getState().setVideoLoading(false);
    setVideoReady(true);
    setVideoError(false);
  };

  const handleCanPlay = () => {
    setVideoReady(true);
    setVideoError(false);
  };

  const handleError = () => {
    setVideoReady(false);
    setVideoError(true);
    useEditorStore.getState().setVideoLoading(false);
  };

  // Reset ready state when video changes
  const lastVideoUrlRef = useRef(videoUrl);
  if (lastVideoUrlRef.current !== videoUrl) {
    lastVideoUrlRef.current = videoUrl;
    setVideoReady(false);
    setVideoError(false);
    useEditorStore.getState().setVideoLoading(true);
  }

  const togglePlay = () => setIsPlaying(!isPlaying);

  const restart = () => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = trimStart;
      setCurrentTime(trimStart);
    }
  };

  const getVisibleOverlays = useCallback(
    (time: number): TextOverlay[] => {
      return textOverlays.filter(
        (o) => time >= o.startTime && time <= o.endTime
      );
    },
    [textOverlays]
  );

  const handleTextMouseDown = useCallback(
    (e: React.MouseEvent, overlayId: string) => {
      e.preventDefault();
      e.stopPropagation();
      setSelectedOverlayId(overlayId);
      setIsDragging(overlayId);
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        dragOffset.current = {
          x: e.clientX - (e.target as HTMLElement).getBoundingClientRect().left,
          y: e.clientY - (e.target as HTMLElement).getBoundingClientRect().top,
        };
      }
    },
    [setSelectedOverlayId]
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const x = clamp(
        ((e.clientX - rect.left - dragOffset.current.x) / rect.width) * 100,
        0,
        100
      );
      const y = clamp(
        ((e.clientY - rect.top - dragOffset.current.y) / rect.height) * 100,
        0,
        100
      );
      updateTextOverlay(isDragging, { x, y });
    };

    const handleMouseUp = () => {
      setIsDragging(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, updateTextOverlay]);

  // Calculate aspect ratio box dimensions that fit inside the container
  const getBoxDimensions = () => {
    const padding = 16;
    const availW = containerSize.width - padding * 2;
    const availH = containerSize.height - padding * 2;
    if (availW <= 0 || availH <= 0) return { width: 480, height: 854 };

    let targetRatio: number;
    switch (aspectRatio) {
      case '9:16': targetRatio = 9 / 16; break;
      case '16:9': targetRatio = 16 / 9; break;
      case '1:1': targetRatio = 1; break;
      default: targetRatio = 9 / 16;
    }

    let boxW: number, boxH: number;
    if (availW / availH > targetRatio) {
      // Container is wider than needed — constrain by height
      boxH = availH;
      boxW = boxH * targetRatio;
    } else {
      // Container is taller than needed — constrain by width
      boxW = availW;
      boxH = boxW / targetRatio;
    }

    return { width: Math.floor(boxW), height: Math.floor(boxH) };
  };

  const getBackgroundStyle = (bg: NonNullable<typeof background>): React.CSSProperties => {
    if (!bg) return {};
    switch (bg.type) {
      case 'solid':
        return { backgroundColor: bg.value };
      case 'gradient':
        return { backgroundImage: bg.value };
      case 'blur':
        return { 
          backdropFilter: 'blur(20px)',
          backgroundColor: 'rgba(0,0,0,0.3)' 
        };
      case 'image':
        return { 
          backgroundImage: `url(${bg.value})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        };
      default:
        return {};
    }
  };

  const getBorderStyle = (bd: NonNullable<typeof border>): React.CSSProperties => {
    if (!bd) return {};
    if (bd.type === 'gradient' && bd.gradient) {
      return {
        border: `${bd.width}px solid`,
        borderImageSource: bd.gradient,
        borderImageSlice: 1,
      };
    }
    if (bd.type === 'solid' && bd.color) {
      return {
        border: `${bd.width}px solid ${bd.color}`,
      };
    }
    return {};
  };

  const boxDims = getBoxDimensions();
  const visibleOverlays = getVisibleOverlays(currentTime);

  if (!videoUrl) return null;

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[var(--background)] rounded-lg overflow-hidden">
      {videoFile && (
        <div className="text-xs text-[var(--muted-foreground)] mb-1 px-2 truncate max-w-full">
          {videoFile.name}
        </div>
      )}
      {/* Video container with measured dimensions */}
      <div
        ref={wrapperRef}
        className="flex-1 w-full flex items-center justify-center overflow-hidden min-h-0"
        style={background ? getBackgroundStyle(background) : undefined}
      >
          <div
            ref={containerRef}
            className={`relative flex items-center justify-center overflow-hidden bg-[var(--card)] rounded-md shadow-2xl ${watermarkEnabled ? 'cursor-crosshair' : ''}`}
            style={{
              width: `${boxDims.width}px`,
              height: `${boxDims.height}px`,
              maxWidth: '100%',
              maxHeight: '100%',
              ...(border ? getBorderStyle(border) : {}),
            }}
            onMouseDown={(e) => {
              if (!watermarkEnabled) return;
              const rect = containerRef.current?.getBoundingClientRect();
              if (!rect) return;
              const x = (e.clientX - rect.left);
              const y = (e.clientY - rect.top);
              setWatermarkSelection({ start: { x, y }, current: { x, y } });
              setIsSelectingWatermark(true);
            }}
            onMouseMove={(e) => {
              if (!isSelectingWatermark || !watermarkSelection.start) return;
              const rect = containerRef.current?.getBoundingClientRect();
              if (!rect) return;
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;
              setWatermarkSelection(prev => ({ ...prev, current: { x, y } }));
            }}
            onMouseUp={() => {
              if (!isSelectingWatermark || !watermarkSelection.start || !watermarkSelection.current) return;
              const start = watermarkSelection.start;
              const current = watermarkSelection.current;
              const x = Math.min(start.x, current.x);
              const y = Math.min(start.y, current.y);
              const width = Math.abs(current.x - start.x);
              const height = Math.abs(current.y - start.y);
              if (width > 10 && height > 10) {
                const scaleX = boxDims.width;
                const scaleY = boxDims.height;
                setWatermarkArea({
                  x: (x / boxDims.width) * 100,
                  y: (y / boxDims.height) * 100,
                  width: (width / boxDims.width) * 100,
                  height: (height / boxDims.height) * 100,
                });
              }
              setWatermarkSelection({ start: null, current: null });
              setIsSelectingWatermark(false);
            }}
            onMouseLeave={() => {
              if (isSelectingWatermark && watermarkSelection.start && watermarkSelection.current) {
                const start = watermarkSelection.start;
                const current = watermarkSelection.current;
                const x = Math.min(start.x, current.x);
                const y = Math.min(start.y, current.y);
                const width = Math.abs(current.x - start.x);
                const height = Math.abs(current.y - start.y);
                if (width > 10 && height > 10) {
                  setWatermarkArea({
                    x: (x / boxDims.width) * 100,
                    y: (y / boxDims.height) * 100,
                    width: (width / boxDims.width) * 100,
                    height: (height / boxDims.height) * 100,
                  });
                }
              }
              setWatermarkSelection({ start: null, current: null });
              setIsSelectingWatermark(false);
            }}
          >
            {/* Video element */}
            <video
              ref={videoRef}
              src={videoUrl}
              className="absolute inset-0 w-full h-full object-contain"
              style={{
                filter: filterString || undefined,
                opacity: videoReady ? 1 : 0,
                transition: 'opacity 0.3s ease',
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
                clipPath: crop.top || crop.bottom || crop.left || crop.right
                  ? `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)`
                  : undefined,
              }}
              onLoadedMetadata={handleLoadedMetadata}
              onCanPlay={handleCanPlay}
              onError={handleError}
              playsInline
              preload="auto"
            />

          {/* Loading overlay */}
          {!videoReady && !videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0a] z-10">
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-3" />
              <p className="text-gray-400 text-sm">Carregando video...</p>
            </div>
          )}

          {/* Error overlay */}
          {videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a0a] z-10">
              <AlertCircle className="w-10 h-10 text-red-500 mb-3" />
              <p className="text-gray-300 text-sm font-medium">Erro ao carregar o video</p>
              <p className="text-gray-500 text-xs mt-1">
                Tente um formato diferente (MP4, WebM)
              </p>
            </div>
          )}

          {/* Text overlays */}
          {videoReady && visibleOverlays.map((overlay) => {
            let animStyle: React.CSSProperties = {};
            if (overlay.animation === 'fadeIn') {
              const progress = (currentTime - overlay.startTime) / 0.5;
              animStyle.opacity = Math.min(progress, 1);
            } else if (overlay.animation === 'fadeOut') {
              const remaining = overlay.endTime - currentTime;
              animStyle.opacity = Math.min(remaining / 0.5, 1);
            } else if (overlay.animation === 'fadeBoth') {
              const duration = overlay.endTime - overlay.startTime;
              const fadeTime = Math.min(0.5, duration / 3);
              const elapsed = currentTime - overlay.startTime;
              const remaining = overlay.endTime - currentTime;
              if (elapsed < fadeTime) {
                animStyle.opacity = elapsed / fadeTime;
              } else if (remaining < fadeTime) {
                animStyle.opacity = remaining / fadeTime;
              } else {
                animStyle.opacity = 1;
              }
            }

            return (
              <div
                key={overlay.id}
                className={`absolute cursor-move select-none z-20 ${
                  overlay.id === selectedOverlayId
                    ? 'ring-2 ring-emerald-500 ring-offset-1 ring-offset-transparent'
                    : ''
                }`}
                style={{
                  left: `${overlay.x}%`,
                  top: `${overlay.y}%`,
                  transform: 'translate(-50%, -50%)',
                  fontSize: `${overlay.fontSize}px`,
                  color: overlay.color,
                  backgroundColor: overlay.bgOpacity > 0 
                    ? `rgba(${parseInt(overlay.bgColor.slice(1, 3), 16)}, ${parseInt(overlay.bgColor.slice(3, 5), 16)}, ${parseInt(overlay.bgColor.slice(5, 7), 16)}, ${overlay.bgOpacity})`
                    : 'transparent',
                  fontWeight: overlay.fontWeight,
                  padding: `${overlay.padding || 12}px`,
                  borderRadius: `${overlay.borderRadius || 8}px`,
                  width: overlay.boxWidth ? `${overlay.boxWidth}%` : undefined,
                  minHeight: overlay.boxHeight ? `${overlay.boxHeight}px` : undefined,
                  textAlign: overlay.textAlign || 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: overlay.textAlign === 'left' ? 'flex-start' : overlay.textAlign === 'right' ? 'flex-end' : 'center',
                  ...animStyle,
                }}
                onMouseDown={(e) => handleTextMouseDown(e, overlay.id)}
              >
                {overlay.text}
              </div>
            );
          })}

          {/* Play overlay controls */}
          {videoReady && (
            <div
              className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-200 z-30"
              onClick={togglePlay}
            >
              <div className="w-16 h-16 rounded-full bg-black/60 flex items-center justify-center backdrop-blur-sm">
                {isPlaying ? (
                  <Pause className="w-8 h-8 text-white" />
                ) : (
                  <Play className="w-8 h-8 text-white ml-1" />
                )}
              </div>
            </div>
          )}

          {/* Watermark selection rectangle */}
          {watermarkSelection.start && watermarkSelection.current && (
            <div
              className="absolute border-2 border-dashed border-red-400 bg-red-400/20 z-20 pointer-events-none"
              style={{
                left: Math.min(watermarkSelection.start.x, watermarkSelection.current.x),
                top: Math.min(watermarkSelection.start.y, watermarkSelection.current.y),
                width: Math.abs(watermarkSelection.current.x - watermarkSelection.start.x),
                height: Math.abs(watermarkSelection.current.y - watermarkSelection.start.y),
              }}
            />
          )}

          {/* Watermark area preview (blur effect) */}
          {watermarkArea && (
            <div
              className="absolute bg-black/50 backdrop-blur-md z-10 pointer-events-none"
              style={{
                left: `${watermarkArea.x}%`,
                top: `${watermarkArea.y}%`,
                width: `${watermarkArea.width}%`,
                height: `${watermarkArea.height}%`,
              }}
            />
          )}
        </div>
      </div>

      {/* Bottom info bar */}
      <div className="flex items-center gap-3 px-4 py-2 w-full bg-[#1a1a1a] border-t border-[#2a2a2a] flex-shrink-0">
        <button
          onClick={togglePlay}
          disabled={!videoReady}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#2a2a2a] transition-colors disabled:opacity-40"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 text-gray-300" />
          ) : (
            <Play className="w-4 h-4 text-gray-300" />
          )}
        </button>
        <button
          onClick={restart}
          disabled={!videoReady}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#2a2a2a] transition-colors disabled:opacity-40"
        >
          <RotateCcw className="w-4 h-4 text-gray-300" />
        </button>
        <span className="text-xs text-gray-400 font-mono">
          {formatPreviewTime(currentTime)} / {formatPreviewTime(videoDuration)}
        </span>
        {videoWidth > 0 && (
          <span className="text-xs text-gray-500">
            {videoWidth}x{videoHeight}
          </span>
        )}
      </div>
    </div>
  );
}

function formatPreviewTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
