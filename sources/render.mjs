import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import puppeteer from 'puppeteer-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const [mdPath, outPdf] = process.argv.slice(2);
const css = path.join(here, '..', 'guide', 'pdf-style.css');

const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = slug(tokens.map((t) => t.raw).join(''));
      return `<h${depth} id="${id}">${text}</h${depth}>\n`;
    },
    code({ text, lang }) {
      const l = lang && hljs.getLanguage(lang) ? lang : null;
      const body = l ? hljs.highlight(text, { language: l }).value : text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<pre><code class="hljs${l ? ' language-' + l : ''}">${body}</code></pre>\n`;
    },
  },
});

// A PDF cannot switch languages. So a Java, Go, Python group prints the Java block, with a link to
// itself that marks its position. The Go and Python code go into a file beside the PDF, and our
// viewer shows them over the block (assets/js/code-switch.js).
const groups = [];
const md = fs.readFileSync(mdPath, 'utf8').replace(
  /```java\n([\s\S]*?)\n```\n+```go\n([\s\S]*?)\n```\n+```python\n([\s\S]*?)\n```/g,
  (all, java, go, python) => {
    const i = groups.push({ go, python }) - 1;
    return `<div class="code-switch" id="codeswitch-${i}"><a href="#codeswitch-${i}"></a>\n\n\`\`\`java\n${java}\n\`\`\`\n\n</div>`;
  },
);
// The space above each block is where the viewer puts the buttons.
const switchStyle = groups.length ? `<style>
.code-switch{position:relative;padding-top:20pt;margin:var(--space-4) 0;break-inside:avoid}
.code-switch pre{margin:0}
.code-switch>a{position:absolute;left:0;right:0;top:20pt;bottom:0}
</style>` : '';
const title = (md.match(/^# (.+)$/m) || [, 'Document'])[1];
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<link rel="stylesheet" href="${pathToFileURL(css).href}">${switchStyle}</head><body>${marked.parse(md)}</body></html>`;
// next to the source, so that images with relative paths are found
const htmlPath = path.resolve(path.dirname(mdPath), '.' + path.basename(mdPath, '.md') + '.tmp.html');
fs.writeFileSync(htmlPath, html);

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
await page.evaluate(async () => {
  await document.fonts.ready;
  const skip = new Set(['CODE', 'PRE', 'A', 'STYLE', 'SCRIPT']);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    let p = n.parentElement, bad = false;
    while (p) { if (skip.has(p.tagName)) { bad = true; break; } p = p.parentElement; }
    if (!bad) n.nodeValue = n.nodeValue.replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011');
  }
});
await page.pdf({
  path: outPdf,
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: false,
  margin: { top: '11mm', right: '10mm', bottom: '12mm', left: '10mm' },
});
if (groups.length) {
  await page.emulateMediaType('print');
  // CSS pixels to PDF points
  const size = await page.evaluate(() => {
    const code = getComputedStyle(document.querySelector('.code-switch code'));
    const box = getComputedStyle(document.querySelector('.code-switch pre'));
    return {
      font: parseFloat(code.fontSize) * 0.75,
      line: parseFloat(box.lineHeight) / parseFloat(box.fontSize),
      pad: parseFloat(box.paddingTop) * 0.75,
    };
  });
  const highlight = (text, language) => hljs.highlight(text, { language }).value;
  const blocks = groups.map((g) => ({ go: highlight(g.go, 'go'), python: highlight(g.python, 'python') }));
  fs.writeFileSync(outPdf.replace(/\.pdf$/i, '.code.json'), JSON.stringify({ ...size, blocks }));
}
await browser.close();
fs.rmSync(htmlPath);
console.log('wrote', outPdf);
