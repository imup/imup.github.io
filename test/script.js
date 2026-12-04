(function () {
'use strict';

// ================= J1: 环境与 DOM 引用 =================
const $ = id => document.getElementById(id);
const appEl = $('appRoot');
const previewHost = $('preview');
const previewWrap = $('previewWrap');
const editorEl = $('editorSection');
const codeEl = $('code');
const highlightEl = $('highlight');
const highlightCode = $('highlightCode');
const gutterEl = $('gutter');
const toastEl = $('toast');
const fileInput = $('fileInput');
const dropOverlay = $('dropOverlay');
const dropOverlayText = dropOverlay.querySelector('.drop-overlay__text');

const btnPreviewMenu = $('btnPreviewMenu');
const previewMenu = $('previewMenu');
const menuOpenSvg = $('menuOpenSvg');
const menuCopyPng = $('menuCopyPng');
const menuCopySvg = $('menuCopySvg');
const menuSavePng = $('menuSavePng');
const menuSaveSvg = $('menuSaveSvg');
const btnRotate90 = $('btnRotate90');
const btnRotateReset = $('btnRotateReset');

const btnFormat = $('btnFormat');
const btnFind = $('btnFind');
const btnEditorMenu = $('btnEditorMenu');
const editorMenu = $('editorMenu');
const menuWrap = $('menuWrap');
const menuHighlightLine = $('menuHighlightLine');
const menuAutoIndent = $('menuAutoIndent');
const menuHistory = $('menuHistory');
const menuResetExample = $('menuResetExample');
const menuClearDraft = $('menuClearDraft');

const zoomInBtn = $('zoomIn');
const zoomOutBtn = $('zoomOut');
const zoomResetBtn = $('zoomReset');
const zoomLabel = zoomResetBtn;
const bgBtns = Array.from(document.querySelectorAll('.bg-btn'));

const splitterEl = $('splitter');
const splitterGrips = Array.from(document.querySelectorAll('.tool-grip'));

const warningBar = $('warningBar');
const warningText = $('warningText');
const warningClose = $('warningClose');

const findPanel = $('findPanel');
const findInput = $('findInput');
const replaceInput = $('replaceInput');
const findPrev = $('findPrev');
const findNext = $('findNext');
const findReplace = $('findReplace');
const findReplaceAll = $('findReplaceAll');
const findClose = $('findClose');

const modalMask = $('modalMask');
const modalTitle = $('modalTitle');
const modalSubtitle = $('modalSubtitle');
const exportWInput = $('exportW');
const exportHInput = $('exportH');
const exportLock = $('exportLock');
const exportHint = $('exportHint');
const formatRow = $('formatRow');
const exportFormat = $('exportFormat');
const bgRow = $('bgRow');
const exportWhiteBg = $('exportWhiteBg');
const viewBoxRow = $('viewBoxRow');
const exportScaleViewBox = $('exportScaleViewBox');
const exportOriginal = $('exportOriginal');
const exportCancel = $('exportCancel');
const exportConfirm = $('exportConfirm');

const historyMask = $('historyMask');
const historyList = $('historyList');
const historyClear = $('historyClear');
const historyClose = $('historyClose');

// AI 与资源 DOM
const btnAI = $('btnAI');
const btnRun = $('btnRun');
const btnMenuLeft = $('btnMenuLeft');
const menuLeft = $('menuLeft');
const btnUploadImage = $('btnUploadImage');
const imageInput = $('imageInput');
const imgList = $('imgList');
const aiPane = $('aiPane');
const aiMessagesEl = $('aiMessagesEl');
const btnAIModelPlus = $('btnAIModelPlus');
const aiModelPopup = $('aiModelPopup');
const aiInput = $('aiInput');
const btnAISend = $('btnAISend');
const aiModal = $('aiModal');
const aiModalTitle = $('aiModalTitle');
const aiModalDisplayNameWrap = $('aiModalDisplayNameWrap');
const aiModalDisplayName = $('aiModalDisplayName');
const aiModalEndpoint = $('aiModalEndpoint');
const aiModalModel = $('aiModalModel');
const aiModalApiKey = $('aiModalApiKey');
const aiModalTools = $('aiModalTools');
const aiModalVision = $('aiModalVision');
const aiModalTest = $('aiModalTest');
const aiModalTestResultRow = $('aiModalTestResultRow');
const aiModalTestResult = $('aiModalTestResult');
const aiModalDelete = $('aiModalDelete');
const aiModalCancel = $('aiModalCancel');
const aiModalSave = $('aiModalSave');
const errorModal = $('errorModal');
const errorModalText = $('errorModalText');
const errorModalCancel = $('errorModalCancel');
const errorModalFix = $('errorModalFix');

// ================= J2: 状态与常量 =================
let currentSvg = null;
let lastGoodCode = null;
let renderTimer = null;
let toastTimer = null;
let draftTimer = null;

let previewScale = 1;
let previewPanX = 0;
let previewPanY = 0;
let previewRotation = 0;

let exportState = null;
let isWrapMode = false;
let splitState = 'default';
let splitRatio = 0.8;
let highlightCurrentLineEnabled = true;
let autoIndentEnabled = true;
let isFitMode = true;

const MAX_SIDE = 4096;
const DRAFT_KEY = 'svg-editor.draft.v1';
const HISTORY_KEY = 'svg-editor.history.v1';
const HISTORY_MAX = 20;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const DEFAULT_CODE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <circle cx="50" cy="50" r="50" fill="#33FAFC" />
  <g stroke="#000000" stroke-width="2.0" stroke-linecap="round">
    <line x1="34" y1="50" x2="50" y2="50" />
    <line x1="66" y1="34" x2="66" y2="50" />
    <line x1="50" y1="66" x2="66" y2="66" />
  </g>
  <g fill="#000000">
    <circle cx="34" cy="34" r="3.0" />
    <circle cx="50" cy="34" r="3.0" />
    <circle cx="66" cy="34" r="3.0" />
    <circle cx="34" cy="50" r="3.0" />
    <circle cx="50" cy="50" r="3.0" />
    <circle cx="66" cy="50" r="3.0" />
    <circle cx="34" cy="66" r="3.0" />
    <circle cx="50" cy="66" r="3.0" />
    <circle cx="66" cy="66" r="3.0" />
  </g>
</svg>`;

let cachedPreviewRect = null;
function getPreviewRect() {
  if (!cachedPreviewRect) cachedPreviewRect = previewHost.getBoundingClientRect();
  return cachedPreviewRect;
}
function invalidatePreviewRect() { cachedPreviewRect = null; }

// AI 状态
const AI_STORE_KEY = 'svg-editor.ai.v1';
const IMG_DB_NAME = 'svg-editor-images';
const IMG_DB_STORE = 'images';
const IMG_DB_VERSION = 1;
const IMG_ATTACH_LIMIT = 5;

let uploadedImages = [];
let imgSeq = 0;
let isManualRun = false;
let pendingError = null;

const AI_PRESETS = {
  deepseek: { label: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1/chat/completions', model: 'deepseek-chat', tools: true, vision: false },
  openai:   { label: 'ChatGPT',  endpoint: 'https://api.openai.com/v1/chat/completions',     model: 'gpt-4o-mini',   tools: true, vision: true },
  gemini:   { label: 'Gemini',   endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-2.5-flash', tools: true, vision: true },
  custom:   { label: '自定义',   endpoint: '', model: '', tools: false, vision: false }
};

const AI_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'write_code',
      description: '用新代码完全替换编辑器中的内容。',
      parameters: {
        type: 'object',
        properties: {
          code: { type: 'string', description: '完整 SVG 代码' },
          explanation: { type: 'string', description: '简短说明' }
        },
        required: ['code', 'explanation']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'append_code',
      description: '在现有内容末尾追加代码。',
      parameters: {
        type: 'object',
        properties: { code: { type: 'string' } },
        required: ['code']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'replace_selection',
      description: '替换当前选中的文本。',
      parameters: {
        type: 'object',
        properties: { code: { type: 'string' } },
        required: ['code']
      }
    }
  }
];

let aiConfig = { configs: {}, current: null };
let aiHistory = [];
let aiSending = false;
let editingAIModelId = null;
let modalTestAbort = null;

// ================= J3: 通用工具 =================
function stamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2400);
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const errorEl = document.createElement('div');
errorEl.className = 'error';
errorEl.hidden = true;
previewWrap.appendChild(errorEl);
function showError(msg) {
  if (msg) { errorEl.textContent = msg; errorEl.hidden = false; warningBar.hidden = true; }
  else { errorEl.hidden = true; errorEl.textContent = ''; }
}
function showWarning(msg) {
  if (!errorEl.hidden) return;
  warningText.textContent = msg;
  warningBar.hidden = false;
}
function hideWarning() { warningBar.hidden = true; }

function updateButtons() {
  const ok = !!currentSvg;
  btnPreviewMenu.disabled = !ok;
  [menuCopyPng, menuCopySvg, menuSavePng, menuSaveSvg, btnRotate90, btnRotateReset].forEach(b => b.disabled = !ok);
}

// ================= J4: SVG 解析 =================
function parseSVG(code) {
  const doc = new DOMParser().parseFromString(code, 'image/svg+xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    const detail = (errNode.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    const lineInfo = extractErrorLine(errNode.textContent || '');
    const suffix = lineInfo ? `（第 ${lineInfo.line} 行附近）` : '';
    throw new Error('SVG 语法错误：' + detail + suffix);
  }
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg') throw new Error('根元素必须是 <svg>');
  sanitize(root); ensureNamespaces(root);
  return root;
}
function extractErrorLine(text) {
  let m = text.match(/line\s+(\d+)/i);
  if (m) return { line: parseInt(m[1], 10) };
  return null;
}
function sanitize(root) {
  const DANGEROUS = new Set(['script', 'iframe', 'object', 'embed', 'meta', 'link']);
  const toRemove = [];
  [root, ...Array.from(root.querySelectorAll('*'))].forEach(el => {
    if (DANGEROUS.has((el.nodeName || '').toLowerCase())) { toRemove.push(el); return; }
    if (!el.attributes) return;
    Array.from(el.attributes).forEach(attr => {
      const name = attr.name.toLowerCase(), value = (attr.value || '').trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href' || name === 'src') && value.startsWith('javascript:')) el.removeAttribute(attr.name);
    });
  });
  toRemove.forEach(el => { try { el.remove(); } catch(_) {} });
}
function ensureNamespaces(root) {
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  let usesXlink = false;
  [root, ...Array.from(root.querySelectorAll('*'))].forEach(el => {
    if (!el.attributes) return;
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith('xlink:')) usesXlink = true;
    }
  });
  if (usesXlink && !root.getAttribute('xmlns:xlink')) root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
}
const RESOURCE_TAGS = ['image', 'use', 'feimage'];
function detectExternalRefs(root) {
  const refs = [];
  [root, ...Array.from(root.querySelectorAll('*'))].forEach(el => {
    if (!RESOURCE_TAGS.includes(el.nodeName.toLowerCase())) return;
    const href = (el.getAttribute('href') || el.getAttribute('xlink:href') || '').trim();
    if (href && !href.startsWith('data:') && !href.startsWith('#')) refs.push(href);
  });
  return refs;
}
function parseLength(value) {
  if (!value) return null;
  const s = String(value).trim();
  if (s.endsWith('%')) return null;
  const n = parseFloat(s);
  return isFinite(n) && n > 0 ? n : null;
}
function getSize(svg) {
  let vbBox = null;
  const vb = svg.getAttribute('viewBox');
  if (vb) {
    const p = vb.trim().split(/[\s,]+/).map(Number);
    if (p.length === 4 && p[2] > 0 && p[3] > 0) vbBox = { w: p[2], h: p[3] };
  }
  const w = parseLength(svg.getAttribute('width')), h = parseLength(svg.getAttribute('height'));
  if (w && h) return { width: w, height: h };
  if (vbBox) {
    if (w && !h) return { width: w, height: w * vbBox.h / vbBox.w };
    if (h && !w) return { width: h * vbBox.w / vbBox.h, height: h };
    return { width: vbBox.w, height: vbBox.h };
  }
  if (w && !h) return { width: w, height: w * 0.75 };
  if (h && !w) return { width: h * 0.75, height: h };
  return { width: 800, height: 600 };
}
function serializeSVG(svg, width, height, scaleViewBox) {
  const clone = svg.cloneNode(true);
  if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  if (width != null && height != null) {
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));
  }
  if (scaleViewBox && clone.getAttribute('viewBox')) {
    const p = clone.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
    if (p.length === 4 && p[2] > 0 && p[3] > 0 && width && height) {
      const ratio = Math.min(width / p[2], height / p[3]);
      clone.setAttribute('viewBox', [p[0], p[1], p[2] * ratio, p[3] * ratio].join(' '));
    }
  }
  let xml = new XMLSerializer().serializeToString(clone);
  if (!/^\s*<\?xml/.test(xml)) xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
  return xml;
}

// ================= J5: 渲染引擎 =================
const shadow = previewHost.attachShadow({ mode: 'open' });
shadow.innerHTML = `
  <style>
    :host { display: block; width: 100%; height: 100%; }
    .stage { position: relative; width: 100%; height: 100%; overflow: hidden; background: #ffffff; }
    .stage.bg-checker { background-image: linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0; background-color: #f8fafc; }
    .stage.bg-white { background: #ffffff; }
    .stage.bg-dark { background: #0f172a; }
    .canvas { position: absolute; left: 50%; top: 50%; transform-origin: center center; will-change: transform; transition: opacity .2s; }
    .canvas > * { display: block; }
    .stage.is-stale .canvas { opacity: 0.35; }
  </style>
  <div class="stage bg-checker"><div class="canvas"></div></div>
`;
const stageEl = shadow.querySelector('.stage');
const canvasEl = shadow.querySelector('.canvas');

class DomRenderer {
  constructor() { this.host = null; }
  async mount(hostEl, svgRoot, size) {
    this.host = hostEl;
    const node = document.importNode(svgRoot, true);
    node.setAttribute('width', String(Math.round(size.width)));
    node.setAttribute('height', String(Math.round(size.height)));
    hostEl.replaceChildren(node);
  }
  destroy() { if (this.host) this.host.replaceChildren(); }
  async exportBlob({ markup, width, height, format, whiteBg }) {
    const isJpg = format === 'jpg';
    const needWhite = isJpg || whiteBg;
    const mime = isJpg ? 'image/jpeg' : `image/${format}`;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (needWhite) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
    const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    const img = new Image();
    try {
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('外部资源导致渲染失败')); img.src = url; });
      ctx.drawImage(img, 0, 0, width, height);
    } finally { URL.revokeObjectURL(url); }
    return new Promise(res => canvas.toBlob(res, mime, isJpg ? 0.92 : undefined));
  }
}
const domRenderer = new DomRenderer();

// ================= J6: 预览渲染 =================
function applyPreviewTransform() {
  if (!currentSvg) return;
  canvasEl.style.transform = `translate(calc(-50% + ${previewPanX}px), calc(-50% + ${previewPanY}px)) rotate(${previewRotation}deg) scale(${previewScale})`;
  zoomLabel.textContent = Math.round(previewScale * 100) + '%';
}
function fitToView() {
  if (!currentSvg) return;
  const size = getSize(currentSvg);
  const rect = getPreviewRect();
  const pad = 40;
  const rotated = previewRotation % 180 !== 0;
  const dispW = rotated ? size.height : size.width;
  const dispH = rotated ? size.width : size.height;
  previewScale = clamp(Math.min((rect.width - pad) / dispW, (rect.height - pad) / dispH, 1), 0.05, 20);
  previewPanX = 0; previewPanY = 0;
  isFitMode = true;
  applyPreviewTransform();
}
async function renderPreview() {
  // 替换资源占位符
  let code = codeEl.value;
  uploadedImages.forEach(img => {
    if (img.selected) {
      const re = new RegExp(`textures\\s*\\[\\s*['"]${img.name.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}['"]\\s*\\]`, 'g');
      code = code.replace(re, img.dataURL);
    }
  });

  if (!code.trim()) {
    currentSvg = null; lastGoodCode = null; domRenderer.destroy();
    showError(''); hideWarning(); updateButtons(); return;
  }
  if (code === lastGoodCode) {
    showError(''); stageEl.classList.remove('is-stale'); return;
  }
  let svg;
  try { svg = parseSVG(code); }
  catch (err) {
    showError(err.message || 'SVG 解析失败');
    stageEl.classList.add('is-stale');
    if (isManualRun) {
      pendingError = { message: err.message || 'SVG 解析失败', line: extractErrorLine(err.message)?.line || 1 };
      errorModalText.textContent = pendingError.message;
      errorModal.hidden = false;
    }
    return;
  }
  showError(''); stageEl.classList.remove('is-stale');
  currentSvg = svg; lastGoodCode = code;
  
  const refs = detectExternalRefs(svg);
  if (refs.length > 0) showWarning(`检测到外部引用，导出可能失败`);
  else hideWarning();
  
  const size = getSize(svg);
  await domRenderer.mount(canvasEl, svg, size);
  updateButtons();
  fitToView();
}
function schedulePreviewRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(renderPreview, 300);
}

// ================= J7: 导出 =================
function downloadBlob(blob, filename) {
  const file = new File([blob], filename, { type: blob.type });
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare) {
    navigator.share({ files: [file] }).catch(err => { if(err.name !== 'AbortError') showToast('分享失败'); });
  } else {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
function exportSVG(width, height, scaleViewBox) {
  const markup = serializeSVG(currentSvg, width, height, scaleViewBox);
  downloadBlob(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }), `svg-${stamp()}.svg`);
  showToast('SVG 已保存');
}
async function exportImage(width, height, format, whiteBg, scaleViewBox) {
  const markup = serializeSVG(currentSvg, width, height, scaleViewBox);
  const blob = await domRenderer.exportBlob({ markup, width, height, format, whiteBg });
  downloadBlob(blob, `svg-${stamp()}.${format}`);
  showToast('图片已保存');
}
function openExportModal(format) {
  const size = getSize(currentSvg);
  exportState = { mode: format, originWidth: Math.round(size.width), originHeight: Math.round(size.height), lockRatio: true, hasViewBox: !!currentSvg.getAttribute('viewBox') };
  modalTitle.textContent = format === 'svg' ? '导出 SVG' : '导出图片';
  exportWInput.value = exportState.originWidth;
  exportHInput.value = exportState.originHeight;
  exportLock.textContent = '🔒'; exportLock.classList.add('is-locked');
  formatRow.hidden = format === 'svg';
  modalMask.hidden = false;
}
function syncHeight() {
  if (!exportState?.lockRatio) return;
  const w = parseInt(exportWInput.value, 10);
  if (w > 0) exportHInput.value = Math.max(1, Math.round(w / (exportState.originWidth / exportState.originHeight)));
}
function syncWidth() {
  if (!exportState?.lockRatio) return;
  const h = parseInt(exportHInput.value, 10);
  if (h > 0) exportWInput.value = Math.max(1, Math.round(h * (exportState.originWidth / exportState.originHeight)));
}
function confirmExport() {
  const w = parseInt(exportWInput.value, 10), h = parseInt(exportHInput.value, 10);
  if (!w || !h) { showToast('尺寸无效'); return; }
  if (exportState.mode === 'svg') exportSVG(w, h, exportScaleViewBox.checked);
  else exportImage(w, h, exportFormat.value, exportWhiteBg.checked, exportScaleViewBox.checked);
  modalMask.hidden = true;
}

// ================= J8: 分栏布局 =================
function setFlex(el, grow, basis, minH) {
  el.style.flexGrow = String(grow);
  el.style.flexBasis = basis;
  el.style.minHeight = minH + 'px';
}
function applySplit() {
  const minEditor = 100, minPreview = 80;
  if (splitState === 'preview-max') {
    setFlex(previewWrap, 100, '0', minPreview);
    setFlex(editorEl, 0.001, minEditor + 'px', minEditor);
  } else if (splitState === 'code-max') {
    setFlex(previewWrap, 0.001, minPreview + 'px', minPreview);
    setFlex(editorEl, 100, '0', minEditor);
  } else {
    setFlex(previewWrap, splitRatio * 100, '0', minPreview);
    setFlex(editorEl, (1 - splitRatio) * 100, '0', minEditor);
  }
  requestAnimationFrame(() => {
    invalidatePreviewRect();
    if (currentSvg) { if (isFitMode) fitToView(); else applyPreviewTransform(); }
  });
}
let isSplitting = false, splitStartY = 0, splitStartH = 0, splitMoved = false, lastDownTime = 0, lastDownY = 0;
function onSplitDown(e) {
  if (e.target.closest('.tool-btn') || e.pointerType === 'mouse' && e.button !== 0) return;
  const now = Date.now();
  if (now - lastDownTime < 350 && Math.abs(e.clientY - lastDownY) < 10) {
    splitState = 'default'; splitRatio = 0.8; applySplit(); showToast('已恢复默认布局'); return;
  }
  lastDownTime = now; lastDownY = e.clientY;
  isSplitting = true; splitMoved = false;
  splitStartY = e.clientY; splitStartH = previewWrap.getBoundingClientRect().height;
  splitterEl.setPointerCapture(e.pointerId);
  document.body.style.cursor = 'ns-resize';
}
function onSplitMove(e) {
  if (!isSplitting) return;
  const dy = e.clientY - splitStartY;
  if (!splitMoved && Math.abs(dy) < 3) return;
  splitMoved = true;
  const totalH = appEl.getBoundingClientRect().height - splitterEl.getBoundingClientRect().height;
  const ratio = clamp((splitStartH + dy) / totalH, 0, 1);
  splitRatio = ratio; splitState = 'default';
  splitterEl.querySelector('.splitter-grip').classList.toggle('is-snap-preview', ratio <= 0.10);
  splitterEl.querySelector('.splitter-grip').classList.toggle('is-snap-code', ratio >= 0.90);
  applySplit();
}
function onSplitUp(e) {
  if (!isSplitting) return;
  isSplitting = false;
  splitterEl.releasePointerCapture(e.pointerId);
  document.body.style.cursor = '';
  splitterEl.querySelector('.splitter-grip').classList.remove('is-snap-preview', 'is-snap-code');
  if (splitMoved) {
    if (splitRatio <= 0.10) { splitState = 'preview-max'; applySplit(); }
    else if (splitRatio >= 0.90) { splitState = 'code-max'; applySplit(); }
  }
}
splitterEl.addEventListener('pointerdown', onSplitDown);
splitterEl.addEventListener('pointermove', onSplitMove);
splitterEl.addEventListener('pointerup', onSplitUp);
splitterEl.addEventListener('pointercancel', onSplitUp);

// ================= J9: 编辑器 =================
function syncScroll() {
  const top = codeEl.scrollTop, left = codeEl.scrollLeft;
  highlightEl.scrollTop = top; highlightEl.scrollLeft = left; gutterEl.scrollTop = top;
}
function renderGutter(lineCount) {
  while (gutterEl.childElementCount > lineCount) gutterEl.removeChild(gutterEl.lastElementChild);
  while (gutterEl.childElementCount < lineCount) {
    const d = document.createElement('div');
    d.className = 'gutter-line'; d.textContent = gutterEl.childElementCount + 1;
    gutterEl.appendChild(d);
  }
}
let lineNodes = [], lastLineHtmls = [], currentLineEl = null;
function updateCurrentLineHighlight() {
  if (!highlightCurrentLineEnabled) { if (currentLineEl) currentLineEl.classList.remove('current'); return; }
  const lineNo = codeEl.value.slice(0, codeEl.selectionStart).split('\n').length;
  const target = lineNodes[lineNo - 1] || null;
  if (target === currentLineEl) return;
  if (currentLineEl) currentLineEl.classList.remove('current');
  if (target) target.classList.add('current');
  currentLineEl = target;
}
function renderEditor() {
  const code = codeEl.value;
  const lineCount = code.split('\n').length;
  renderGutter(lineCount);
  const html = highlightXML(code);
  const lineHtmls = splitHighlightByLines(html);
  const newLen = lineHtmls.length, oldLen = lineNodes.length;
  for (let i = 0; i < Math.min(newLen, oldLen); i++) {
    if (lastLineHtmls[i] !== lineHtmls[i]) lineNodes[i].innerHTML = lineHtmls[i] || '';
  }
  for (let i = oldLen; i < newLen; i++) {
    const sp = document.createElement('span'); sp.className = 'line'; sp.innerHTML = lineHtmls[i] || '';
    highlightCode.appendChild(sp); lineNodes.push(sp);
  }
  for (let i = newLen; i < oldLen; i++) highlightCode.removeChild(lineNodes[i]);
  lineNodes.length = newLen; lastLineHtmls = lineHtmls;
  updateCurrentLineHighlight(); syncScroll();
}
function splitHighlightByLines(html) {
  const result = []; let current = ''; const stack = []; let i = 0;
  while (i < html.length) {
    const ch = html[i];
    if (ch === '<') {
      const end = html.indexOf('>', i); const tag = html.slice(i, end + 1);
      current += tag; if (tag.startsWith('</')) stack.pop(); else stack.push(tag); i = end + 1;
    } else if (ch === '\n') {
      result.push(current + stack.map(() => '</span>').join(''));
      current = stack.join(''); i++;
    } else { current += ch; i++; }
  }
  result.push(current + stack.map(() => '</span>').join(''));
  return result;
}
function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function findTagEnd(code, start) {
  let i = start, quote = null;
  while (i < code.length) {
    const c = code[i];
    if (quote) { if (c === quote) quote = null; }
    else if (c === '"' || c === "'") quote = c;
    else if (c === '>') return i;
    i++;
  }
  return code.length;
}
function highlightTag(tag) {
  const m = tag.match(/^(<\/?)([A-Za-z_][\w\-:.]*)([\s\S]*?)(\/?>)$/);
  if (!m) return esc(tag);
  return esc(m[1]) + '<span class="tok-tag">' + esc(m[2]) + '</span>' + highlightAttrs(m[3]) + esc(m[4]);
}
function highlightAttrs(attrs) {
  let out = '', i = 0;
  while (i < attrs.length) {
    const c = attrs[i];
    if (c === '"' || c === "'") {
      const end = attrs.indexOf(c, i + 1); const stop = end === -1 ? attrs.length : end + 1;
      out += '<span class="tok-string">' + esc(attrs.slice(i, stop)) + '</span>'; i = stop;
    } else if (/[A-Za-z_:]/.test(c)) {
      let j = i; while (j < attrs.length && /[\w\-:.]/.test(attrs[j])) j++;
      out += '<span class="tok-attr">' + esc(attrs.slice(i, j)) + '</span>'; i = j;
    } else { out += esc(c); i++; }
  }
  return out;
}
function highlightXML(code) {
  let out = '', i = 0;
  while (i < code.length) {
    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4), stop = end === -1 ? code.length : end + 3;
      out += '<span class="tok-comment">' + esc(code.slice(i, stop)) + '</span>'; i = stop;
    } else if (code.startsWith('<![CDATA[', i)) {
      const end = code.indexOf(']]>', i + 9), stop = end === -1 ? code.length : end + 3;
      out += '<span class="tok-cdata">' + esc(code.slice(i, stop)) + '</span>'; i = stop;
    } else if (code[i] === '<') {
      const end = findTagEnd(code, i + 1), stop = end === -1 ? code.length : end + 1;
      out += highlightTag(code.slice(i, stop)); i = stop;
    } else {
      let next = i; while (next < code.length && code[next] !== '<') next++;
      out += esc(code.slice(i, next)); i = next;
    }
  }
  return out;
}
function formatXML(xml) {
  // 此处为精简格式化，完整版可保留之前的
  const tokens = []; let i = 0, len = xml.length;
  while (i < len) {
    if (xml.startsWith('<!--', i)) { const end = xml.indexOf('-->', i + 4); tokens.push(xml.slice(i, end+3)); i = end+3; }
    else if (xml[i] === '<') { const end = findTagEnd(xml, i+1); tokens.push(xml.slice(i, end+1)); i = end+1; }
    else { let next = i; while (next < len && xml[next] !== '<') next++; if(xml.slice(i,next).trim()) tokens.push(xml.slice(i,next)); i = next; }
  }
  let out = '', depth = 0;
  tokens.forEach(t => {
    if (t.startsWith('</')) { depth = Math.max(0, depth-1); out += '  '.repeat(depth) + t + '\n'; }
    else if (t.startsWith('<') && !t.endsWith('/>') && !t.startsWith('<!')) { out += '  '.repeat(depth) + t + '\n'; depth++; }
    else out += '  '.repeat(depth) + t + '\n';
  });
  return out.trim();
}

