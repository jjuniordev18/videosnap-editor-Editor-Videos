'use client';

import { useRef, useCallback, useEffect, useState } from 'react';
import { useEditorStore } from '@/store/editor-store';
import { ZoomIn, ZoomOut, Bookmark, X } from 'lucide-react';

export default function Timeline() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);
  const [isDraggingTrimStart, setIsDraggingTrimStart] = useState(false);
  const [isDraggingTrimEnd, setIsDraggingTrimEnd] = useState(false);

  const videoDuration = useEditorStore((s) => s.videoDuration);
  const currentTime = useEditorStore((s) => s.currentTime);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const timelineZoom = useEditorStore((s) => s.timelineZoom);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const textOverlays = useEditorStore((s) => s.textOverlays);
  const markers = useEditorStore((s) => s.markers);
  const splitPoints = useEditorStore((s) => s.splitPoints);

  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);
  const setTrimStart = useEditorStore((s) => s.setTrimStart);
  const setTrimEnd = useEditorStore((s) => s.setTrimEnd);
  const setTimelineZoom = useEditorStore((s) => s.setTimelineZoom);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const removeMarker = useEditorStore((s) => s.removeMarker);
  const removeSplitPoint = useEditorStore((s) => s.removeSplitPoint);
  const setTrimEndToPoint = useEditorStore((s) => s.setTrimEndToPoint);

  const timeToPixel = useCallback(
    (time: number) => {
      if (!videoDuration) return 0;
      return (time / videoDuration) * 100;
    },
    [videoDuration]
  );

  const pixelToTime = useCallback(
    (clientX: number) => {
      const rect = timelineRef.current?.getBoundingClientRect();
      if (!rect || !videoDuration) return 0;
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(1, x / rect.width));
      return pct * videoDuration;
    },
    [videoDuration]
  );

  const handleTimelineMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.dataset.handle === 'trim-start') {
        setIsDraggingTrimStart(true);
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (target.dataset.handle === 'trim-end') {
        setIsDraggingTrimEnd(true);
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (target.dataset.handle === 'playhead') return;
      if (target.dataset.handle === 'marker') return;

      const time = pixelToTime(e.clientX);
      setCurrentTime(time);
      setIsDraggingPlayhead(true);
      
      const videoEl = document.querySelector('video');
      if (videoEl) {
        videoEl.currentTime = time;
      }
      setIsPlaying(true);
    },
    [pixelToTime, setCurrentTime, setIsPlaying]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingPlayhead) {
        const time = pixelToTime(e.clientX);
        setCurrentTime(time);
      }
      if (isDraggingTrimStart) {
        const time = pixelToTime(e.clientX);
        setTrimStart(time);
      }
      if (isDraggingTrimEnd) {
        const time = pixelToTime(e.clientX);
        setTrimEnd(time);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingPlayhead(false);
      setIsDraggingTrimStart(false);
      setIsDraggingTrimEnd(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingPlayhead, isDraggingTrimStart, isDraggingTrimEnd, pixelToTime, setCurrentTime, setTrimStart, setTrimEnd]);

  const getMarkers = useCallback(() => {
    if (!videoDuration) return [];
    const pixelsPerSecond = (timelineZoom * 100) / videoDuration;
    let interval = 1;
    if (pixelsPerSecond < 20) interval = 10;
    else if (pixelsPerSecond < 40) interval = 5;
    else if (pixelsPerSecond < 80) interval = 2;

    const markersArr: number[] = [];
    for (let t = 0; t <= videoDuration; t += interval) {
      markersArr.push(t);
    }
    return markersArr;
  }, [videoDuration, timelineZoom]);

  const formatMarker = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const trimStartPct = timeToPixel(trimStart);
  const trimEndPct = timeToPixel(trimEnd);
  const playheadPct = timeToPixel(currentTime);
  const trimmedDuration = trimEnd - trimStart;

  if (!videoDuration) return null;

  const markersArr = getMarkers();

  return (
    <div className="flex flex-col bg-[var(--card)] border-t border-[var(--border)] select-none overflow-visible">
      <div className="flex items-center justify-between px-4 py-1.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--muted-foreground)] font-medium">LINHA DO TEMPO</span>
          <span className="text-xs text-[var(--muted-foreground)]">
            Duração: {formatMarker(trimmedDuration)}
          </span>
          <span className="text-xs text-[var(--muted-foreground)]">
            Trim: {formatMarker(trimStart)} - {formatMarker(trimEnd)}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTimelineZoom(timelineZoom - 0.5)}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--accent)] transition-colors"
            disabled={timelineZoom <= 0.5}
          >
            <ZoomOut className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          </button>
          <span className="text-xs text-[var(--muted-foreground)] w-10 text-center">
            {Math.round(timelineZoom * 100)}%
          </span>
          <button
            onClick={() => setTimelineZoom(timelineZoom + 0.5)}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--accent)] transition-colors"
            disabled={timelineZoom >= 5}
          >
            <ZoomIn className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          </button>
          <span className="text-xs text-[var(--muted-foreground)] w-10 text-center">
            {Math.round(timelineZoom * 100)}%
          </span>
          <button
            onClick={() => setTimelineZoom(timelineZoom + 0.5)}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-[var(--accent)] transition-colors"
            disabled={timelineZoom >= 5}
          >
            <ZoomIn className="w-3.5 h-3.5 text-[var(--muted-foreground)]" />
          </button>
        </div>
      </div>

      <div className="h-5 px-4 relative">
        <div className="relative w-full h-full overflow-hidden">
          {markersArr.map((t) => {
            const pct = timeToPixel(t);
            return (
              <div
                key={t}
                className="absolute top-0 h-full flex flex-col items-center"
                style={{ left: `${pct}%` }}
              >
                <div className="w-px h-2.5 bg-[var(--border)]" />
                <span className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                  {formatMarker(t)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        ref={timelineRef}
        className="relative h-20 mx-4 mt-4 mb-2 cursor-crosshair rounded-lg overflow-visible"
        onMouseDown={handleTimelineMouseDown}
      >
        <div className="absolute inset-0 bg-[var(--muted)] rounded-lg" />

        <div
          className="absolute top-0 bottom-0 bg-gradient-to-b from-emerald-600/30 to-emerald-800/30 border-y border-emerald-500/40"
          style={{
            left: `${trimStartPct}%`,
            right: `${100 - trimEndPct}%`,
          }}
        />

        <div
          data-handle="trim-start"
          className="absolute top-0 bottom-0 w-3 cursor-col-resize z-20 flex items-center justify-center group"
          style={{ left: `${trimStartPct}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-1.5 h-8 bg-emerald-500 rounded-full group-hover:bg-emerald-400 transition-colors" />
        </div>

        <div
          data-handle="trim-end"
          className="absolute top-0 bottom-0 w-3 cursor-col-resize z-20 flex items-center justify-center group"
          style={{ left: `${trimEndPct}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-1.5 h-8 bg-emerald-500 rounded-full group-hover:bg-emerald-400 transition-colors" />
        </div>

        {markers.map((marker) => {
          const markerPct = timeToPixel(marker.time);
          return (
            <div
              key={marker.id}
              data-handle="marker"
              className="absolute top-0 bottom-0 w-0.5 z-15 pointer-events-auto"
              style={{ left: `${markerPct}%`, transform: 'translateX(-50%)' }}
            >
              <div 
                className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-4 rounded-sm flex items-center justify-center cursor-pointer group"
                style={{ backgroundColor: marker.color }}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentTime(marker.time);
                }}
              >
                <Bookmark className="w-2.5 h-2.5 text-white" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeMarker(marker.id);
                  }}
                  className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-2 h-2 text-white" />
                </button>
              </div>
            </div>
          );
        })}

        {splitPoints.map((point, idx) => {
          const pointPct = timeToPixel(point);
          return (
            <div
              key={`split-${idx}`}
              className="absolute top-0 bottom-0 z-20 flex flex-col items-center"
              style={{ left: `${pointPct}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-0.5 h-full bg-amber-500" />
              <div className="relative -top-1">
                <button
                  className="w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center hover:bg-amber-400 text-[10px] text-black font-bold shadow"
                  title="Clique para opções"
                >
                  ×
                </button>
                <div className="hidden group-hover:block absolute top-5 left-1/2 -translate-x-1/2 bg-[var(--card)] border border-[var(--border)] rounded-lg p-1 z-50 min-w-[120px]">
                  <button
                    onClick={() => setTrimEndToPoint(point)}
                    className="block w-full text-left px-2 py-1.5 text-xs text-[var(--foreground)] hover:bg-[var(--accent)] rounded"
                  >
                    Deletar após
                  </button>
                  <button
                    onClick={() => removeSplitPoint(point)}
                    className="block w-full text-left px-2 py-1.5 text-xs text-red-400 hover:bg-[var(--accent)] rounded"
                  >
                    Remover divisão
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        <div
          data-handle="playhead"
          className="absolute z-30"
          style={{ left: `${playheadPct}%`, transform: 'translateX(-50%)' }}
        >
          <div 
            className="absolute -top-6 left-1/2 -translate-x-1/2 w-5 h-5 bg-red-500 rounded-sm border-2 border-white shadow-lg cursor-pointer hover:bg-red-400"
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingPlayhead(true);
              const videoEl = document.querySelector('video') as HTMLVideoElement;
              if (videoEl) videoEl.play();
              setIsPlaying(true);
            }}
          />
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-[calc(100%+60px)] bg-red-500 cursor-pointer"
            onMouseDown={(e) => {
              e.stopPropagation();
              setIsDraggingPlayhead(true);
              const videoEl = document.querySelector('video') as HTMLVideoElement;
              if (videoEl) videoEl.play();
              setIsPlaying(true);
            }}
          />
        </div>

        {textOverlays.map((overlay) => {
          const startPct = timeToPixel(overlay.startTime);
          const endPct = timeToPixel(overlay.endTime);
          if (endPct < trimStartPct || startPct > trimEndPct) return null;
          const left = Math.max(startPct, trimStartPct);
          const right = Math.min(endPct, trimEndPct);
          return (
            <div
              key={overlay.id}
              className="absolute bottom-1 h-4 rounded-sm bg-amber-500/40 border border-amber-500/60"
              style={{
                left: `${left}%`,
                right: `${100 - right}%`,
              }}
            >
              <span className="text-[8px] text-amber-300 px-1 truncate block leading-4">
                {overlay.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}