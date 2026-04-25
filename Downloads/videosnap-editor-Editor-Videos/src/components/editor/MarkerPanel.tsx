'use client';

import { useEditorStore } from '@/store/editor-store';
import { Bookmark, Trash2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MarkerPanel() {
  const markers = useEditorStore((s) => s.markers);
  const currentTime = useEditorStore((s) => s.currentTime);
  const addMarker = useEditorStore((s) => s.addMarker);
  const removeMarker = useEditorStore((s) => s.removeMarker);
  const updateMarker = useEditorStore((s) => s.updateMarker);
  const clearMarkers = useEditorStore((s) => s.clearMarkers);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
  };

  const colorOptions = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', 
    '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff',
  ];

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-200">Marcadores</span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => addMarker(currentTime, `M${markers.length + 1}`)}
            className="h-7 px-2 text-xs text-gray-400 hover:text-white"
          >
            <Plus className="w-3 h-3 mr-1" />
            Adicionar
          </Button>
          {markers.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMarkers}
              className="h-7 px-2 text-xs text-gray-400 hover:text-red-400"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {markers.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          Nenhum marcador. Pressione <kbd className="px-1.5 py-0.5 bg-[#2a2a2a] rounded text-xs">M</kbd> para adicionar.
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {markers.map((marker) => (
            <div
              key={marker.id}
              className="flex items-center gap-2 p-2 rounded-lg bg-[#1a1a1a] hover:bg-[#2a2a2a] transition-colors group"
            >
              <button
                onClick={() => setCurrentTime(marker.time)}
                className="flex-1 text-left"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: marker.color }}
                  />
                  <span className="text-sm text-gray-200">{marker.label}</span>
                </div>
                <span className="text-xs text-gray-500 ml-4">
                  {formatTime(marker.time)}
                </span>
              </button>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <input
                  type="color"
                  value={marker.color}
                  onChange={(e) => updateMarker(marker.id, { color: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                />
                <button
                  onClick={() => removeMarker(marker.id)}
                  className="p-1 text-gray-500 hover:text-red-400"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}