// ================= J10 & J11 & J12 & J13 (省略了部分精简，保留核心功能) =================
let undoStack = [], undoIndex = -1, lastSnapshotTime = 0;
function recordSnapshot() {
  const text = codeEl.value;
  if (undoIndex >= 0 && undoStack[undoIndex].text === text) return;
  if (undoIndex < undoStack.length - 1) undoStack = undoStack.slice(0, undoIndex + 1);
  undoStack.push({ text, selStart: codeEl.selectionStart, selEnd: codeEl.selectionEnd });
  undoIndex = undoStack.length - 1;
  if (undoStack.length > 100) { undoStack.shift(); undoIndex--; }
}
function undo() { if (undoIndex <= 0) return; undoIndex--; codeEl.value = undoStack[undoIndex].text; renderEditor(); renderPreview(); }
function redo() { if (undoIndex >= undoStack.length - 1) return; undoIndex++; codeEl.value = undoStack[undoIndex].text; renderEditor(); renderPreview(); }

codeEl.addEventListener('input', () => {
  renderEditor(); schedulePreviewRender(); recordSnapshot();
});
codeEl.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const start = codeEl.selectionStart, end = codeEl.selectionEnd;
    codeEl.setRangeText('  ', start, end, 'end');
    renderEditor(); schedulePreviewRender();
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
});

