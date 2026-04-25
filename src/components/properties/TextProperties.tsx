import React from 'react';
import { Element, useTemplateStore } from '@/store/templateStore';

export default function TextProperties({ element }: { element: Element }) {
  const updateElement = useTemplateStore((state) => state.updateElement);

  return (
    <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-neutral-700">
      <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-1">Text Properties</h3>
      
      <div className="flex flex-col gap-1">
        <label className="text-xs text-neutral-400">Content</label>
        <textarea 
          className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none resize-none h-20"
          value={element.name} // Usually mapped to content for now
          onChange={(e) => updateElement(element.id, { name: e.target.value })}
        />
      </div>

      {element.color && (
         <div className="flex flex-col gap-1">
           <label className="text-xs text-neutral-400">Color</label>
           <div className="flex gap-2 items-center">
             <input 
               type="color"
               className="bg-transparent border-none w-8 h-8 rounded cursor-pointer"
               value={element.color}
               onChange={(e) => updateElement(element.id, { color: e.target.value })}
             />
             <input 
               className="bg-neutral-900 border border-neutral-700 rounded px-2 py-1 text-sm flex-1 focus:border-blue-500 outline-none"
               value={element.color}
               onChange={(e) => updateElement(element.id, { color: e.target.value })}
             />
           </div>
         </div>
      )}
    </div>
  );
}
