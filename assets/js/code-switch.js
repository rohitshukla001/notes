// Puts a Java, Go and Python switcher on the code blocks of a PDF that has them. The build
// marks each block with a link to "codeswitch-N" and writes the Go and Python code to a
// .code.json file beside the PDF (see sources/render.mjs). Java is the PDF's own text.
const LANGS = [['java', 'Java'], ['go', 'Go'], ['python', 'Python']];
const KEY = 'notes:code';

export function codeSwitch({ eventBus, viewer, path }) {
  let chosen = 'java';
  let request = null;
  let code = null;
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.some(([id]) => id === saved)) chosen = saved;
  } catch {}

  // The file is fetched once, and only for a PDF that has a marked block.
  const load = () => {
    request ??= fetch(path.replace(/\.pdf$/i, '.code.json'), { cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
    return request;
  };

  function paint(box) {
    box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === chosen)));
    const pre = box.querySelector('pre');
    pre.hidden = chosen === 'java';
    if (!pre.hidden) pre.firstChild.innerHTML = code.blocks[box.dataset.switch][chosen];
  }

  function choose(lang) {
    chosen = lang;
    try { localStorage.setItem(KEY, lang); } catch {}
    viewer.viewer.querySelectorAll('.code-switch').forEach(paint);
  }

  // Positions are percentages of the page, so they stay right at every zoom level.
  function build(index, [x0, y0, x1, y1], [left, bottom, right, top]) {
    const box = document.createElement('div');
    box.className = 'code-switch';
    box.dataset.switch = index;
    box.style.left = `${((x0 - left) / (right - left)) * 100}%`;
    box.style.top = `${((top - y1) / (top - bottom)) * 100}%`;
    box.style.width = `${((x1 - x0) / (right - left)) * 100}%`;
    box.style.height = `${((y1 - y0) / (top - bottom)) * 100}%`;

    const bar = document.createElement('div');
    bar.className = 'code-switch-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Code language');
    for (const [id, name] of LANGS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lang = id;
      button.textContent = name;
      button.addEventListener('click', () => choose(id));
      bar.append(button);
    }

    const pre = document.createElement('pre');
    pre.tabIndex = 0;
    pre.style.fontSize = `calc(var(--scale-factor) * ${code.font}px)`;
    pre.style.lineHeight = code.line;
    pre.style.padding = `calc(var(--scale-factor) * ${code.pad}px)`;
    pre.append(document.createElement('code'));

    box.append(bar, pre);
    paint(box);
    return box;
  }

  // PDF.js clears a page when it draws it again, so this runs after every draw.
  async function decorate({ pageNumber }) {
    const page = viewer.getPageView(pageNumber - 1);
    if (!page?.pdfPage) return;
    const marks = (await page.pdfPage.getAnnotations())
      .filter((a) => typeof a.dest === 'string' && a.dest.startsWith('codeswitch-'));
    if (!marks.length) return;
    code = await load();
    if (!code) return;
    for (const mark of marks) {
      const index = Number(mark.dest.slice('codeswitch-'.length));
      if (!code.blocks[index] || page.div.querySelector(`[data-switch="${index}"]`)) continue;
      page.div.append(build(index, mark.rect, page.pdfPage.view));
    }
  }

  eventBus.on('pagerendered', decorate);
  eventBus.on('annotationlayerrendered', decorate);
}