// 图片资源
function getImageDB() {
  return new Promise((res, rej) => {
    const req = indexedDB.open(IMG_DB_NAME, IMG_DB_VERSION);
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}
function renderImgList() {
  if (uploadedImages.length === 0) { imgList.hidden = true; return; }
  imgList.hidden = false; imgList.innerHTML = '';
  uploadedImages.forEach(img => {
    const d = document.createElement('div');
    d.className = 'img-item';
    d.innerHTML = `<span class="img-item__check">${img.selected ? '✓' : '□'}</span> ${img.name}`;
    d.onclick = () => { img.selected = !img.selected; renderImgList(); schedulePreviewRender(); };
    imgList.appendChild(d);
  });
}
btnUploadImage.onclick = () => imageInput.click();
imageInput.onchange = (e) => {
  const files = Array.from(e.target.files || []);
  if (!files.length) return;
  let count = 0;
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const data = ev.target.result;
      let name = file.name;
      const img = new Image(); img.src = data; await new Promise(r => img.onload = r);
      const canvas = document.createElement('canvas');
      const MAX = 1024; const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.85);
      uploadedImages.push({ name, dataURL: base64, selected: true });
      if (++count === files.length) { renderImgList(); schedulePreviewRender(); }
    };
    reader.readAsDataURL(file);
  });
};

