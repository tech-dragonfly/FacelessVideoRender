import React from 'react';
import { useTemplateStore, Track as TrackType } from '@/store/templateStore';
import Clip from './Clip';

interface TrackProps {
  track: TrackType;
  msPerPx: number;
}

export default function Track({ track, msPerPx }: TrackProps) {
  const elements = useTemplateStore((state) => state.elements);
  const updateElement = useTemplateStore((state) => state.updateElement);
  
  // Filter elements that belong to this track
  const trackElements = elements.filter(el => 
    el.trackId === track.id || 
    // Fallback: put video/images in video track, audio in audio track, etc.
    (!el.trackId && (
      (track.type === 'video' && (el.type === 'video' || el.type === 'image' || el.type === 'shape')) ||
      (track.type === 'text' && el.type === 'text') ||
      (track.type === 'audio' && el.type === 'audio')
    ))
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const elementId = e.dataTransfer.getData('text/plain');
    
    // Calculate new startAt based on drop position
    const trackRect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - trackRect.left;
    const newStartAt = Math.max(0, Math.round(offsetX * msPerPx));
    
    // Snapping logic (snap to 0 or 1000ms boundaries for simplicity right now)
    const snappedStart = Math.round(newStartAt / 500) * 500;
    
    if (elementId) {
      updateElement(elementId, { 
        trackId: track.id,
        startAt: snappedStart
      });
    }
  };

  return (
    <div className="flex h-12 border-b border-gray-800 bg-gray-900 group">
      {/* Track Header */}
      <div className="w-48 flex-shrink-0 bg-gray-800 border-r border-gray-700 flex items-center px-4">
        <span className="text-sm text-gray-300 truncate font-medium">{track.name}</span>
      </div>
      
      {/* Track Content */}
      <div 
        className="flex-1 relative bg-gray-950 overflow-hidden"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Grid lines (1 sec intervals) */}
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{ 
            backgroundImage: `linear-gradient(to right, #374151 1px, transparent 1px)`, 
            backgroundSize: `${1000 / msPerPx}px 100%` 
          }} 
        />
        
        {trackElements.map(el => (
          <Clip key={el.id} element={el} msPerPx={msPerPx} />
        ))}
      </div>
    </div>
  );
}
