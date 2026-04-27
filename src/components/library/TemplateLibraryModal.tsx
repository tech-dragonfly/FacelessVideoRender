import React, { useRef, useState } from 'react';
import { useTemplateStore } from '../../store/templateStore';
import { exportTemplateToJson, importTemplateFromJson } from '../../utils/templateIO';

interface TemplateLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  getCanvas?: () => any; // optional fabric.Canvas instance passed from Canvas component
}

export function TemplateLibraryModal({ isOpen, onClose, getCanvas }: TemplateLibraryModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const id = useTemplateStore(s => s.id);
  const name = useTemplateStore(s => s.name);
  const width = useTemplateStore(s => s.width);
  const height = useTemplateStore(s => s.height);
  const fps = useTemplateStore(s => s.fps);
  const backgroundColor = useTemplateStore(s => s.backgroundColor);
  const elements = useTemplateStore(s => s.elements);
  const tracks = useTemplateStore(s => s.tracks);
  const state = {
    id,
    name,
    width,
    height,
    fps,
    backgroundColor,
    elements,
    tracks
  };
  const loadTemplateState = useTemplateStore(s => s.loadTemplateState);

  if (!isOpen) return null;

  const jsonPreview = JSON.stringify(state, null, 2);

  const handleExport = () => {
    const canvas = getCanvas ? getCanvas() : undefined;
    exportTemplateToJson(state as any, canvas);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setError(null);
      const importedData = await importTemplateFromJson(file);
      loadTemplateState(importedData);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid template file');
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonPreview)
      .then(() => alert('JSON copied to clipboard!'))
      .catch(() => alert('Failed to copy.'));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border border-gray-700">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white">Template Library & I/O</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl font-bold"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 flex flex-col md:flex-row gap-6">
          
          {/* Left Column: Actions */}
          <div className="w-full md:w-1/3 flex flex-col gap-4">
            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
              <h3 className="text-white font-semibold mb-2">Export Template</h3>
              <p className="text-sm text-gray-400 mb-4">
                Download the current template as a JSON file, including a base64 thumbnail of the canvas.
              </p>
              <button 
                onClick={handleExport}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2 px-4 rounded transition-colors"
              >
                Download JSON
              </button>
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
              <h3 className="text-white font-semibold mb-2">Import Template</h3>
              <p className="text-sm text-gray-400 mb-4">
                Load a previously exported template JSON. Unsaved progress will be lost.
              </p>
              <input 
                type="file" 
                accept=".json"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImport}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-gray-600 hover:bg-gray-500 text-white font-medium py-2 px-4 rounded transition-colors"
              >
                Upload JSON
              </button>
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
          </div>

          {/* Right Column: Preview */}
          <div className="w-full md:w-2/3 flex flex-col gap-2">
            <div className="flex justify-between items-end">
              <h3 className="text-white font-semibold">JSON Preview</h3>
              <button 
                onClick={handleCopy}
                className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 py-1 px-3 rounded transition-colors"
              >
                Copy to Clipboard
              </button>
            </div>
            <textarea 
              readOnly 
              value={jsonPreview}
              className="w-full flex-1 min-h-[300px] bg-gray-900 text-green-400 font-mono text-sm p-4 rounded border border-gray-700 outline-none resize-none"
            />
          </div>

        </div>
      </div>
    </div>
  );
}
