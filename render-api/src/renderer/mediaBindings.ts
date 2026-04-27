import { MediaBinding, RenderRequest } from '../schema.js';

const PLACEHOLDER_PATTERN = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

export function resolveBindingValue(binding: MediaBinding): string {
  if (typeof binding === 'string') return binding;
  if (typeof binding === 'number' || typeof binding === 'boolean') return String(binding);
  return binding.url;
}

export function applyMediaBindings(input: string, bindings: RenderRequest['media'], options: { allowMissing?: boolean } = {}): string {
  return input.replace(PLACEHOLDER_PATTERN, (match, key: string) => {
    const value = bindings[key];
    if (value === undefined) {
      if (options.allowMissing) return match;
      throw new Error(`Missing media binding for placeholder: ${key}`);
    }
    return resolveBindingValue(value);
  });
}

export function bindTemplateMedia(request: RenderRequest): RenderRequest {
  const elements = request.template.elements.map((element) => ({
    ...element,
    name: applyMediaBindings(element.name, request.media, { allowMissing: true }),
    color: element.color ? applyMediaBindings(element.color, request.media, { allowMissing: true }) : element.color
  }));

  return {
    ...request,
    template: {
      ...request.template,
      name: applyMediaBindings(request.template.name, request.media, { allowMissing: true }),
      elements
    }
  };
}
