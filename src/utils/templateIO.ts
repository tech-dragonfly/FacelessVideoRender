import { TemplateState } from '../store/templateStore';
import { TemplateStateSchema } from './templateSchema';
import * as fabric from 'fabric';

export const exportTemplateToJson = (state: TemplateState, canvas?: fabric.Canvas): void => {
  // Exclude actions from state before serializing
  const { setTemplateSettings, addElement, updateElement, removeElement, bringElementForward, sendElementBackward, bringElementToFront, sendElementToBack, loadTemplateState, ...stateData } = state;

  const exportPayload: any = {
    ...stateData,
    version: "1.0.0",
  };

  if (canvas) {
    exportPayload.thumbnail = canvas.toDataURL({ format: 'jpeg', quality: 0.8, multiplier: 0.3 });
  }

  const jsonString = JSON.stringify(exportPayload, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${state.name || 'template'}.json`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const importTemplateFromJson = (file: File): Promise<any> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const jsonString = event.target?.result as string;
        const parsed = JSON.parse(jsonString);
        
        // Validate with Zod schema
        const validated = TemplateStateSchema.parse(parsed);
        resolve(validated);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    
    reader.readAsText(file);
  });
};
