'use client';

import { useEffect } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useTemplateStore } from '@/store/templateStore';
import { useEditorStore } from '@/store/editorStore';
import { renderFrame } from '@/lib/rendering/renderFrame';

export default function CanvasWorkspace() {
  const { canvasRef, fabricRef } = useCanvas();
  const template = useTemplateStore();
  const updateElement = useTemplateStore((state) => state.updateElement);
  const setSelectedElements = useEditorStore((state) => state.setSelectedElements);

  // Initial render & sync from store to canvas
  useEffect(() => {
    if (!fabricRef.current) return;
    
    // We only re-render the whole frame when elements array changes in length or major properties.
    // For a real app, you'd optimize this to only update modified objects.
    renderFrame(fabricRef.current, template);
    
  }, [template.elements.length, template.width, template.height, template.backgroundColor, fabricRef]);

  // Sync selection & modification from canvas to store
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const handleSelection = () => {
      const activeObjects = canvas.getActiveObjects();
      const ids = activeObjects.map((obj: any) => obj.id).filter(Boolean);
      setSelectedElements(ids);
    };

    const handleModification = (e: any) => {
      const obj = e.target;
      if (!obj || !obj.id || obj.id === 'artboard') return;

      // Sync position and size back to store on drop/resize end
      updateElement(obj.id, {
        x: obj.left,
        y: obj.top,
        width: obj.width * obj.scaleX,
        height: obj.height * obj.scaleY,
      });
      
      // Reset scale after updating width/height to avoid double scaling
      obj.set({
        width: obj.width * obj.scaleX,
        height: obj.height * obj.scaleY,
        scaleX: 1,
        scaleY: 1
      });
      canvas.requestRenderAll();
    };

    canvas.on('selection:created', handleSelection);
    canvas.on('selection:updated', handleSelection);
    canvas.on('selection:cleared', handleSelection);
    canvas.on('object:modified', handleModification);

    return () => {
      canvas.off('selection:created', handleSelection);
      canvas.off('selection:updated', handleSelection);
      canvas.off('selection:cleared', handleSelection);
      canvas.off('object:modified', handleModification);
    };
  }, [fabricRef, setSelectedElements, updateElement]);

  // Center artboard initially
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    
    // Simple centering logic
    const wrapperWidth = canvasRef.current?.parentElement?.clientWidth || 800;
    const wrapperHeight = canvasRef.current?.parentElement?.clientHeight || 600;
    
    const zoomX = (wrapperWidth * 0.8) / template.width;
    const zoomY = (wrapperHeight * 0.8) / template.height;
    const initialZoom = Math.min(zoomX, zoomY, 1);
    
    canvas.setZoom(initialZoom);
    
    const vpt = canvas.viewportTransform;
    if (vpt) {
      vpt[4] = (wrapperWidth - template.width * initialZoom) / 2;
      vpt[5] = (wrapperHeight - template.height * initialZoom) / 2;
      canvas.setViewportTransform(vpt);
    }
  }, [fabricRef, template.width, template.height]);

  return (
    <div className="flex-1 bg-neutral-900 overflow-hidden relative" id="canvas-container">
      <canvas ref={canvasRef} className="w-full h-full" />
      
      {/* Small UI helper */}
      <div className="absolute bottom-4 left-4 text-xs text-neutral-500 pointer-events-none">
        Alt + Drag to pan • Scroll to zoom
      </div>
    </div>
  );
}