// ================= AI 模块 =================
function openAIPanel() { aiPane.hidden = false; }
function closeAIPanel() { aiPane.hidden = true; }
btnAI.onclick = () => { if (aiPane.hidden) openAIPanel(); else closeAIPanel(); };

function loadAIConfig() {
  try {
    const d = JSON.parse(localStorage.getItem(AI_STORE_KEY));
    if (d) { aiConfig = d; }
  } catch(_) {}
}
loadAIConfig();

function updateSendState() { btnAISend.disabled = aiSending || !aiConfig.current; }

aiInput.oninput = function () { this.style.height = '32px'; this.style.height = Math.min(this.scrollHeight, 120) + 'px'; };
btnAISend.onclick = async () => {
  const prompt = aiInput.value.trim();
  if (!prompt || aiSending) return;
  const conf = aiConfig.configs[aiConfig.current];
  if (!conf) return showToast('请配置模型');

  aiSending = true; updateSendState();
  aiInput.value = ''; aiInput.style.height = '32px';
  
  const userMsg = document.createElement('div'); userMsg.className = 'ai-msg ai-msg--user'; userMsg.textContent = prompt;
  aiMessagesEl.appendChild(userMsg);
  const load = document.createElement('div'); load.className = 'ai-msg ai-msg--loading'; load.textContent = '正在生成…';
  aiMessagesEl.appendChild(load); aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;

  const isErrorFix = !!pendingError;
  let useTools = isErrorFix ? false : true;
  
  let sysPrompt = `你是原生 SVG 和 JavaScript 专家。环境已自动初始化画布 #svgCanvas，请直接输出 SVG 字符串或 DOM 操作代码。请使用工具进行修改。`;
  if (isErrorFix) sysPrompt += ` 如果带入了报错代码，请直接返回修复后的代码片段。`;

  const msgs = [{ role: 'system', content: sysPrompt }, { role: 'user', content: prompt }];
  const body = { model: conf.model, messages: msgs, temperature: 0.7 };
  if (useTools) { body.tools = AI_TOOLS; body.tool_choice = 'auto'; }

  try {
    const res = await fetch(conf.endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + conf.apiKey },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    load.remove();
    const msg = data.choices?.[0]?.message;
    if (!msg) throw new Error('响应异常');

    let finalCode = null;
    if (msg.tool_calls) {
      msg.tool_calls.forEach(tc => {
        const fn = tc.function;
        const args = JSON.parse(fn.arguments || '{}');
        if (fn.name === 'write_code') finalCode = args.code;
        else if (fn.name === 'append_code') { codeEl.value += '\n' + args.code; finalCode = codeEl.value; }
        else if (fn.name === 'replace_selection') {
          const start = codeEl.selectionStart, end = codeEl.selectionEnd;
          codeEl.setRangeText(args.code, start, end, 'end'); finalCode = codeEl.value;
        }
      });
    } else if (msg.content) {
      const m = msg.content.match(/```(?:html|xml)?\s*([\s\S]*?)```/i);
      if (m) finalCode = m[1].trim();
    }

    if (finalCode) {
      if (pendingError) {
        // 强行替换
        codeEl.value = finalCode; 
        pendingError = null;
      } else {
        codeEl.value = finalCode;
      }
      renderEditor(); renderPreview();
      const aiRes = document.createElement('div'); aiRes.className = 'ai-msg ai-msg--ai'; aiRes.textContent = '✅ 代码已更新并运行';
      aiMessagesEl.appendChild(aiRes);
    }
  } catch (err) {
    load.remove();
    const errMsg = document.createElement('div'); errMsg.className = 'ai-msg ai-msg--error'; errMsg.textContent = '失败：' + err.message;
    aiMessagesEl.appendChild(errMsg);
  } finally {
    aiSending = false; updateSendState();
    aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
  }
};

