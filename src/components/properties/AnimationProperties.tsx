import React from 'react';
import { Element, useTemplateStore } from '@/store/templateStore';

export default function AnimationProperties({ element }: { element: Element }) {
  const updateElement = useTemplateStore((state) => state.updateElement);

  const animations = element.animations || [];

  const addAnimation = () => {
    const newAnim = {
      id: Math.random().toString(36).substring(7),
      type: 'fade' as const,
      duration: 500,
      mode: 'in' as const
    };
    updateElement(element.id, { animations: [...animations, newAnim] });
  };

  const removeAnimation = (id: string) => {
    updateElement(element.id, { animations: animations.filter(a => a.id !== id) });
  };

  const updateAnimation = (id: string, updates: any) => {
    updateElement(element.id, {
      animations: animations.map(a => a.id === id ? { ...a, ...updates } : a)
    });
  };

  return (
    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-neutral-700">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Animations</h3>
        <button 
          onClick={addAnimation}
          className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded"
        >
          + Add
        </button>
      </div>

      {animations.length === 0 && (
        <p className="text-xs text-neutral-500 italic">No animations added</p>
      )}

      {animations.map(anim => (
        <div key={anim.id} className="bg-neutral-900 border border-neutral-700 p-2 rounded flex flex-col gap-2">
          <div className="flex justify-between">
            <select 
              className="bg-neutral-800 text-xs border border-neutral-600 rounded px-1 outline-none"
              value={anim.type}
              onChange={e => updateAnimation(anim.id, { type: e.target.value })}
            >
              <option value="fade">Fade</option>
              <option value="slide">Slide</option>
            </select>
            
            <select 
              className="bg-neutral-800 text-xs border border-neutral-600 rounded px-1 outline-none"
              value={anim.mode}
              onChange={e => updateAnimation(anim.id, { mode: e.target.value })}
            >
              <option value="in">In</option>
              <option value="out">Out</option>
            </select>

            <button 
              onClick={() => removeAnimation(anim.id)}
              className="text-red-400 hover:text-red-300 text-xs"
            >
              ✕
            </button>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-xs text-neutral-400 w-12">Duration</label>
            <input 
              type="number"
              className="bg-neutral-800 border border-neutral-600 rounded px-2 py-1 text-xs focus:border-blue-500 outline-none flex-1"
              value={anim.duration}
              step={100}
              onChange={(e) => updateAnimation(anim.id, { duration: Number(e.target.value) })}
            />
            <span className="text-xs text-neutral-500">ms</span>
          </div>
        </div>
      ))}
    </div>
  );
}
