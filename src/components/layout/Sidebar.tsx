import { useTemplateStore } from '@/store/templateStore';

export default function Sidebar() {
  const addElement = useTemplateStore((state) => state.addElement);

  const handleAddRect = () => {
    addElement({
      id: Math.random().toString(36).substr(2, 9),
      type: 'shape',
      name: 'New Shape',
      x: 100,
      y: 100,
      width: 200,
      height: 200,
      color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')
    });
  };

  return (
    <div className="w-[80px] bg-neutral-800 border-r border-neutral-700 flex flex-col items-center py-4 gap-4 flex-shrink-0">
      <button 
        onClick={handleAddRect}
        className="w-12 h-12 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center transition-all hover:scale-105"
        title="Add Rectangle"
      >
        <div className="w-6 h-6 border-2 border-white rounded-sm" />
      </button>
      <button 
        onClick={handleAddRect}
        className="w-12 h-12 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center transition-all hover:scale-105"
        title="Add Text"
      >
        <span className="font-bold text-lg">T</span>
      </button>
    </div>
  );
}