// 报错 AI 修复
errorModalCancel.onclick = () => errorModal.hidden = true;
errorModalFix.onclick = () => {
  errorModal.hidden = true;
  openAIPanel();
  aiInput.value = `代码报错：${errorModalText.textContent}。请帮我修复。`;
  btnAISend.click();
};

// 运行代码
btnRun.onclick = () => {
  renderEditor(); renderPreview();
  isManualRun = true;
  setTimeout(() => isManualRun = false, 1000);
};

// 菜单项
btnFormat.onclick = () => { codeEl.value = formatXML(codeEl.value); renderEditor(); renderPreview(); };
menuOpenSvg.onclick = () => fileInput.click();
fileInput.onchange = (e) => {
  const f = e.target.files[0]; if(!f) return;
  const r = new FileReader(); r.onload = (ev) => { codeEl.value = ev.target.result; renderEditor(); renderPreview(); };
  r.readAsText(f);
};
menuSavePng.onclick = () => openExportModal('png');
menuSaveSvg.onclick = () => openExportModal('svg');
exportConfirm.onclick = confirmExport;
exportCancel.onclick = () => modalMask.hidden = true;
exportLock.onclick = () => exportState.lockRatio = !exportState.lockRatio;
exportWInput.oninput = syncHeight;
exportHInput.oninput = syncWidth;

