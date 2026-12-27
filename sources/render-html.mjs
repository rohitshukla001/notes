// Builds a web page from a guide source, with a Java, Go and Python switcher above
// every group of code blocks.
// node sources/render-html.mjs sources/guide/dsa-patterns.md guide/dsa-patterns.html
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const [mdPath, outHtml] = process.argv.slice(2);
const langs = [['java', 'Java'], ['go', 'Go'], ['python', 'Python']];

const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = slug(tokens.map((t) => t.raw).join(''));
      return `<h${depth} id="${id}">${text}</h${depth}>\n`;
    },
  },
});

const groups = [];
const md = fs.readFileSync(mdPath, 'utf8')
  .replace(/<div style="[^"]*">/g, '<div>') // the page breaks and small text are for the PDF
  .replace(/```java\n([\s\S]*?)\n```\n+```go\n([\s\S]*?)\n```\n+```python\n([\s\S]*?)\n```/g, (all, ...code) => {
    groups.push(code.slice(0, 3));
    return `<!--code:${groups.length - 1}-->`;
  });

const switcher = (code) => `<div class="code">
<div class="langs" role="group" aria-label="Code language">${langs.map(([id, name]) => `<button type="button" data-lang="${id}">${name}</button>`).join('')}</div>
${langs.map(([id], i) => `<pre data-lang="${id}"><code class="hljs language-${id}">${hljs.highlight(code[i], { language: id }).value}</code></pre>`).join('\n')}
</div>`;

const body = marked.parse(md).replace(/<!--code:(\d+)-->/g, (all, i) => switcher(groups[Number(i)]));
const title = (md.match(/^# (.+)$/m) || [, 'Document'])[1];
const pdf = `/guide/${path.basename(outHtml, '.html')}.pdf`;

const css = `
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:1.0625rem/var(--lh-base) var(--font-sans)}
main,nav{max-width:52rem;margin:0 auto;padding:0 var(--space-4)}
nav{display:flex;justify-content:space-between;gap:var(--space-4);padding-top:var(--space-4)}
main{padding-bottom:var(--space-8)}
a{color:var(--accent-strong)}
h1,h2{line-height:var(--lh-tight)}
h1{font-size:1.9rem}
h2{font-size:1.4rem;margin-top:var(--space-7);padding-bottom:var(--space-2);border-bottom:1px solid var(--line-strong)}
code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:0.85em;background:var(--surface-sunken);border-radius:var(--radius-sm);padding:0.1em 0.3em}
pre{margin:0 0 var(--space-4);overflow-x:auto;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius-md);padding:var(--space-3) var(--space-4);line-height:1.45;tab-size:4}
pre code{background:none;padding:0;font-size:0.82rem}
table{display:block;overflow-x:auto;border-collapse:collapse;margin:var(--space-4) 0}
th,td{border:1px solid var(--line-strong);padding:var(--space-2) var(--space-3);text-align:left;vertical-align:top}
th{background:var(--surface-sunken)}
.langs{display:flex;gap:var(--space-1);margin-bottom:var(--space-2)}
.langs button{font:inherit;font-size:var(--text-sm);cursor:pointer;color:var(--ink-muted);background:var(--surface);border:1px solid var(--line-strong);border-radius:var(--radius-full);padding:0.25rem 0.9rem}
.langs button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.langs button:focus-visible{outline:none;box-shadow:var(--ring)}
.code pre{display:none}
${langs.map(([id]) => `html[data-code="${id}"] .code pre[data-lang="${id}"]`).join(',')}{display:block}
.hljs-comment{color:var(--ink-muted);font-style:italic}
.hljs-keyword{color:var(--h-dsa)}
.hljs-string{color:var(--h-workplace)}
.hljs-number,.hljs-literal{color:var(--h-java)}
.hljs-title{color:var(--h-sql)}
.hljs-type,.hljs-built_in{color:var(--h-career)}
`;

// Java shows without JavaScript. The choice applies to every block and is remembered.
const head = `
(function(){var r=document.documentElement;try{var t=localStorage.getItem('notes:theme');if(t==='light'||t==='dark')r.setAttribute('data-theme',t);
var l=localStorage.getItem('notes:code');if(${JSON.stringify(langs.map(([id]) => id))}.indexOf(l)>=0)r.setAttribute('data-code',l);}catch(e){}})();
`;
const script = `
(function(){
var root=document.documentElement,buttons=document.querySelectorAll('.langs button');
function paint(){buttons.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.lang===root.getAttribute('data-code')));});}
buttons.forEach(function(b){b.addEventListener('click',function(){
var top=b.getBoundingClientRect().top;
root.setAttribute('data-code',b.dataset.lang);paint();
window.scrollBy({top:b.getBoundingClientRect().top-top,behavior:'instant'});
try{localStorage.setItem('notes:code',b.dataset.lang);}catch(e){}
});});
paint();
})();
`;

fs.writeFileSync(outHtml, `<!DOCTYPE html>
<html lang="en" data-code="java">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="/assets/css/tokens.css?v=3">
<style>${css}</style>
<script>${head}</script>
</head>
<body>
<nav><a href="/">&larr; All notes</a><a href="${pdf}">PDF (Java code)</a></nav>
<main>
${body}</main>
<script>${script}</script>
</body>
</html>
`);
console.log('wrote', outHtml, 'with', groups.length, 'code switchers');
