'use client';

import { useRef, useCallback, useEffect } from 'react';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import PropertiesPanel from './PropertiesPanel';
import CanvasWorkspace from '../canvas/CanvasWorkspace';
import Timeline from '../timeline/Timeline';
import { useEditorStore } from '@/store/editorStore';

export default function EditorLayout() {
  const timelineHeight = useEditorStore(state => state.timelineHeight);
  const setTimelineHeight = useEditorStore(state => state.setTimelineHeight);
  
  const isDragging = useRef(false);
  
  const handleMouseDown = useCallback(() => {
    isDragging.current = true;
    document.body.style.cursor = 'row-resize';
  }, []);
  
  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    document.body.style.cursor = '';
  }, []);
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;
    const newHeight = window.innerHeight - e.clientY;
    setTimelineHeight(newHeight);
  }, [setTimelineHeight]);
  
  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div className="flex flex-col h-full w-full bg-gray-950 text-white overflow-hidden">
      <TopBar />
      
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar />
        
        <div className="flex flex-col flex-1 min-w-0 relative">
          <div className="flex flex-1 relative overflow-hidden">
            <CanvasWorkspace />
            <PropertiesPanel />
          </div>
          
          {/* Resize Handle */}
          <div 
            className="h-1 bg-gray-800 hover:bg-blue-500 cursor-row-resize z-30 flex items-center justify-center group"
            onMouseDown={handleMouseDown}
          >
            <div className="w-8 h-1 bg-gray-600 group-hover:bg-blue-400 rounded-full" />
          </div>
          
          {/* Timeline Container */}
          <div 
            className="w-full bg-gray-900 border-t border-gray-800 flex-shrink-0"
            style={{ height: `${timelineHeight}px` }}
          >
            <Timeline />
          </div>
        </div>
      </div>
    </div>
  );
}