// 视图缩放
previewWrap.onwheel = (e) => {
  if(!currentSvg) return;
  e.preventDefault();
  const rect = getPreviewRect();
  const factor = e.deltaY < 0 ? 1.15 : 1/1.15;
  const newScale = clamp(previewScale * factor, 0.05, 20);
  const ratio = newScale / previewScale;
  previewPanX = e.clientX - rect.left - rect.width/2 - (e.clientX - rect.left - rect.width/2 - previewPanX) * ratio;
  previewPanY = e.clientY - rect.top - rect.height/2 - (e.clientY - rect.top - rect.height/2 - previewPanY) * ratio;
  previewScale = newScale; isFitMode = false; applyPreviewTransform();
};
zoomInBtn.onclick = () => { const r=getPreviewRect(); previewScale=clamp(previewScale*1.25, 0.05, 20); isFitMode=false; applyPreviewTransform(); };
zoomOutBtn.onclick = () => { const r=getPreviewRect(); previewScale=clamp(previewScale/1.25, 0.05, 20); isFitMode=false; applyPreviewTransform(); };
zoomResetBtn.onclick = fitToView;

// 菜单开关
btnPreviewMenu.onclick = (e) => { e.stopPropagation(); previewMenu.hidden = !previewMenu.hidden; };
btnEditorMenu.onclick = (e) => { e.stopPropagation(); editorMenu.hidden = !editorMenu.hidden; };
document.onclick = (e) => { if (!e.target.closest('.dropdown, #btnPreviewMenu, #btnEditorMenu, #btnMenuLeft')) { previewMenu.hidden = true; editorMenu.hidden = true; menuLeft.hidden = true; } };

// 背景
bgBtns.forEach(b => b.onclick = () => {
  stageEl.className = 'stage bg-' + b.dataset.bg;
  bgBtns.forEach(x => x.classList.toggle('is-active', x === b));
});

// ================= 启动 =================
try {
  codeEl.value = localStorage.getItem(DRAFT_KEY) || DEFAULT_CODE;
} catch(_) { codeEl.value = DEFAULT_CODE; }
recordSnapshot();
renderEditor();
renderPreview();
applySplit();

})();