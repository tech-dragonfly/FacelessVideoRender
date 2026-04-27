import { create } from 'zustand';

export interface EditorState {
  selectedElementIds: string[];
  zoom: number;
  playhead: number; // in milliseconds or frames
  timelineHeight: number;
  
  setSelectedElements: (ids: string[]) => void;
  setZoom: (zoom: number) => void;
  setPlayhead: (time: number) => void;
  setTimelineHeight: (height: number) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  selectedElementIds: [],
  zoom: 1,
  playhead: 0,
  timelineHeight: 300,
  
  setSelectedElements: (ids) => set({ selectedElementIds: ids }),
  setZoom: (zoom) => set({ zoom }),
  setPlayhead: (time) => set({ playhead: time }),
  setTimelineHeight: (height) => set({ timelineHeight: Math.max(100, Math.min(height, 800)) }),
}));
