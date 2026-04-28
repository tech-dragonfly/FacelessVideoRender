import test from 'node:test';
import assert from 'node:assert/strict';
import { applyMediaBindings, bindTemplateMedia } from '../src/renderer/mediaBindings.js';
import { renderTemplateDocument } from '../src/renderer/renderDocument.js';
import { sampleTemplate } from './helpers.js';

test('applyMediaBindings replaces mustache placeholders', () => {
  assert.equal(applyMediaBindings('Hello {{name}}', { name: 'World' }), 'Hello World');
});

test('applyMediaBindings throws on missing required placeholder', () => {
  assert.throws(() => applyMediaBindings('Hello {{name}}', {}), /Missing media binding/);
});

test('bindTemplateMedia replaces template element labels', () => {
  const request = {
    template: sampleTemplate({ name: '{{title}}' }),
    media: { title: 'Bound Template', headline: 'Bound Headline' },
    output: { format: 'mp4' as const, quality: 'draft' as const }
  };

  const bound = bindTemplateMedia(request);
  assert.equal(bound.template.name, 'Bound Template');
  assert.equal(bound.template.elements[0].name, 'Bound Headline');
});

test('renderTemplateDocument includes template dimensions and visible elements', () => {
  const html = renderTemplateDocument(sampleTemplate(), 0);
  assert.match(html, /width: 320px/);
  assert.match(html, /height: 180px/);
  assert.match(html, /data-id="title"/);
});

test('renderTemplateDocument rejects CSS url values', () => {
  assert.throws(
    () => renderTemplateDocument(sampleTemplate({ backgroundColor: 'url(http://169.254.169.254/latest/meta-data/)' }), 0),
    /safe CSS color/
  );
});
