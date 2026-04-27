import { create } from 'zustand';

export interface Track {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'text';
}

export interface Element {
  id: string;
  type: 'image' | 'text' | 'audio' | 'video' | 'shape';
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string; // for placeholders
  
  // Timeline properties
  trackId?: string;
  startAt?: number; // in ms
  duration?: number; // in ms
  animations?: {
    id: string;
    type: 'fade' | 'slide';
    duration: number;
    mode: 'in' | 'out';
  }[];
}

export interface TemplateSettings {
  name: string;
  width: number;
  height: number;
  fps: number;
  backgroundColor: string;
}

export interface TemplateState extends TemplateSettings {
  id: string;
  elements: Element[];
  tracks: Track[];

  
  // Actions
  setTemplateSettings: (settings: Partial<TemplateSettings>) => void;
  addElement: (element: Element) => void;
  updateElement: (id: string, updates: Partial<Element>) => void;
  removeElement: (id: string) => void;
  bringElementForward: (id: string) => void;
  sendElementBackward: (id: string) => void;
  bringElementToFront: (id: string) => void;
  sendElementToBack: (id: string) => void;
  loadTemplateState: (newState: Partial<TemplateState>) => void;
}

export const useTemplateStore = create<TemplateState>((set) => ({
  id: 'new-template',
  name: 'Untitled Template',
  width: 1920,
  height: 1080,
  fps: 30,
  backgroundColor: '#000000',
  elements: [],
  tracks: [
    { id: 'track-video-1', name: 'Video 1', type: 'video' },
    { id: 'track-text-1', name: 'Text 1', type: 'text' },
    { id: 'track-audio-1', name: 'Audio 1', type: 'audio' }
  ],

  setTemplateSettings: (settings) => set((state) => ({ ...state, ...settings })),
  
  addElement: (element) => set((state) => ({
    elements: [...state.elements, element]
  })),
  
  updateElement: (id, updates) => set((state) => ({
    elements: state.elements.map(el => el.id === id ? { ...el, ...updates } : el)
  })),
  
  removeElement: (id) => set((state) => ({
    elements: state.elements.filter(el => el.id !== id)
  })),

  bringElementForward: (id) => set((state) => {
    const index = state.elements.findIndex(el => el.id === id);
    if (index === -1 || index === state.elements.length - 1) return state;
    const newElements = [...state.elements];
    [newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]];
    return { elements: newElements };
  }),

  sendElementBackward: (id) => set((state) => {
    const index = state.elements.findIndex(el => el.id === id);
    if (index <= 0) return state;
    const newElements = [...state.elements];
    [newElements[index], newElements[index - 1]] = [newElements[index - 1], newElements[index]];
    return { elements: newElements };
  }),

  bringElementToFront: (id) => set((state) => {
    const index = state.elements.findIndex(el => el.id === id);
    if (index === -1 || index === state.elements.length - 1) return state;
    const element = state.elements[index];
    const newElements = state.elements.filter((_, i) => i !== index);
    newElements.push(element);
    return { elements: newElements };
  }),

  sendElementToBack: (id) => set((state) => {
    const index = state.elements.findIndex(el => el.id === id);
    if (index <= 0) return state;
    const element = state.elements[index];
    const newElements = state.elements.filter((_, i) => i !== index);
    newElements.unshift(element);
    return { elements: newElements };
  }),

  loadTemplateState: (newState) => set((state) => ({ ...state, ...newState })),
}));
