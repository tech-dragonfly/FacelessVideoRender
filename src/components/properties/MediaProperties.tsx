import React from 'react';
import { Element, useTemplateStore } from '@/store/templateStore';

export default function MediaProperties({ element }: { element: Element }) {
  const updateElement = useTemplateStore((state) => state.updateElement);

  return (
    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-neutral-700">
      <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Media Properties</h3>
      
      <div className="flex flex-col gap-1">
        <label className="text-xs text-neutral-400">Source URL</label>
        <input 
          className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none"
          placeholder="https://..."
          // value={element.src} // To be added to Element type later
          onChange={(e) => {}}
        />
      </div>

      {(element.type === 'video' || element.type === 'audio') && (
        <div className="flex flex-col gap-1 mt-2">
          <label className="text-xs text-neutral-400 flex justify-between">
            <span>Volume</span>
            <span>100%</span>
          </label>
          <input 
            type="range"
            min="0"
            max="100"
            className="w-full"
            // value={element.volume}
            onChange={(e) => {}}
          />
        </div>
      )}
    </div>
  );
}
