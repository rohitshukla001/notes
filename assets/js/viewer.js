// Document viewer built on PDF.js (assets/vendor/pdfjs).
// pdf_viewer.mjs reads the core library from globalThis.pdfjsLib, so the core
// module has to be loaded and assigned before the viewer module is imported.
import * as pdfjsLib from '/assets/vendor/pdfjs/build/pdf.min.mjs';

globalThis.pdfjsLib = pdfjsLib;
const { EventBus, PDFLinkService, PDFFindController, PDFViewer, LinkTarget, FindState } =
  await import('/assets/vendor/pdfjs/web/pdf_viewer.mjs');

// The switcher is an extra, so a PDF must still open when its script cannot load.
const { codeSwitch } = await import('/assets/js/code-switch.js?v=1').catch((err) => {
  console.error(err);
  return { codeSwitch: () => {} };
});

const VENDOR = '/assets/vendor/pdfjs/';
pdfjsLib.GlobalWorkerOptions.workerSrc = VENDOR + 'build/pdf.worker.min.mjs';

const PRINT_DPI = 300;
const $ = (id) => document.getElementById(id);

const el = {
  viewer: $('viewer'), scroll: $('doc-scroll'), pdf: $('pdf'),
  name: $('doc-name'), meta: $('doc-meta'),
  first: $('first'), prev: $('prev'), next: $('next'), last: $('last'),
  page: $('page'), pageCount: $('page-count'),
  zoomOut: $('zoom-out'), zoomIn: $('zoom-in'), zoom: $('zoom'), zoomCurrent: $('zoom-current'),
  findToggle: $('find-toggle'), findbar: $('findbar'), findForm: $('find-form'),
  findInput: $('find-input'), findCount: $('find-count'),
  findPrev: $('find-prev'), findNext: $('find-next'), findClose: $('find-close'),
  infoOpen: $('info-open'), info: $('info'), infoClose: $('info-close'),
  infoList: $('info-list'), download: $('download'), print: $('print'), fullscreen: $('fullscreen'),
  progress: $('progress'), progressBar: $('progress-bar'),
  state: $('state'), stateSpinner: $('state-spinner'), stateTitle: $('state-title'),
  stateText: $('state-text'), stateActions: $('state-actions'), stateRaw: $('state-raw'),
  toast: $('toast'), printPages: $('print-pages'),
};

let pdfDoc = null;
let printing = false;
let toastTimer = null;

// ---------- File from the URL ----------

// The viewer normally runs at the PDF's own address (see sw.js), so the file is
// the current path. viewer.html?file=/guide/x.pdf still works.
// Only PDFs served from this site may be opened. Anything else is refused, so
// the page cannot be used to load or advertise a document from another origin.
function readRequest() {
  const params = new URLSearchParams(location.search);
  const raw = /\.pdf$/i.test(location.pathname) ? location.pathname : params.get('file');
  if (!raw) return { empty: true };
  let url;
  try { url = new URL(raw, location.origin); } catch { return { invalid: true }; }
  if (url.origin !== location.origin || !/\.pdf$/i.test(url.pathname)) return { invalid: true };
  const fileName = decodeURIComponent(url.pathname.split('/').pop());
  return { path: url.pathname, rawPath: url.pathname + '?raw', fileName };
}

// The document's title lives in the library markup, next to its link.
async function libraryTitle(path) {
  try {
    const res = await fetch('/', { credentials: 'same-origin' });
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const link = doc.querySelector(`a[data-row][href="${CSS.escape(path)}"]`);
    const title = link && link.querySelector('.row-title');
    return title ? title.textContent.trim() : null;
  } catch {
    return null;
  }
}

// ---------- States ----------

function showState({ title, text = '', spinner = false, actions = false, rawHref = null }) {
  el.state.hidden = false;
  el.stateTitle.textContent = title;
  el.stateText.textContent = text;
  el.stateSpinner.hidden = !spinner;
  el.stateActions.hidden = !actions;
  el.stateRaw.hidden = !rawHref;
  if (rawHref) el.stateRaw.href = rawHref;
}

function setProgress(fraction) {
  el.progress.hidden = false;
  if (fraction == null) {
    el.progress.classList.add('is-indeterminate');
    el.progressBar.style.width = '';
  } else {
    el.progress.classList.remove('is-indeterminate');
    el.progressBar.style.width = Math.round(fraction * 100) + '%';
  }
}

