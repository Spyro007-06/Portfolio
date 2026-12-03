// Writes the rendered page into dist/index.html, so content, links and headings exist without JavaScript.
import { readFile, rm, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const MARKER = '<div id="root"></div>';
const { render } = await import(new URL('../dist-ssr/entry-server.js', import.meta.url).href);
const html = render();
assert.ok(html.includes('interfaces that') && html.includes('id="contact"'), 'prerender produced an incomplete page');

const file = new URL('../dist/index.html', import.meta.url);
const template = await readFile(file, 'utf8');
assert.ok(template.includes(MARKER), 'dist/index.html has no empty root to fill');
await writeFile(file, template.replace(MARKER, `<div id="root">${html}</div>`));
await rm(new URL('../dist-ssr', import.meta.url), { recursive: true, force: true });
console.log(`prerendered ${(html.length / 1024).toFixed(1)} KiB of HTML into dist/index.html`);
