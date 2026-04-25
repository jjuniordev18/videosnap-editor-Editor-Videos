'use client';

import { useEffect, useCallback } from 'react';
import { useEditorStore } from '@/store/editor-store';

export function useKeyboardShortcuts() {
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);
  const currentTime = useEditorStore((s) => s.currentTime);
  const videoDuration = useEditorStore((s) => s.videoDuration);
  const trimStart = useEditorStore((s) => s.trimStart);
  const trimEnd = useEditorStore((s) => s.trimEnd);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const setIsExporting = useEditorStore((s) => s.setIsExporting);
  const addMarker = useEditorStore((s) => s.addMarker);
  const setInPoint = useEditorStore((s) => s.setInPoint);
  const setOutPoint = useEditorStore((s) => s.setOutPoint);
  const splitAtPlayhead = useEditorStore((s) => s.splitAtPlayhead);
  const togglePlayPause = useEditorStore((s) => s.togglePlayPause);
  const seekForward = useEditorStore((s) => s.seekForward);
  const seekBackward = useEditorStore((s) => s.seekBackward);
  const goToStart = useEditorStore((s) => s.goToStart);
  const goToEnd = useEditorStore((s) => s.goToEnd);
  const setPlaybackSpeed = useEditorStore((s) => s.setPlaybackSpeed);
  const playbackSpeed = useEditorStore((s) => s.playbackSpeed);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const isInputFocused = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
    
    if (isInputFocused) return;

    switch (e.key) {
      case ' ':
      case 'k':
        e.preventDefault();
        togglePlayPause();
        break;
        
      case 'j':
        e.preventDefault();
        seekBackward(e.shiftKey ? 10 : 5);
        break;
        
      case 'l':
        e.preventDefault();
        seekForward(e.shiftKey ? 10 : 5);
        break;
        
      case 'ArrowLeft':
        e.preventDefault();
        if (e.shiftKey) {
          seekBackward(10);
        } else {
          seekBackward(1);
        }
        break;
        
      case 'ArrowRight':
        e.preventDefault();
        if (e.shiftKey) {
          seekForward(10);
        } else {
          seekForward(1);
        }
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setCurrentTime(trimStart);
        break;
        
      case 'ArrowDown':
        e.preventDefault();
        setCurrentTime(trimEnd);
        break;
        
      case 'Home':
        e.preventDefault();
        goToStart();
        break;
        
      case 'End':
        e.preventDefault();
        goToEnd();
        break;
        
      case 'z':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (e.shiftKey) {
            redo();
          } else {
            undo();
          }
        }
        break;
        
      case 'y':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          redo();
        }
        break;
        
      case 's':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          setIsExporting(true);
        }
        break;
        
      case 'm':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          addMarker(currentTime, `M${getMarkerNumber()}`);
        }
        break;
        
      case 'i':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setInPoint();
        }
        break;
        
      case 'o':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setOutPoint();
        }
        break;
        
      case 'b':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          splitAtPlayhead();
        }
        break;
        
      case 'Escape':
        setIsPlaying(false);
        setIsExporting(false);
        break;
        
      case '1':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setPlaybackSpeed(0.5);
        }
        break;
        
      case '2':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setPlaybackSpeed(1);
        }
        break;
        
      case '3':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setPlaybackSpeed(1.5);
        }
        break;
        
      case '4':
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setPlaybackSpeed(2);
        }
        break;
    }
  }, [
    isPlaying, setIsPlaying, currentTime, videoDuration, 
    trimStart, trimEnd, undo, redo, canUndo, canRedo, 
    setIsExporting, addMarker, setInPoint, setOutPoint, 
    splitAtPlayhead, togglePlayPause, seekForward, seekBackward,
    goToStart, goToEnd, setCurrentTime, setPlaybackSpeed
  ]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

function getMarkerNumber(): number {
  return Math.floor(Math.random() * 100) + 1;
}