import React, { useRef, useState, useEffect } from 'react';
import { useTemplateStore, Element } from '@/store/templateStore';
import { useEditorStore } from '@/store/editorStore';

interface ClipProps {
  element: Element;
  msPerPx: number;
}

export default function Clip({ element, msPerPx }: ClipProps) {
  const updateElement = useTemplateStore((state) => state.updateElement);
  const setSelectedElements = useEditorStore((state) => state.setSelectedElements);
  const isSelected = useEditorStore((state) => state.selectedElementIds.includes(element.id));
  
  const startAt = element.startAt || 0;
  const duration = element.duration || 3000;
  
  const left = startAt / msPerPx;
  const width = Math.max(duration / msPerPx, 10); // min width 10px
  
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('text/plain', element.id);
    e.dataTransfer.effectAllowed = 'move';
    setSelectedElements([element.id]);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedElements([element.id]);
  };

  return (
    <div 
      className={`absolute top-1 bottom-1 rounded border overflow-hidden flex items-center px-2 shadow-sm
        ${isSelected ? 'bg-blue-600 border-blue-300 ring-2 ring-blue-400 z-10' : 'bg-blue-800 border-blue-600 z-0'}
      `}
      style={{ 
        left: `${left}px`, 
        width: `${width}px`,
        cursor: 'grab'
      }}
      draggable
      onDragStart={handleDragStart}
      onClick={handleClick}
    >
      <span className="text-xs text-white truncate pointer-events-none select-none">
        {element.name}
      </span>
      
      {/* Edge handles for resize (visual only for now, logic later) */}
      <div className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20" />
      <div className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/20" />
    </div>
  );
}