function toast(message, ms = 2400) {
  clearTimeout(toastTimer);
  el.toast.textContent = message;
  el.toast.hidden = false;
  if (ms) toastTimer = setTimeout(() => { el.toast.hidden = true; }, ms);
}

function enableControls() {
  [el.first, el.prev, el.next, el.last, el.page, el.zoomOut, el.zoomIn, el.zoom,
    el.findToggle, el.infoOpen, el.print, el.fullscreen].forEach((c) => { c.disabled = false; });
  el.download.removeAttribute('aria-disabled');
}

// ---------- Viewer ----------

const eventBus = new EventBus();
const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK, externalLinkRel: 'noopener noreferrer' });
const findController = new PDFFindController({ eventBus, linkService });
const viewer = new PDFViewer({
  container: el.scroll,
  viewer: el.pdf,
  eventBus,
  linkService,
  findController,
  removePageBorders: true,
});
linkService.setViewer(viewer);

function updatePageControls() {
  const n = viewer.currentPageNumber;
  const total = viewer.pagesCount;
  if (document.activeElement !== el.page) el.page.value = String(n);
  el.first.disabled = el.prev.disabled = n <= 1;
  el.next.disabled = el.last.disabled = n >= total;
}

function updateZoomControls() {
  const preset = String(viewer.currentScaleValue);
  const pct = Math.round(viewer.currentScale * 100) + '%';
  el.zoomCurrent.textContent = pct;
  const match = Array.prototype.find.call(el.zoom.options, (o) => o.value !== 'custom' && o.value === preset);
  // Named modes show the live percentage, so the reader always sees the zoom level.
  el.zoom.value = match && !isNaN(Number(match.value)) ? match.value : 'custom';
  el.zoom.title = isNaN(Number(preset)) ? `Zoom: ${pct} (${optionLabel(preset)})` : `Zoom: ${pct}`;
}

function optionLabel(value) {
  const o = Array.prototype.find.call(el.zoom.options, (x) => x.value === value);
  return o ? o.textContent : value;
}

// Documents open at 95%. On a screen narrower than the page at that zoom, fit
// the width instead, so the reader never has to scroll sideways to read a line.
function setDefaultZoom() {
  viewer.currentScaleValue = '0.95';
  const page = el.pdf.querySelector('.page');
  if (page && page.offsetWidth > el.scroll.clientWidth) viewer.currentScaleValue = 'page-width';
}

eventBus.on('pagesinit', () => {
  setDefaultZoom();
  if (location.hash.length > 1) linkService.setHash(location.hash.slice(1));
  updatePageControls();
  updateZoomControls();
});
eventBus.on('pagechanging', updatePageControls);
eventBus.on('scalechanging', updateZoomControls);

// ---------- Navigation ----------

function goTo(n) {
  if (!pdfDoc) return;
  viewer.currentPageNumber = Math.min(Math.max(1, n), viewer.pagesCount);
}
el.first.addEventListener('click', () => goTo(1));
el.prev.addEventListener('click', () => viewer.previousPage());
el.next.addEventListener('click', () => viewer.nextPage());
el.last.addEventListener('click', () => goTo(viewer.pagesCount));

el.page.addEventListener('focus', () => el.page.select());
el.page.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const n = parseInt(el.page.value, 10);
    if (Number.isFinite(n)) goTo(n);
    el.page.value = String(viewer.currentPageNumber);
    el.scroll.focus({ preventScroll: true });
  } else if (e.key === 'Escape') {
    el.page.value = String(viewer.currentPageNumber);
    el.scroll.focus({ preventScroll: true });
  }
});
el.page.addEventListener('blur', () => { el.page.value = String(viewer.currentPageNumber); });

// ---------- Zoom ----------

el.zoomIn.addEventListener('click', () => viewer.increaseScale());
el.zoomOut.addEventListener('click', () => viewer.decreaseScale());
el.zoom.addEventListener('change', () => {
  if (el.zoom.value !== 'custom') viewer.currentScaleValue = el.zoom.value;
  el.scroll.focus({ preventScroll: true });
});

