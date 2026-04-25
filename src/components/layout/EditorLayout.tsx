'use client';

import TopBar from './TopBar';
import Sidebar from './Sidebar';
import PropertiesPanel from './PropertiesPanel';
import CanvasWorkspace from '../canvas/CanvasWorkspace';

export default function EditorLayout() {
  return (
    <div className="flex flex-col h-full w-full">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <CanvasWorkspace />
        <PropertiesPanel />
      </div>
    </div>
  );
}
