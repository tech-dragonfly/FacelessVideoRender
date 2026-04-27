'use client';

import { useEffect, useRef } from 'react';
import * as fabric from 'fabric';

export function useCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize Fabric canvas
    const canvas = new fabric.Canvas(canvasRef.current, {
      preserveObjectStacking: true, // Respect z-index
      selection: true,
      renderOnAddRemove: false, // We'll trigger render manually for performance
    });

    fabricRef.current = canvas;

    // Setup zoom
    (window as any).__fabricCanvas = canvas;
    
    canvas.on('mouse:wheel', function (opt) {
      if (opt.e instanceof WheelEvent) {
        const delta = opt.e.deltaY;
        let zoom = canvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 20) zoom = 20;
        if (zoom < 0.01) zoom = 0.01;
        
        canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY } as fabric.Point, zoom);
        opt.e.preventDefault();
        opt.e.stopPropagation();
      }
    });

    // Simple panning
    let isDragging = false;
    let lastPosX = 0;
    let lastPosY = 0;

    canvas.on('mouse:down', function (opt) {
      if (opt.e instanceof MouseEvent && opt.e.altKey === true) {
        isDragging = true;
        canvas.selection = false;
        lastPosX = opt.e.clientX;
        lastPosY = opt.e.clientY;
      }
    });

    canvas.on('mouse:move', function (opt) {
      if (isDragging && opt.e instanceof MouseEvent) {
        const vpt = canvas.viewportTransform;
        if (vpt) {
          vpt[4] += opt.e.clientX - lastPosX;
          vpt[5] += opt.e.clientY - lastPosY;
          canvas.requestRenderAll();
          lastPosX = opt.e.clientX;
          lastPosY = opt.e.clientY;
        }
      }
    });

    canvas.on('mouse:up', function () {
      canvas.setViewportTransform(canvas.viewportTransform!);
      isDragging = false;
      canvas.selection = true;
    });

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, []);

  return { canvasRef, fabricRef };
}
