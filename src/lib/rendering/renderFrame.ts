import * as fabric from 'fabric';
import { TemplateState } from '@/store/templateStore';

export async function renderFrame(canvas: fabric.Canvas, template: TemplateState, time: number = 0) {
  // Clear existing non-artboard elements
  canvas.clear();

  // Draw Grid/Background pattern (optional - just setting background color for now)
  canvas.backgroundColor = '#1a1a1a'; // App dark background

  // 1. Draw the Main Artboard (represents the video canvas)
  const artboard = new fabric.Rect({
    left: 0,
    top: 0,
    width: template.width,
    height: template.height,
    fill: template.backgroundColor,
    selectable: false,
    evented: false,
    hoverCursor: 'default',
    id: 'artboard'
  } as any);

  canvas.add(artboard);

  // 2. Draw Elements based on TemplateState
  for (const el of template.elements) {
    const rect = new fabric.Rect({
      width: el.width,
      height: el.height,
      fill: el.color || '#3b82f6', // default blue
      opacity: 0.8,
      rx: 8,
      ry: 8,
    });

    const text = new fabric.Text(el.name, {
      fontSize: 24,
      fill: '#ffffff',
      fontFamily: 'Arial',
      originX: 'center',
      originY: 'center',
      left: el.width / 2,
      top: el.height / 2,
    });

    const group = new fabric.Group([rect, text], {
      left: el.x,
      top: el.y,
      id: el.id, // Custom property
      cornerColor: '#3b82f6',
      borderColor: '#3b82f6',
      transparentCorners: false,
      cornerSize: 10,
    } as any);

    canvas.add(group);
  }

  canvas.requestRenderAll();
}