// Ctrl or Cmd with the wheel zooms around the pointer. Trackpad pinch arrives
// as a wheel event with ctrlKey set, so it is handled here as well.
el.scroll.addEventListener('wheel', (e) => {
  if (!pdfDoc || !(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  const scaleFactor = Math.exp(-e.deltaY / (e.deltaMode === 1 ? 10 : 200));
  viewer.updateScale({ scaleFactor, origin: [e.clientX, e.clientY], drawingDelay: 300 });
}, { passive: false });

// ---------- Search ----------

let lastQuery = '';

function find(type, findPrevious = false) {
  const query = el.findInput.value;
  if (!query) {
    eventBus.dispatch('findbarclose', { source: null });
    el.findCount.textContent = '';
    el.findCount.removeAttribute('data-state');
    lastQuery = '';
    return;
  }
  eventBus.dispatch('find', {
    source: null, type, query, findPrevious,
    caseSensitive: false, entireWord: false, highlightAll: true, matchDiacritics: false,
  });
  lastQuery = query;
}

function openFind() {
  if (!pdfDoc) return;
  el.findbar.hidden = false;
  el.findToggle.setAttribute('aria-expanded', 'true');
  el.findInput.focus();
  el.findInput.select();
}

function closeFind() {
  el.findbar.hidden = true;
  el.findToggle.setAttribute('aria-expanded', 'false');
  eventBus.dispatch('findbarclose', { source: null });
  el.scroll.focus({ preventScroll: true });
}

function renderCount(current, total, notFound) {
  if (!el.findInput.value) { el.findCount.textContent = ''; el.findCount.removeAttribute('data-state'); return; }
  if (notFound || total === 0) {
    el.findCount.textContent = 'No matches';
    el.findCount.dataset.state = 'none';
  } else {
    el.findCount.textContent = `${current || 0} of ${total}${total > 999 ? '+' : ''}`;
    el.findCount.removeAttribute('data-state');
  }
}

eventBus.on('updatefindmatchescount', ({ matchesCount }) => {
  renderCount(matchesCount.current, matchesCount.total, false);
});
eventBus.on('updatefindcontrolstate', ({ state, matchesCount }) => {
  if (state === FindState.PENDING) return;
  renderCount(matchesCount.current, matchesCount.total, state === FindState.NOT_FOUND);
});

el.findToggle.addEventListener('click', () => (el.findbar.hidden ? openFind() : closeFind()));
el.findClose.addEventListener('click', closeFind);
el.findInput.addEventListener('input', () => find(''));
el.findForm.addEventListener('submit', (e) => e.preventDefault());
el.findInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    find(el.findInput.value === lastQuery ? 'again' : '', e.shiftKey);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    closeFind();
  }
});
el.findNext.addEventListener('click', () => find('again', false));
el.findPrev.addEventListener('click', () => find('again', true));

// ---------- Fullscreen ----------

const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement;

function toggleFullscreen() {
  if (fsElement()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  } else {
    const req = el.viewer.requestFullscreen || el.viewer.webkitRequestFullscreen;
    const result = req && req.call(el.viewer);
    if (result && result.catch) result.catch(() => toast('Full screen is not available in this window.'));
  }
}

function onFullscreenChange() {
  const on = Boolean(fsElement());
  el.viewer.classList.toggle('is-fullscreen', on);
  el.fullscreen.setAttribute('aria-label', on ? 'Exit full screen' : 'Enter full screen');
  el.fullscreen.title = on ? 'Exit full screen (Esc)' : 'Full screen (F)';
}
document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);
el.fullscreen.addEventListener('click', toggleFullscreen);
if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) el.fullscreen.hidden = true;

// ---------- Theme ----------

// Same storage key as the library page, so the choice carries across both.
// In dark mode the document pages turn dark too (see viewer.css).
const THEME_KEY = 'notes:theme';
const themeBtn = $('theme-toggle');

