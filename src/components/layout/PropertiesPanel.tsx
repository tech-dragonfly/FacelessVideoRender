'use client';
import { useTemplateStore } from '@/store/templateStore';
import { useEditorStore } from '@/store/editorStore';
import TextProperties from '../properties/TextProperties';
import MediaProperties from '../properties/MediaProperties';
import AnimationProperties from '../properties/AnimationProperties';

export default function PropertiesPanel() {
  const { selectedElementIds } = useEditorStore();
  
  const name = useTemplateStore((state) => state.name);
  const width = useTemplateStore((state) => state.width);
  const height = useTemplateStore((state) => state.height);
  const fps = useTemplateStore((state) => state.fps);
  const backgroundColor = useTemplateStore((state) => state.backgroundColor);
  const templateSettings = { name, width, height, fps, backgroundColor };

  const setTemplateSettings = useTemplateStore((state) => state.setTemplateSettings);
  const elements = useTemplateStore((state) => state.elements);
  const updateElement = useTemplateStore((state) => state.updateElement);
  
  const bringElementForward = useTemplateStore((state) => state.bringElementForward);
  const sendElementBackward = useTemplateStore((state) => state.sendElementBackward);
  const bringElementToFront = useTemplateStore((state) => state.bringElementToFront);
  const sendElementToBack = useTemplateStore((state) => state.sendElementToBack);

  const selectedElement = selectedElementIds.length === 1 
    ? elements.find(el => el.id === selectedElementIds[0]) 
    : null;

  return (
    <div className="w-[320px] bg-neutral-800 border-l border-neutral-700 flex flex-col p-4 flex-shrink-0 overflow-y-auto">
      {selectedElement ? (
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-2">Element Properties</h2>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-400">Name</label>
            <input 
              className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
              value={selectedElement.name}
              onChange={(e) => updateElement(selectedElement.id, { name: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-2 mt-2 pt-4 border-t border-neutral-700">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Timing</h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-neutral-400">Start (ms)</label>
                <input 
                  type="number"
                  className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                  value={selectedElement.startAt ?? 0}
                  step={100}
                  onChange={(e) => updateElement(selectedElement.id, { startAt: Number(e.target.value) })}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-neutral-400">Duration (ms)</label>
                <input 
                  type="number"
                  className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                  value={selectedElement.duration ?? 3000}
                  step={100}
                  onChange={(e) => updateElement(selectedElement.id, { duration: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>
          
          <div className="flex flex-col gap-2 mt-2 pt-4 border-t border-neutral-700">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Layout</h3>
            <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">X</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={Math.round(selectedElement.x)}
                onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">Y</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={Math.round(selectedElement.y)}
                onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">Width</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={Math.round(selectedElement.width)}
                onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">Height</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={Math.round(selectedElement.height)}
                onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
              />
            </div>
          </div>

            </div>
          </div>

          {selectedElement.type === 'text' && <TextProperties element={selectedElement} />}
          {(selectedElement.type === 'video' || selectedElement.type === 'image' || selectedElement.type === 'audio') && (
            <MediaProperties element={selectedElement} />
          )}

          <AnimationProperties element={selectedElement} />

          <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-neutral-700">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Z-Order</h3>
            <div className="grid grid-cols-2 gap-2">
              <button 
                className="bg-neutral-700 hover:bg-neutral-600 px-2 py-1 rounded text-xs"
                onClick={() => bringElementForward(selectedElement.id)}
              >
                Forward
              </button>
              <button 
                className="bg-neutral-700 hover:bg-neutral-600 px-2 py-1 rounded text-xs"
                onClick={() => sendElementBackward(selectedElement.id)}
              >
                Backward
              </button>
              <button 
                className="bg-neutral-700 hover:bg-neutral-600 px-2 py-1 rounded text-xs"
                onClick={() => bringElementToFront(selectedElement.id)}
              >
                To Front
              </button>
              <button 
                className="bg-neutral-700 hover:bg-neutral-600 px-2 py-1 rounded text-xs"
                onClick={() => sendElementToBack(selectedElement.id)}
              >
                To Back
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <h2 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-2">Template Settings</h2>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-400">Template Name</label>
            <input 
              className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
              value={templateSettings.name}
              onChange={(e) => setTemplateSettings({ name: e.target.value })}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">Width</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={templateSettings.width}
                onChange={(e) => setTemplateSettings({ width: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-400">Height</label>
              <input 
                type="number"
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
                value={templateSettings.height}
                onChange={(e) => setTemplateSettings({ height: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-400">FPS</label>
            <input 
              type="number"
              className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
              value={templateSettings.fps}
              onChange={(e) => setTemplateSettings({ fps: Number(e.target.value) })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs text-neutral-400">Background Color</label>
            <div className="flex gap-2 items-center">
              <input 
                type="color"
                className="bg-transparent border-none w-8 h-8 rounded cursor-pointer"
                value={templateSettings.backgroundColor}
                onChange={(e) => setTemplateSettings({ backgroundColor: e.target.value })}
              />
              <input 
                className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm flex-1 focus:border-blue-500 outline-none uppercase"
                value={templateSettings.backgroundColor}
                onChange={(e) => setTemplateSettings({ backgroundColor: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
