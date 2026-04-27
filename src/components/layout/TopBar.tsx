'use client';

import { useState } from 'react';
import { TemplateLibraryModal } from '../library/TemplateLibraryModal';

export default function TopBar() {
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);

  return (
    <>
      <div className="h-[60px] bg-neutral-800 border-b border-neutral-700 flex items-center px-4 flex-shrink-0">
        <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Faceless Editor
        </div>
        <div className="ml-auto flex gap-2">
          <button 
            onClick={() => setIsLibraryOpen(true)}
            className="px-4 py-1.5 bg-neutral-700 hover:bg-neutral-600 rounded-md text-sm transition-colors"
          >
            Library & I/O
          </button>
          <button className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-md text-sm transition-colors">
            Render Video
          </button>
        </div>
      </div>

      <TemplateLibraryModal 
        isOpen={isLibraryOpen} 
        onClose={() => setIsLibraryOpen(false)} 
        getCanvas={() => (window as any).__fabricCanvas}
      />
    </>
  );
}
