'use client';

import { useCallback, useState } from 'react';
import { useEditorStore } from '@/store/editor-store';
import { ACCEPTED_VIDEO_TYPES, ACCEPTED_EXTENSIONS } from '@/lib/video-utils';
import { Upload, Film, Loader2 } from 'lucide-react';

export default function MediaUploader() {
  const setVideoFile = useEditorStore((s) => s.setVideoFile);
  const videoLoading = useEditorStore((s) => s.videoLoading);
  const [isDragOver, setIsDragOver] = useState(false);
  const theme = useEditorStore((s) => s.theme) || 'dark';

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED_VIDEO_TYPES.includes(file.type)) {
        const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
        if (!ACCEPTED_EXTENSIONS.includes(ext)) {
          alert('Formato de video nao suportado. Use MP4, WebM ou MOV.');
          return;
        }
      }
      setVideoFile(file);
    },
    [setVideoFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const containerBg = theme === 'dark' ? 'bg-[#1a1a1a]' : 'bg-gray-100';
  const containerBorder = theme === 'dark' ? 'border-[#3a3a3a]' : 'border-gray-300';
  const containerHover = theme === 'dark' ? 'hover:bg-[#222222]' : 'hover:bg-gray-200';
  const iconBg = theme === 'dark' ? 'bg-[#252525]' : 'bg-gray-200';
  const iconBgHover = theme === 'dark' ? 'group-hover:bg-emerald-500/10' : 'group-hover:bg-emerald-100';
  const iconColor = theme === 'dark' ? 'text-gray-500' : 'text-gray-500';
  const iconColorHover = theme === 'dark' ? 'group-hover:text-emerald-500' : 'group-hover:text-emerald-600';
  const textPrimary = theme === 'dark' ? 'text-gray-300' : 'text-gray-700';
  const textSecondary = theme === 'dark' ? 'text-gray-500' : 'text-gray-500';

  return (
    <div className="flex items-center justify-center w-full h-full min-h-[400px]">
      <label
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative flex flex-col items-center justify-center w-full max-w-xl h-72 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 group ${
          isDragOver
            ? 'border-emerald-500 bg-emerald-500/5'
            : `${containerBorder} ${containerBg} ${containerHover} hover:border-emerald-500/50`
        }`}
      >
        <input
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(',')}
          onChange={handleInputChange}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-4 p-6">
          {videoLoading ? (
            <>
              <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
              <p className="text-gray-400 text-sm">Carregando video...</p>
            </>
          ) : (
            <>
              <div className={`w-20 h-20 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                isDragOver ? 'bg-emerald-500/10' : `${iconBg} ${iconBgHover}`
              }`}>
                <Upload className={`w-10 h-10 transition-colors duration-300 ${
                  isDragOver ? 'text-emerald-500' : `${iconColor} ${iconColorHover}`
                }`} />
              </div>
              <div className="text-center">
                <p className={`font-medium text-base transition-colors duration-300 ${
                  isDragOver ? 'text-emerald-400' : textPrimary
                }`}>
                  {isDragOver
                    ? 'Solte o video aqui!'
                    : 'Arraste um video aqui ou clique para selecionar'}
                </p>
                <p className={`text-sm mt-1 ${textSecondary}`}>
                  MP4, WebM, MOV — Ate 500MB
                </p>
              </div>
            </>
          )}
        </div>
      </label>
    </div>
  );
}
