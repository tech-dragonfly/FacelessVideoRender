'use client';

import React, { useRef } from 'react';
import { useTemplateStore } from '@/store/templateStore';
import { useEditorStore } from '@/store/editorStore';
import Track from './Track';

export default function Timeline() {
  const tracks = useTemplateStore((state) => state.tracks);
  const playhead = useEditorStore((state) => state.playhead);
  const setPlayhead = useEditorStore((state) => state.setPlayhead);
  const setSelectedElements = useEditorStore((state) => state.setSelectedElements);
  
  // Base zoom factor: 10ms per pixel
  const msPerPx = 10;
  
  const handleTimelineClick = () => {
    setSelectedElements([]); // Deselect all on background click
  };

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const newTime = Math.max(0, Math.round(offsetX * msPerPx));
    setPlayhead(newTime);
  };

  return (
    <div 
      className="flex flex-col h-full bg-gray-900 overflow-y-auto overflow-x-hidden border-t border-gray-700 select-none"
      onClick={handleTimelineClick}
    >
      {/* Timeline Toolbar / Ruler */}
      <div className="flex h-8 bg-gray-800 border-b border-gray-700 sticky top-0 z-20">
        <div className="w-48 flex-shrink-0 border-r border-gray-700 flex items-center px-4">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Tracks</span>
        </div>
        
        {/* Time Ruler */}
        <div 
          className="flex-1 relative cursor-text bg-gray-800 overflow-hidden"
          onClick={handleRulerClick}
        >
          {/* Tick marks every second */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-30" 
            style={{ 
              backgroundImage: `linear-gradient(to right, #9CA3AF 1px, transparent 1px)`, 
              backgroundSize: `${1000 / msPerPx}px 100%` 
            }} 
          />
          
          {/* Playhead Indicator */}
          <div 
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-30 pointer-events-none"
            style={{ left: `${playhead / msPerPx}px` }}
          >
            {/* Playhead Handle */}
            <div className="absolute -top-1 -left-1.5 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-transparent border-t-red-500" />
          </div>
        </div>
      </div>
      
      {/* Tracks Container */}
      <div className="flex flex-col relative">
        {/* Playhead line going through all tracks */}
        <div 
          className="absolute top-0 bottom-0 w-[1px] bg-red-500/50 z-20 pointer-events-none"
          style={{ left: `calc(12rem + ${playhead / msPerPx}px)` }} // 12rem = 48 tailwind units = 192px (w-48)
        />
        
        {tracks.map(track => (
          <Track key={track.id} track={track} msPerPx={msPerPx} />
        ))}
      </div>
    </div>
  );
}
