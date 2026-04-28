import { Template } from '../schema.js';
import { assertSafeCssColor } from './cssSafety.js';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function renderTemplateDocument(template: Template, timeMs = 0): string {
  const backgroundColor = assertSafeCssColor(template.backgroundColor, 'template.backgroundColor');
  const visibleElements = template.elements.filter((element) => {
    const start = element.startAt ?? 0;
    const end = start + (element.duration ?? 1000);
    return timeMs >= start && timeMs <= end;
  });

  const elementsMarkup = visibleElements.map((element) => {
    const fill = assertSafeCssColor(element.color || '#3b82f6', `element.${element.id}.color`);
    const label = escapeHtml(element.name);
    const opacity = element.type === 'audio' ? 0.2 : 0.85;
    return `
      <div class="element" data-id="${escapeHtml(element.id)}" style="
        left: ${element.x}px;
        top: ${element.y}px;
        width: ${element.width}px;
        height: ${element.height}px;
        background: ${fill};
        opacity: ${opacity};
      ">
        <span>${label}</span>
      </div>`;
  }).join('\n');

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    html, body {
      margin: 0;
      width: ${template.width}px;
      height: ${template.height}px;
      overflow: hidden;
      background: ${backgroundColor};
      font-family: Arial, sans-serif;
    }
    #frame {
      position: relative;
      width: ${template.width}px;
      height: ${template.height}px;
      background: ${backgroundColor};
    }
    .element {
      position: absolute;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-sizing: border-box;
      font-size: 24px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div id="frame">${elementsMarkup}</div>
</body>
</html>`;
}