function currentTheme() {
  const set = document.documentElement.getAttribute('data-theme');
  if (set === 'light' || set === 'dark') return set;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function labelTheme() {
  const label = currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  themeBtn.setAttribute('aria-label', label);
  themeBtn.title = label;
}

themeBtn.addEventListener('click', () => {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  labelTheme();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', labelTheme);
labelTheme();

// ---------- Print ----------

// PDF.js does not export its print service, so each page is rendered to an
// image at print resolution and the browser prints those images. Page size
// comes from the first page, which matches what the PDF.js viewer does.
async function printDocument() {
  if (!pdfDoc || printing) return;
  printing = true;
  el.print.disabled = true;
  const total = pdfDoc.numPages;
  const style = document.createElement('style');
  try {
    const firstView = (await pdfDoc.getPage(1)).getViewport({ scale: 1 });
    style.textContent = `@page { size: ${firstView.width}pt ${firstView.height}pt; margin: 0; }
      .print-page { width: ${firstView.width}pt; height: ${firstView.height}pt; }`;
    document.head.append(style);
    el.printPages.textContent = '';

    for (let i = 1; i <= total; i++) {
      toast(`Preparing page ${i} of ${total} for printing…`, 0);
      const page = await pdfDoc.getPage(i);
      const viewport = page.getViewport({ scale: PRINT_DPI / 72 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, intent: 'print' }).promise;
      // toDataURL is synchronous and fast; toBlob's callback can be delayed
      // by the browser for a second or more per page.
      const url = canvas.toDataURL('image/png');
      canvas.width = canvas.height = 0;
      const wrap = document.createElement('div');
      wrap.className = 'print-page';
      const img = document.createElement('img');
      img.alt = '';
      img.src = url;
      wrap.append(img);
      el.printPages.append(wrap);
      await img.decode().catch(() => {});
      page.cleanup();
    }
    el.toast.hidden = true;
    // Some browsers return from print() before the dialog closes, so the
    // printed pages are removed on afterprint, not straight after the call.
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
  } catch (err) {
    console.error(err);
    toast('Printing failed. Download the document and print it from there.', 5000);
    cleanup();
  }

  function cleanup() {
    el.printPages.textContent = '';
    style.remove();
    el.print.disabled = false;
    printing = false;
  }
}
el.print.addEventListener('click', printDocument);

// ---------- Information ----------

function formatBytes(n) {
  if (!n) return null;
  if (n < 1024) return `${n} bytes`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function pageSizeLabel(w, h) {
  const mm = (pt) => Math.round((pt * 25.4) / 72);
  const near = (a, b) => Math.abs(a - b) < 3;
  const [s, l] = [Math.min(w, h), Math.max(w, h)];
  const names = [['A4', 595, 842], ['A3', 842, 1191], ['Letter', 612, 792], ['Legal', 612, 1008]];
  const named = names.find(([, a, b]) => near(s, a) && near(l, b));
  const orient = w > h ? 'landscape' : 'portrait';
  return `${mm(w)} × ${mm(h)} mm (${named ? named[0] + ', ' : ''}${orient})`;
}

function formatDate(pdfDate) {
  const d = pdfDate && pdfjsLib.PDFDateString.toDateObject(pdfDate);
  return d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : null;
}

async function buildInfo(req) {
  const [{ info }, download, first] = await Promise.all([
    pdfDoc.getMetadata().catch(() => ({ info: {} })),
    pdfDoc.getDownloadInfo().catch(() => ({})),
    pdfDoc.getPage(1),
  ]);
  const vp = first.getViewport({ scale: 1 });
  const rows = [
    ['File name', req.fileName],
    ['File type', `PDF${info.PDFFormatVersion ? ' ' + info.PDFFormatVersion : ''}`],
    ['File size', formatBytes(download.length)],
    ['Pages', String(pdfDoc.numPages)],
    ['Page size', pageSizeLabel(vp.width, vp.height)],
    ['Title', info.Title],
    ['Author', info.Author],
    ['Created', formatDate(info.CreationDate)],
    ['Modified', formatDate(info.ModDate)],
    ['Producer', info.Producer],
  ];
  el.infoList.textContent = '';
  rows.forEach(([k, v]) => {
    if (!v) return;
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    el.infoList.append(dt, dd);
  });
  const size = formatBytes(download.length);
  el.meta.textContent = [`PDF`, `${pdfDoc.numPages} ${pdfDoc.numPages === 1 ? 'page' : 'pages'}`, size]
    .filter(Boolean).join(' · ');
}

el.infoOpen.addEventListener('click', () => el.info.showModal());
el.infoClose.addEventListener('click', () => el.info.close());
el.info.addEventListener('click', (e) => { if (e.target === el.info) el.info.close(); });

// ---------- Keyboard ----------

function isTyping(target) {
  return target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

document.addEventListener('keydown', (e) => {
  if (!pdfDoc || el.info.open) return;
  const mod = e.ctrlKey || e.metaKey;
  const key = e.key;

  if (mod && !e.altKey) {
    if (key === 'f' || key === 'F') { e.preventDefault(); openFind(); return; }
    if (key === 'g' || key === 'G') { e.preventDefault(); if (el.findInput.value) find('again', e.shiftKey); return; }
    if (key === 'p' || key === 'P') { e.preventDefault(); printDocument(); return; }
    if (key === 's' || key === 'S') { e.preventDefault(); el.download.click(); return; }
    if (key === '=' || key === '+') { e.preventDefault(); viewer.increaseScale(); return; }
    if (key === '-' || key === '_') { e.preventDefault(); viewer.decreaseScale(); return; }
    if (key === '0') { e.preventDefault(); setDefaultZoom(); return; }
    if (key === 'Home') { e.preventDefault(); goTo(1); return; }
    if (key === 'End') { e.preventDefault(); goTo(viewer.pagesCount); return; }
    return;
  }
  if (key === 'F3') { e.preventDefault(); if (el.findInput.value) find('again', e.shiftKey); else openFind(); return; }
  if (isTyping(e.target) || e.altKey) return;

  const horizontalScroll = el.scroll.scrollWidth > el.scroll.clientWidth;
  switch (key) {
    case 'ArrowRight':
      if (horizontalScroll) return;
      e.preventDefault(); viewer.nextPage(); break;
    case 'ArrowLeft':
      if (horizontalScroll) return;
      e.preventDefault(); viewer.previousPage(); break;
    case 'n': case 'N': case 'j': case 'J':
      e.preventDefault(); viewer.nextPage(); break;
    case 'p': case 'P': case 'k': case 'K':
      e.preventDefault(); viewer.previousPage(); break;
    case 'Home':
      e.preventDefault(); goTo(1); break;
    case 'End':
      e.preventDefault(); goTo(viewer.pagesCount); break;
    case 'f': case 'F':
      e.preventDefault(); toggleFullscreen(); break;
    case 'Escape':
      if (!el.findbar.hidden) { e.preventDefault(); closeFind(); }
      break;
    default:
  }
});

// ---------- Load ----------

function describeError(err) {
  switch (err && err.name) {
    case 'MissingPDFException':
      return ['We could not find this document', 'The file may have been moved or renamed.'];
    case 'InvalidPDFException':
      return ['This file is not a readable PDF', 'It may be damaged or only partly uploaded.'];
    case 'PasswordException':
      return ['This document is password protected', 'Open it in the browser\'s viewer to enter the password.'];
    case 'UnexpectedResponseException':
      return ['The server did not return the document', 'Check the connection and try again.'];
    default:
      return ['We could not open this document', 'Check the connection and try again.'];
  }
}

function setName(name) {
  el.name.textContent = name;
  el.name.title = name;
  document.title = `${name} · Notes`;
}

async function load() {
  const req = readRequest();
  if (req.empty) {
    el.name.textContent = 'No document selected';
    showState({ title: 'No document selected', text: 'Choose a document from the library to open it here.', actions: true });
    return;
  }
  if (req.invalid) {
    el.name.textContent = 'Document not available';
    showState({ title: 'This link does not open a document', text: 'Only PDF documents from this site can be opened here.', actions: true });
    return;
  }

  const fallbackName = req.fileName.replace(/\.pdf$/i, '');
  libraryTitle(req.path).then((t) => setName(t || fallbackName));
  el.download.href = req.rawPath;
  el.download.setAttribute('download', req.fileName);
  showState({ title: 'Loading document…', spinner: true });
  setProgress(null);

  const task = pdfjsLib.getDocument({
    url: req.path,
    cMapUrl: VENDOR + 'cmaps/',
    cMapPacked: true,
    standardFontDataUrl: VENDOR + 'standard_fonts/',
  });
  task.onProgress = ({ loaded, total }) => {
    if (total) {
      setProgress(Math.min(1, loaded / total));
      el.stateText.textContent = `${Math.round((loaded / total) * 100)}%`;
    }
  };

  try {
    pdfDoc = await task.promise;
  } catch (err) {
    console.error(err);
    el.progress.hidden = true;
    const [title, text] = describeError(err);
    showState({ title, text, actions: true, rawHref: err && err.name === 'PasswordException' ? req.rawPath : null });
    return;
  }

  codeSwitch({ eventBus, viewer, path: req.path });
  viewer.setDocument(pdfDoc);
  linkService.setDocument(pdfDoc, null);
  el.pageCount.textContent = String(pdfDoc.numPages);
  el.page.setAttribute('aria-label', `Page number, of ${pdfDoc.numPages}`);
  enableControls();
  el.state.hidden = true;
  setProgress(1);
  setTimeout(() => { el.progress.hidden = true; }, 400);
  el.scroll.focus({ preventScroll: true });
  buildInfo(req).catch((err) => console.error(err));
}

// Coming from the library, go back in history so its search and open topics
// are kept. Otherwise the link opens the library fresh.
$('back').addEventListener('click', (e) => {
  let fromLibrary = false;
  try { fromLibrary = new URL(document.referrer).origin === location.origin; } catch {}
  if (fromLibrary && history.length > 1) { e.preventDefault(); history.back(); }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

load();
