/* ============================================================
 * SVG 编辑器 - 完整脚本
 *
 * 本版包含：
 *   - 基线功能（预览/编辑/导出/AI/资源管理）
 *   - 修复 1~9、11
 *   - 性能优化 P1~P5
 *   - 勾选功能（资源勾选 → AI 参考图）
 * ============================================================ */
(function () {
'use strict';

const $ = id => document.getElementById(id);

/* ---------- 1. 常量与状态 ---------- */
const MAX_SIDE = 4096;
const DRAFT_KEY = 'svg-editor.draft.v1';
const DRAFT_ASSETS_KEY = 'svg-editor.assets.v1';
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const imageAssets = new Map();

const AI_STORE_KEY = 'svg-editor.ai.v1';
const AI_HISTORY_LIMIT = 10;
const IMG_ATTACH_LIMIT = 5;

const AI_PRESETS = {
  deepseek: { label: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1/chat/completions', model: 'deepseek-chat', tools: true, vision: false },
  openai:   { label: 'ChatGPT',  endpoint: 'https://api.openai.com/v1/chat/completions',     model: 'gpt-4o-mini',   tools: true, vision: true  },
  gemini:   { label: 'Gemini',   endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-2.5-flash', tools: true, vision: true },
  custom:   { label: '自定义',   endpoint: '', model: '', tools: false, vision: false }
};

const AI_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'write_svg',
      description: '用新的完整 SVG 源码替换编辑器全部内容。适用于从零生成、或大范围重写。',
      parameters: {
        type: 'object',
        properties: {
          code: { type: 'string', description: '完整的 SVG 源码，必须包含 <svg xmlns="..." viewBox="...">根标签，不要用 markdown 包裹' },
          explanation: { type: 'string', description: '一两句话说明实现效果' }
        },
        required: ['code', 'explanation']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'append_svg',
      description: '在当前 SVG 的 </svg> 结束标签之前追加图形元素。适用于用户明确说"追加""再加一段""在末尾添加"时。',
      parameters: {
        type: 'object',
        properties: {
          code: { type: 'string', description: '要追加的 SVG 元素片段（如 <circle>、<g>），不要包含 <svg> 根标签，不要 markdown 包裹' }
        },
        required: ['code']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'replace_selection',
      description: '替换编辑器中当前选中的 SVG 代码。适用于局部修改或修复错误。',
      parameters: {
        type: 'object',
        properties: {
          code: { type: 'string', description: '替换后的 SVG 代码片段，不要 markdown 包裹' }
        },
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
let sessionSelectionStart = null;
let sessionSelectionEnd = null;
let aiSkippedAssets = new Set();

const ICON_AI = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor" stroke="none"><path d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z"/></svg>';
const ICON_CODE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor" stroke="none"><path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/></svg>';

/* ---------- 2. 工具函数 ---------- */
function stamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`
       + `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2400);
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// [问题1] 统一 id 生成，避免毫秒内碰撞
function genAssetId() {
  const rand = (typeof crypto !== 'undefined' && crypto.randomUUID)
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return 'asset://img_' + Date.now() + '_' + rand;
}

/* ---------- 3. DOM 引用 ---------- */
const appEl         = $('appRoot');
const previewHost   = $('preview');
const previewWrap   = $('previewWrap');
const editorEl      = $('editorSection');
const codeEl        = $('code');
const highlightEl   = $('highlight');
const highlightCode = $('highlightCode');
const gutterEl      = $('gutter');
const badge         = $('badge');
const toastEl       = $('toast');
const fileInput     = $('fileInput');
const imageInput    = $('imageInput');
const dropOverlay   = $('dropOverlay');
const dropOverlayText = dropOverlay.querySelector('.drop-overlay__text');

const btnPreviewMenu = $('btnPreviewMenu');
const previewMenu    = $('previewMenu');
const menuOpenSvg    = $('menuOpenSvg');
const menuInsertImage= $('menuInsertImage');
const menuCopySvg    = $('menuCopySvg');
const menuSavePng    = $('menuSavePng');
const menuSaveSvg    = $('menuSaveSvg');

const btnUndo = $('btnUndo');
const btnRedo = $('btnRedo');
const btnFormat     = $('btnFormat');
const btnEditorMenu = $('btnEditorMenu');
const editorMenu    = $('editorMenu');
const menuWrap      = $('menuWrap');
const menuHighlightLine = $('menuHighlightLine');
const menuReset      = $('menuReset');
const menuClearCode  = $('menuClearCode');

const btnAssetMenu = $('btnAssetMenu');
const assetMenu    = $('assetMenu');

const zoomInBtn     = $('zoomIn');
const zoomOutBtn    = $('zoomOut');
const zoomResetBtn  = $('zoomReset');
const zoomLabel     = zoomResetBtn;
const bgBtns        = Array.from(document.querySelectorAll('.bg-btn'));

const splitterEl    = $('splitter');
const splitterGrips = Array.from(document.querySelectorAll('.tool-grip'));

const warningBar   = $('warningBar');
const warningText  = $('warningText');
const warningClose = $('warningClose');

const modalMask      = $('modalMask');
const modalTitle     = $('modalTitle');
const modalSubtitle  = $('modalSubtitle');
const exportWInput   = $('exportW');
const exportHInput   = $('exportH');
const exportLock     = $('exportLock');
const exportHint     = $('exportHint');
const formatScaleRow = $('formatScaleRow');
const exportFormat   = $('exportFormat');
const exportScale    = $('exportScale');
const bgRow          = $('bgRow');
const exportWhiteBg  = $('exportWhiteBg');
const viewBoxRow     = $('viewBoxRow');
const exportScaleViewBox = $('exportScaleViewBox');
const exportOriginal = $('exportOriginal');
const exportCancel   = $('exportCancel');
const exportConfirm  = $('exportConfirm');

const insertImageMask = $('insertImageMask');
const imgPreviewCanvas = $('imgPreviewCanvas');
const imgPreviewImg   = $('imgPreviewImg');
const imgShape        = $('imgShape');
const imgRatio        = $('imgRatio');
const imgSizeRow      = $('imgSizeRow');
const imgWInput       = $('imgW');
const imgHInput       = $('imgH');
const imgUseMask      = $('imgUseMask');
const imgCompress     = $('imgCompress');
const imgCancel       = $('imgCancel');
const imgConfirm      = $('imgConfirm');

const btnAI          = $('btnAI');
const aiPane         = $('aiPane');
const aiMessagesEl   = $('aiMessages');
const aiImageBar     = $('aiImageBar');
const aiInput        = $('aiInput');
const btnAISend      = $('btnAISend');
const btnAIModelPlus = $('btnAIModelPlus');
const aiModelPopup   = $('aiModelPopup');
const aiModalMask    = $('aiModalMask');
const aiModalTitle   = $('aiModalTitle');
const aiModalDisplayNameRow = $('aiModalDisplayNameRow');
const aiModalDisplayName    = $('aiModalDisplayName');
const aiModalEndpoint       = $('aiModalEndpoint');
const aiModalModelId        = $('aiModalModelId');
const aiModalApiKey         = $('aiModalApiKey');
const aiModalTools          = $('aiModalTools');
const aiModalVision         = $('aiModalVision');
const aiModalTestResult     = $('aiModalTestResult');
const aiModalDelete         = $('aiModalDelete');
const aiModalTest           = $('aiModalTest');
const aiModalCancel         = $('aiModalCancel');
const aiModalSave           = $('aiModalSave');
const codeAreaEl            = $('codeArea');

// 资源管理
const menuAssetManager      = $('menuAssetManager');
const assetManagerMask      = $('assetManagerMask');
const assetListEl           = $('assetListEl');
const assetImportBtn        = $('assetImportBtn');
const assetUrlBtn           = $('assetUrlBtn');
const assetManagerClose     = $('assetManagerClose');
const assetFileInput        = $('assetFileInput');
const assetUsageBar         = $('assetUsageBar');
const assetClearSelectedBtn = $('assetClearSelectedBtn');

/* ---------- 4. 状态变量 ---------- */
let currentSvg   = null;
let lastGoodCode = null;
let renderTimer  = null;
let draftTimer   = null;
let pasteTimer   = null;

let previewScale = 1;
let previewPanX  = 0;
let previewPanY  = 0;
let isPerfMode   = false;

let exportState  = null;
let isWrapMode   = false;

let splitState = 'default';
let splitRatio = 0.8;

let highlightCurrentLineEnabled = true;
let isFitMode = true;

let insertImgFile = null;
let insertImgDataUrl = '';
let insertImgNaturalW = 0;
let insertImgNaturalH = 0;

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

/* ---------- 5. 资源格式兼容（含勾选字段） ---------- */
function getAssetBase64(id) {
  const v = imageAssets.get(id);
  if (!v) return null;
  return typeof v === 'string' ? v : (v.base64 || null);
}
function getAssetName(id) {
  const v = imageAssets.get(id);
  if (!v || typeof v === 'string') return id.replace(/^asset:\/\//, '');
  return v.name || id.replace(/^asset:\/\//, '');
}
function getAssetMeta(id) {
  const v = imageAssets.get(id);
  if (!v || typeof v === 'string') return null;
  if (!v.width || !v.height) return null;
  return { width: v.width, height: v.height };
}

// [勾选功能] 增加 selected 参数，未传时保留原值
function setAsset(id, base64, name, width, height, selected) {
  const existing = imageAssets.get(id);
  const existingSelected = (existing && typeof existing === 'object') ? !!existing.selected : false;
  imageAssets.set(id, {
    name: name || id.replace(/^asset:\/\//, ''),
    base64: base64,
    width: width || 0,
    height: height || 0,
    selected: selected !== undefined ? !!selected : existingSelected
  });
}

// [勾选功能] 读取选中状态
function getAssetSelected(id) {
  const v = imageAssets.get(id);
  if (!v || typeof v === 'string') return false;
  return !!v.selected;
}

// [问题5] 只解析代码中实际引用的 id，避免全表遍历
function resolveAssets(code) {
  if (!code || !code.includes('asset://')) return code;
  const used = new Set();
  const re = /asset:\/\/[a-zA-Z0-9_]+/g;
  let m;
  while ((m = re.exec(code))) used.add(m[0]);
  let res = code;
  for (const id of used) {
    const base64 = getAssetBase64(id);
    if (base64) res = res.split(id).join(base64);
  }
  return res;
}

/* ---------- 6. 错误提示 ---------- */
const errorEl = document.createElement('div');
errorEl.className = 'error';
errorEl.hidden = true;
errorEl.setAttribute('role', 'alert');
previewWrap.appendChild(errorEl);

function showError(msg, options) {
  if (msg) {
    errorEl.textContent = msg;
    if (options && options.showFix) {
      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'error__fix';
      fixBtn.textContent = '✨ 让AI修复';
      fixBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleAIFix(msg);
      });
      errorEl.appendChild(fixBtn);
    }
    errorEl.hidden = false;
    warningBar.hidden = true;
  } else {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }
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
  [menuCopySvg, menuSavePng, menuSaveSvg].forEach(b => b.disabled = !ok);
}

/* ---------- 7. SVG 解析与序列化 ---------- */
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
  sanitize(root);
  ensureNamespaces(root);
  return root;
}

function extractErrorLine(text) {
  let m = text.match(/line\s+(\d+)/i);
  if (m) return { line: parseInt(m[1], 10) };
  m = text.match(/Line Number[:\s]+(\d+)/i);
  if (m) return { line: parseInt(m[1], 10) };
  return null;
}

function sanitize(root) {
  const DANGEROUS = new Set(['script', 'iframe', 'object', 'embed', 'meta', 'link']);
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
  const toRemove = [];
  nodes.forEach(el => {
    const tag = (el.nodeName || '').toLowerCase();
    if (DANGEROUS.has(tag)) { toRemove.push(el); return; }
    if (!el.attributes) return;
    Array.from(el.attributes).forEach(attr => {
      const name = attr.name.toLowerCase();
      const value = (attr.value || '').trim().toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(attr.name);
      else if ((name === 'href' || name === 'xlink:href' || name === 'src') && value.startsWith('javascript:'))
        el.removeAttribute(attr.name);
    });
  });
  toRemove.forEach(el => { try { el.remove(); } catch(_) {} });
}

function ensureNamespaces(root) {
  if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  let usesXlink = false;
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of nodes) {
    if (!el.attributes) continue;
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.toLowerCase().startsWith('xlink:')) { usesXlink = true; break; }
    }
    if (usesXlink) break;
  }
  if (usesXlink && !root.getAttribute('xmlns:xlink'))
    root.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
}

const RESOURCE_TAGS = ['image', 'use', 'feimage'];
function detectExternalRefs(root) {
  const refs = [];
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of nodes) {
    const tag = el.nodeName.toLowerCase();
    if (!RESOURCE_TAGS.includes(tag)) continue;
    const href = el.getAttribute('href') || el.getAttribute('xlink:href');
    if (!href) continue;
    const v = href.trim();
    if (!v || v.startsWith('data:') || v.startsWith('asset://') || v.startsWith('#')) continue;
    refs.push(v);
    if (refs.length >= 3) break;
  }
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
  const w = parseLength(svg.getAttribute('width'));
  const h = parseLength(svg.getAttribute('height'));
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
    clone.setAttribute('width',  String(width));
    clone.setAttribute('height', String(height));
  }
  if (scaleViewBox) {
    const vb = clone.getAttribute('viewBox');
    if (vb) {
      const p = vb.trim().split(/[\s,]+/).map(Number);
      if (p.length === 4 && p[2] > 0 && p[3] > 0) {
        const ratio = (width != null && height != null) ? Math.min(width / p[2], height / p[3]) : 1;
        clone.setAttribute('viewBox', [p[0], p[1], p[2] * ratio, p[3] * ratio].join(' '));
      }
    }
  }
  let xml = new XMLSerializer().serializeToString(clone);
  if (!/^\s*<\?xml/.test(xml)) xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
  return xml;
}

/* ---------- 8. 预览渲染器 ---------- */
const shadow = previewHost.attachShadow({ mode: 'open' });
shadow.innerHTML = `
  <style>
    :host { display: block; width: 100%; height: 100%; }
    .stage {
      position: relative; width: 100%; height: 100%; overflow: hidden; background: #ffffff;
    }
    .stage.bg-checker {
      background-color: #f8fafc;
      background-image:
        linear-gradient(45deg, #e2e8f0 25%, transparent 25%),
        linear-gradient(-45deg, #e2e8f0 25%, transparent 25%),
        linear-gradient(45deg, transparent 75%, #e2e8f0 75%),
        linear-gradient(-45deg, transparent 75%, #e2e8f0 75%);
      background-size: 16px 16px;
      background-position: 0 0, 0 8px, 8px -8px, -8px 0;
    }
    .stage.bg-white { background: #ffffff; }
    .stage.bg-dark  { background: #0f172a; }
    .canvas {
      position: absolute; left: 50%; top: 50%;
      transform-origin: center center; will-change: transform; transition: opacity .2s;
    }
    .canvas > * { display: block; }
    .canvas a, .canvas a * { pointer-events: none; cursor: default; }
    .stage.is-stale .canvas { opacity: 0.35; }
  </style>
  <div class="stage bg-checker">
    <div class="canvas"></div>
  </div>
`;
const stageEl  = shadow.querySelector('.stage');
const canvasEl = shadow.querySelector('.canvas');

class DomRenderer {
  constructor() { this.host = null; this.type = 'dom'; }
  getType() { return this.type; }
  async mount(hostEl, svgRoot, size) {
    this.host = hostEl;
    const node = document.importNode(svgRoot, true);
    node.setAttribute('width',  String(Math.round(size.width)));
    node.setAttribute('height', String(Math.round(size.height)));
    hostEl.replaceChildren(node);
  }
  unmount() { if (this.host) this.host.replaceChildren(); }
  destroy() { this.unmount(); this.host = null; }
  async exportBlob({ markup, width, height, format, whiteBg }) {
    return canvas2dExportBlob(markup, width, height, format, whiteBg);
  }
}

async function canvas2dExportBlob(markup, width, height, format, whiteBg) {
  const isJpg = format === 'jpg';
  const needWhite = isJpg || whiteBg;
  const mime = isJpg ? 'image/jpeg' : `image/${format}`;
  const quality = (format === 'png') ? undefined : 0.92;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法创建 canvas 上下文');
  if (needWhite) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
  const blobUrl = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  const img = new Image();
  try {
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG 无法渲染为图像，可能引用了外部资源'));
      img.src = blobUrl;
    });
    ctx.drawImage(img, 0, 0, width, height);
    // [问题11] 删除无意义的 toDataURL 调用
  } catch(err) {
    if (err.name === 'SecurityError') throw new Error('跨域资源导致画布污染，浏览器禁止导出。请将图片内嵌或使用本地图片。');
    throw err;
  } finally { URL.revokeObjectURL(blobUrl); }
  const blob = await new Promise(res => canvas.toBlob(res, mime, quality));
  if (!blob) throw new Error('图像生成失败');
  return blob;
}

const domRenderer = new DomRenderer();

function applyPreviewTransform() {
  if (!currentSvg) return;
  const s = previewScale;
  canvasEl.style.transformOrigin = 'center center';
  canvasEl.style.transform = `translate(calc(-50% + ${previewPanX}px), calc(-50% + ${previewPanY}px)) scale(${s})`;
  zoomLabel.textContent = Math.round(s * 100) + '%';
}
function fitToView() {
  if (!currentSvg) return;
  const size = getSize(currentSvg);
  const rect = getPreviewRect();
  const pad = 40;
  const s = Math.min((rect.width - pad) / size.width, (rect.height - pad) / size.height, 1);
  previewScale = clamp(s, 0.05, 20);
  previewPanX = 0; previewPanY = 0;
  isFitMode = true;
  applyPreviewTransform();
}
function updateBadge(width, height) {
  badge.textContent = `${Math.round(width)} × ${Math.round(height)}`;
  if (isPerfMode) {
    badge.textContent += ' (性能模式)';
    badge.classList.add('badge--perf');
  } else {
    badge.classList.remove('badge--perf');
  }
  badge.hidden = false;
}

async function renderPreview() {
  const code = codeEl.value;
  if (!code.trim()) {
    currentSvg = null; lastGoodCode = null;
    domRenderer.destroy();
    showError(''); hideWarning();
    badge.hidden = true;
    stageEl.classList.remove('is-stale');
    updateButtons();
    return;
  }
  if (code === lastGoodCode) {
    showError(''); stageEl.classList.remove('is-stale');
    return;
  }

  const realCode = resolveAssets(code);
  let svg;
  try { svg = parseSVG(realCode); }
  catch (err) {
    showError(err.message || 'SVG 解析失败', { showFix: true });
    locateErrorInEditor(err.message);
    stageEl.classList.add('is-stale');
    return;
  }
  showError(''); stageEl.classList.remove('is-stale');
  currentSvg = svg;
  lastGoodCode = code;

  const refs = detectExternalRefs(svg);
  if (refs.length > 0) {
    const first = refs[0];
    const shown = first.length > 50 ? first.slice(0, 50) + '…' : first;
    const more = refs.length > 1 ? ` 等 ${refs.length} 处` : '';
    showWarning(`检测到外部引用：${shown}${more}，导出 PNG 可能失败`);
  } else { hideWarning(); }

  const size = getSize(svg);
  try {
    await domRenderer.mount(canvasEl, svg, size);
  } catch (err) {
    console.error(err);
    showToast('预览渲染失败：' + (err.message || '未知错误'));
    return;
  }
  updateBadge(size.width, size.height);
  fitToView();
  updateButtons();
}

function locateErrorInEditor(msg) {
  const m = msg.match(/第\s*(\d+)\s*行/);
  if (!m) return;
  const lineNo = parseInt(m[1], 10);
  if (!lineNo) return;
  const lines = codeEl.value.split('\n');
  let offset = 0;
  for (let i = 0; i < lineNo - 1 && i < lines.length; i++) offset += lines[i].length + 1;
  const lineHeight = parseFloat(getComputedStyle(codeEl).lineHeight) || 20;
  const padTop = parseFloat(getComputedStyle(codeEl).paddingTop) || 0;
  codeEl.scrollTop = Math.max(0, (lineNo - 2) * lineHeight - codeEl.clientHeight / 3 + padTop);
  syncScroll();
  try { codeEl.setSelectionRange(offset, offset + (lines[lineNo - 1] || '').length); } catch(_) {}
}

// [P1] 支持立即渲染（失焦场景），输入中防抖拉长至 400ms
function schedulePreviewRender(immediate) {
  clearTimeout(renderTimer);
  if (immediate) { renderPreview(); return; }
  const delay = isPerfMode ? 800 : 400;
  renderTimer = setTimeout(renderPreview, delay);
}

/* ---------- 9. 导出 ---------- */
function isIOSLike() {
  if (navigator.userAgentData) return navigator.userAgentData.platform === 'iOS';
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isIPadOS = navigator.maxTouchPoints > 2 && /Macintosh/.test(navigator.userAgent);
  return isAppleMobile || isIPadOS;
}
async function saveWithFilePicker(blob, filename) {
  const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : blob.type === 'image/svg+xml' ? 'svg' : 'png';
  const types = [{ description: 'File', accept: { [blob.type]: ['.' + ext] } }];
  const handle = await window.showSaveFilePicker({ suggestedName: filename, types });
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
  showToast('已保存');
}
function fallbackDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function downloadBlob(blob, filename) {
  const file = new File([blob], filename, { type: blob.type });
  if (isIOSLike() && navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file] }).catch(err => {
      if (err && (err.name === 'AbortError' || err.name === 'InvalidStateError')) return;
      showToast('分享失败：' + ((err && err.message) || '请长按预览图另存'));
    });
    return;
  }
  if (window.showSaveFilePicker && !isIOSLike()) {
    saveWithFilePicker(blob, filename).catch(err => {
      if (err && err.name === 'AbortError') return;
      fallbackDownload(blob, filename);
    });
    return;
  }
  fallbackDownload(blob, filename);
}
function exportSVG(width, height, scaleViewBox) {
  if (!currentSvg) return;
  try {
    const markup = serializeSVG(currentSvg, width, height, scaleViewBox);
    const blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
    downloadBlob(blob, `svg-${stamp()}.svg`);
    showToast(`SVG 已保存（${width} × ${height}）`);
  } catch (err) { showToast('SVG 保存失败：' + (err.message || '未知错误')); }
}
async function exportImage(width, height, format, whiteBg, scaleViewBox) {
  if (!currentSvg) return;
  try {
    const markup = serializeSVG(currentSvg, width, height, scaleViewBox);
    const blob = await domRenderer.exportBlob({ markup, width, height, format, whiteBg });
    const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/webp' ? 'webp' : 'png';
    downloadBlob(blob, `svg-${stamp()}.${ext}`);
    showToast(`${ext.toUpperCase()} 已保存（${width} × ${height}，${whiteBg ? '白底' : '透明'}）`);
  } catch (err) {
    showToast('图像导出失败：' + (err.message || '未知错误'));
  }
}
function openExportModal(format) {
  if (!currentSvg) return;
  const size = getSize(currentSvg);
  const ow = Math.round(size.width), oh = Math.round(size.height);
  exportState = { mode: format, originWidth: ow, originHeight: oh, lockRatio: true, hasViewBox: !!currentSvg.getAttribute('viewBox') };
  modalTitle.textContent = format === 'svg' ? '导出 SVG' : '导出图片';
  exportWInput.value = ow; exportHInput.value = oh;
  exportLock.textContent = '🔒'; exportLock.classList.add('is-locked'); exportLock.setAttribute('aria-pressed', 'true');

  const isSvg = format === 'svg';
  const hasFO = !isSvg && !!currentSvg.querySelector('foreignObject');
  const refs = !isSvg ? detectExternalRefs(currentSvg) : [];
  if (hasFO) {
    exportHint.textContent = '此 SVG 包含 <foreignObject>，部分浏览器/环境导出可能不完整。'; exportHint.hidden = false;
  } else if (refs.length > 0) {
    exportHint.textContent = '此 SVG 包含外链图片，若未开启 CORS 跨域，导出可能失败。'; exportHint.hidden = false;
  } else if (!exportState.hasViewBox) {
    exportHint.textContent = '此 SVG 没有 viewBox，修改尺寸可能导致内容被裁切或留白。'; exportHint.hidden = false;
  } else exportHint.hidden = true;

  formatScaleRow.hidden = isSvg;
  exportScale.value = '1';

  Array.from(exportScale.options).forEach(opt => {
    const scale = parseInt(opt.value, 10);
    opt.disabled = (ow * scale > MAX_SIDE) || (oh * scale > MAX_SIDE);
  });

  if (!isSvg && format === 'png') exportFormat.value = 'png';
  const isJpg = !isSvg && exportFormat.value === 'jpg';
  bgRow.hidden = isSvg || isJpg;
  exportWhiteBg.checked = false;
  viewBoxRow.hidden = !(exportState.hasViewBox && !isSvg);
  exportScaleViewBox.checked = false;
  exportConfirm.textContent = isIOSLike() ? '保存 / 分享' : '导出';
  modalSubtitle.textContent = isIOSLike() ? '设置尺寸后点击保存，在系统分享面板中选择“存储到照片”或“存储到文件”' : (isSvg ? '设置输出尺寸，点击导出即可保存' : '选择格式与尺寸，点击导出即可保存');
  modalMask.hidden = false;
  if (window.matchMedia('(hover: hover)').matches) { exportWInput.focus(); exportWInput.select(); }
}
function closeExportModal() { modalMask.hidden = true; exportState = null; }
function syncHeightFromWidth() {
  if (!exportState || !exportState.lockRatio) return;
  const w = parseInt(exportWInput.value, 10);
  if (w > 0) {
    const ratio = exportState.originWidth / exportState.originHeight;
    exportHInput.value = Math.max(1, Math.round(w / ratio));
  }
}
function syncWidthFromHeight() {
  if (!exportState || !exportState.lockRatio) return;
  const h = parseInt(exportHInput.value, 10);
  if (h > 0) {
    const ratio = exportState.originWidth / exportState.originHeight;
    exportWInput.value = Math.max(1, Math.round(h * ratio));
  }
}
function confirmExport() {
  if (!exportState) return;
  const w = parseInt(exportWInput.value, 10);
  const h = parseInt(exportHInput.value, 10);
  if (!w || !h || w <= 0 || h <= 0 || !isFinite(w) || !isFinite(h)) { showToast('请输入有效的宽度和高度'); return; }
  if (w > MAX_SIDE || h > MAX_SIDE) { showToast(`单边尺寸不能超过 ${MAX_SIDE}px`); return; }
  const mode = exportState.mode;
  const format = mode === 'svg' ? 'svg' : exportFormat.value;
  const isJpg = format === 'jpg';
  const whiteBg = isJpg || exportWhiteBg.checked;
  const scaleVB = !viewBoxRow.hidden && exportScaleViewBox.checked;
  closeExportModal();
  if (mode === 'svg') exportSVG(w, h, scaleVB);
  else exportImage(w, h, format, whiteBg, scaleVB);
}

/* ---------- 10. 分割器 ---------- */
function setFlex(el, grow, basis, minH) {
  el.style.flexGrow = String(grow);
  el.style.flexShrink = '1';
  el.style.flexBasis = basis || '0';
  el.style.minHeight = (minH || 0) + 'px';
}
let splitViewRafId = 0;
function scheduleApplyViewAfterSplit() {
  if (splitViewRafId) return;
  splitViewRafId = requestAnimationFrame(() => {
    splitViewRafId = 0;
    invalidatePreviewRect();
    if (currentSvg) applyPreviewTransform();
  });
}

// [P5] rAF 节流
let applySplitRafId = 0;
function applySplit() {
  if (applySplitRafId) return;
  applySplitRafId = requestAnimationFrame(() => {
    applySplitRafId = 0;
    if (splitState === 'preview-max') {
      setFlex(previewWrap, 100, '0', 0);
      setFlex(editorEl, 0, '0', 0);
    } else if (splitState === 'code-max') {
      setFlex(previewWrap, 0, '0', 0);
      setFlex(editorEl, 100, '0', 0);
    } else {
      setFlex(previewWrap, splitRatio * 100, '0', 0);
      setFlex(editorEl, (1 - splitRatio) * 100, '0', 0);
    }
    scheduleApplyViewAfterSplit();
  });
}
let isSplitting = false;
let pointerCaptured = false;
let splitHasMoved = false;
let splitStartY = 0, splitStartH = 0;
let pendingSnapState = null;
let lastSplitDownTime = 0;
let lastSplitDownY = 0;
const DBLCLICK_INTERVAL = 350;
const DBLCLICK_DISTANCE = 10;

function getPreviewHeight() { return previewWrap.getBoundingClientRect().height; }
function onSplitterPointerDown(e) {
  if (e.target.closest('.tool-btn') || e.target.closest('.dropdown')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;

  const now = Date.now();
  if (now - lastSplitDownTime < DBLCLICK_INTERVAL && Math.abs(e.clientY - lastSplitDownY) < DBLCLICK_DISTANCE) {
    lastSplitDownTime = 0; lastSplitDownY = 0; isSplitting = false;
    if (pointerCaptured) { try { splitterEl.releasePointerCapture(e.pointerId); } catch(_) {} pointerCaptured = false; }
    resetSplitToDefault(); return;
  }
  lastSplitDownTime = now; lastSplitDownY = e.clientY;
  isSplitting = true; splitHasMoved = false; pendingSnapState = null;
  splitStartY = e.clientY; splitStartH = getPreviewHeight();
  try { splitterEl.setPointerCapture(e.pointerId); } catch(_) {}
  pointerCaptured = true;
  document.body.style.cursor = 'ns-resize'; document.body.style.userSelect = 'none';
}
function onSplitterPointerMove(e) {
  if (!isSplitting) return;
  const delta = e.clientY - splitStartY;
  if (!splitHasMoved && Math.abs(delta) < 3) return;
  splitHasMoved = true;
  const appRect = appEl.getBoundingClientRect();
  const splitterH = splitterEl.getBoundingClientRect().height;
  const totalH = appRect.height - splitterH;
  if (totalH <= 0) return;

  const SNAP_THRESHOLD = 10;
  const rawPreviewH = splitStartH + delta;
  const snapToCode    = rawPreviewH <= SNAP_THRESHOLD;
  const snapToPreview = (totalH - rawPreviewH) <= SNAP_THRESHOLD;

  pendingSnapState = snapToCode ? 'code-max' : snapToPreview ? 'preview-max' : null;

  if (snapToPreview) {
    splitState = 'preview-max';
    splitterGrips.forEach(g => { g.classList.toggle('is-snap-preview', true); g.classList.toggle('is-snap-code', false); });
    applySplit(); return;
  }
  if (snapToCode) {
    splitState = 'code-max';
    splitterGrips.forEach(g => { g.classList.toggle('is-snap-preview', false); g.classList.toggle('is-snap-code', true); });
    applySplit(); return;
  }
  const ratio = clamp(rawPreviewH / totalH, 0, 1);
  splitRatio = ratio; splitState = 'default';
  splitterGrips.forEach(g => { g.classList.remove('is-snap-preview', 'is-snap-code'); });
  applySplit();
}
function onSplitterPointerUp(e) {
  if (!isSplitting) return;
  isSplitting = false;
  if (pointerCaptured) { try { splitterEl.releasePointerCapture(e.pointerId); } catch(_) {} pointerCaptured = false; }
  document.body.style.cursor = ''; document.body.style.userSelect = '';
  splitterGrips.forEach(g => { g.classList.remove('is-snap-preview', 'is-snap-code'); });

  if (splitHasMoved) {
    lastSplitDownTime = 0; lastSplitDownY = 0; splitHasMoved = false;
    const snap = pendingSnapState; pendingSnapState = null;
    if (snap === 'code-max') { splitState = 'code-max'; applySplit(); }
    else if (snap === 'preview-max') { splitState = 'preview-max'; applySplit(); }
    else { splitState = 'default'; applySplit(); }
    return;
  }
  splitHasMoved = false;
}
function resetSplitToDefault() {
  const wasMax = splitState !== 'default';
  splitState = 'default'; splitRatio = 0.8;
  applySplit();
  if (wasMax && currentSvg) {
    // [P5] 双 rAF 确保在 applySplit 完成后再 fitToView
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { invalidatePreviewRect(); fitToView(); });
    });
  }
}

/* ---------- 11. 编辑器高亮与同步 ---------- */
function syncScroll() {
  const top = codeEl.scrollTop, left = codeEl.scrollLeft;
  highlightEl.scrollTop = top; highlightEl.scrollLeft = left; gutterEl.scrollTop = top;
}
let lastGutterCount = 0;
function renderGutter(lineCount) {
  if (lineCount === lastGutterCount) return;
  if (lineCount > lastGutterCount) {
    const frag = document.createDocumentFragment();
    for (let i = lastGutterCount + 1; i <= lineCount; i++) {
      const d = document.createElement('div');
      d.className = 'gutter-line'; d.textContent = i;
      frag.appendChild(d);
    }
    gutterEl.appendChild(frag);
  } else {
    while (gutterEl.childElementCount > lineCount) gutterEl.removeChild(gutterEl.lastElementChild);
  }
  lastGutterCount = lineCount;
  const digits = String(lineCount).length;
  gutterEl.style.minWidth = `calc(${digits}ch + 18px)`;
}

let lineResizeObserver = null;
function observeLinesForWrap() {
  if (!lineResizeObserver) {
    lineResizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const el = entry.target;
        const idx = Number(el.dataset.idx);
        const gl = gutterEl.children[idx];
        if (gl && gl.classList.contains('gutter-line')) {
          const h = Math.round(entry.contentRect.height);
          if (gl.style.height !== h + 'px') gl.style.height = h + 'px';
        }
      }
    });
  }
  lineResizeObserver.disconnect();
  if (!isWrapMode) return;
  const els = highlightCode.querySelectorAll('.line');
  if (els.length > 500) return;
  els.forEach((el, i) => {
    el.dataset.idx = String(i);
    lineResizeObserver.observe(el);
  });
}

function splitHighlightByLines(html) {
  const result = []; let current = ''; const stack = []; let i = 0;
  while (i < html.length) {
    const ch = html[i];
    if (ch === '<') {
      const end = html.indexOf('>', i);
      if (end === -1) { current += html.slice(i); break; }
      const tag = html.slice(i, end + 1);
      current += tag;
      if (tag.startsWith('</')) stack.pop(); else stack.push(tag);
      i = end + 1;
    } else if (ch === '\n') {
      let closing = '';
      for (let k = stack.length - 1; k >= 0; k--) closing += '</span>';
      result.push(current + closing);
      current = stack.join('');
      i++;
    } else { current += ch; i++; }
  }
  if (current || result.length === 0) {
    let closing = '';
    for (let k = stack.length - 1; k >= 0; k--) closing += '</span>';
    result.push(current + closing);
  }
  return result;
}

let lineNodes = [];
let lastLineHtmls = [];
let currentLineEl = null;

function updateCurrentLineHighlight() {
  if (!highlightCurrentLineEnabled || isPerfMode) {
    if (currentLineEl) currentLineEl.classList.remove('current');
    currentLineEl = null;
    highlightCode.querySelectorAll('.line.current').forEach(el => el.classList.remove('current'));
    return;
  }
  const text = codeEl.value;
  const pos = codeEl.selectionStart;
  const lineNo = text.slice(0, pos).split('\n').length;
  const target = lineNodes[lineNo - 1] || null;
  if (target === currentLineEl) return;
  if (currentLineEl) currentLineEl.classList.remove('current');
  if (target) target.classList.add('current');
  currentLineEl = target;
}

// [P3] 记录上一次完整渲染的代码
let lastRenderedCode = null;

function canIncrementalRender(startLine, lines) {
  if (startLine < 20) return false;
  const headCode = lines.slice(0, startLine).join('\n');
  const openStyle = (headCode.match(/<style[^>]*>/g) || []).length;
  const closeStyle = (headCode.match(/<\/style>/g) || []).length;
  if (openStyle > closeStyle) return false;
  const openCDATA = (headCode.match(/<!\[CDATA\[/g) || []).length;
  const closeCDATA = (headCode.match(/\]\]>/g) || []).length;
  if (openCDATA > closeCDATA) return false;
  const openComment = (headCode.match(/<!--/g) || []).length;
  const closeComment = (headCode.match(/-->/g) || []).length;
  if (openComment > closeComment) return false;
  return true;
}

function renderEditor() {
  const code = codeEl.value;
  const lineCount = code.split('\n').length;
  renderGutter(lineCount);

  if (lineCount > 3000) {
    isPerfMode = true;
    highlightCode.textContent = code;
    lineNodes = [];
    lastLineHtmls = [];
    lastRenderedCode = code;
    observeLinesForWrap();
    syncScroll();
    if (currentSvg) updateBadge(getSize(currentSvg).width, getSize(currentSvg).height);
    return;
  } else {
    if (isPerfMode) {
      isPerfMode = false;
      if (currentSvg) updateBadge(getSize(currentSvg).width, getSize(currentSvg).height);
    }
  }

  const lines = code.split('\n');

  if (lastRenderedCode === code) {
    updateCurrentLineHighlight();
    syncScroll();
    return;
  }

  let startLine = 0;
  if (lastRenderedCode !== null && lastRenderedCode !== code) {
    const minLen = Math.min(lastRenderedCode.length, code.length);
    let prefixLen = 0;
    while (prefixLen < minLen && lastRenderedCode[prefixLen] === code[prefixLen]) prefixLen++;
    if (prefixLen > 0) {
      startLine = (code.slice(0, prefixLen).match(/\n/g) || []).length;
    }
  }

  const canInc = lastRenderedCode !== null && canIncrementalRender(startLine, lines) && lineNodes.length > 0;

  if (canInc) {
    const tailCode = lines.slice(startLine).join('\n');
    const tailLineHtmls = splitHighlightByLines(highlightXML(tailCode));
    while (tailLineHtmls.length < lineCount - startLine) tailLineHtmls.push('');

    for (let i = startLine; i < lineCount; i++) {
      const newHtml = tailLineHtmls[i - startLine] || '';
      if (i < lineNodes.length) {
        if (lastLineHtmls[i] !== newHtml) lineNodes[i].innerHTML = newHtml;
      } else {
        const sp = document.createElement('span');
        sp.className = 'line';
        sp.innerHTML = newHtml;
        highlightCode.appendChild(sp);
        lineNodes.push(sp);
      }
    }
    while (lineNodes.length > lineCount) {
      highlightCode.removeChild(lineNodes[lineNodes.length - 1]);
      lineNodes.pop();
    }
    lastLineHtmls = lastLineHtmls.slice(0, startLine).concat(tailLineHtmls);
  } else {
    const lineHtmls = splitHighlightByLines(highlightXML(code));
    while (lineHtmls.length < lineCount) lineHtmls.push('');

    const newLen = lineHtmls.length;
    const oldLen = lineNodes.length;
    const minLen = Math.min(newLen, oldLen);

    for (let i = 0; i < minLen; i++) {
      if (lastLineHtmls[i] !== lineHtmls[i]) lineNodes[i].innerHTML = lineHtmls[i] || '';
    }
    for (let i = oldLen; i < newLen; i++) {
      const sp = document.createElement('span');
      sp.className = 'line';
      sp.innerHTML = lineHtmls[i] || '';
      highlightCode.appendChild(sp);
      lineNodes.push(sp);
    }
    for (let i = newLen; i < oldLen; i++) highlightCode.removeChild(lineNodes[i]);
    lineNodes.length = newLen;
    lastLineHtmls = lineHtmls;
  }

  lastRenderedCode = code;
  updateCurrentLineHighlight();
  observeLinesForWrap();
  syncScroll();
}
let renderEditorRafId = 0;
function scheduleRenderEditor() {
  if (renderEditorRafId) return;
  renderEditorRafId = requestAnimationFrame(() => { renderEditorRafId = 0; renderEditor(); });
}

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function highlightTag(tag) {
  const m = tag.match(/^(<\/?)([A-Za-z_][\w\-:.]*)([\s\S]*?)(\/?>)$/);
  if (!m) return esc(tag);
  const [, open, name, attrs, close] = m;
  return esc(open) + '<span class="tok-tag">' + esc(name) + '</span>' + highlightAttrs(attrs) + esc(close);
}
function highlightAttrs(attrs) {
  if (!attrs) return '';
  let out = '', i = 0;
  const len = attrs.length;
  while (i < len) {
    const c = attrs[i];
    if (c === '"' || c === "'") {
      const quote = c;
      const end = attrs.indexOf(quote, i + 1);
      const stop = end === -1 ? len : end + 1;
      out += '<span class="tok-string">' + esc(attrs.slice(i, stop)) + '</span>';
      i = stop;
    } else if (/[A-Za-z_:]/.test(c)) {
      let j = i;
      while (j < len && /[\w\-:.]/.test(attrs[j])) j++;
      out += '<span class="tok-attr">' + esc(attrs.slice(i, j)) + '</span>';
      i = j;
    } else { out += esc(c); i++; }
  }
  return out;
}
function highlightXML(code) {
  let out = '', i = 0;
  const len = code.length;
  while (i < len) {
    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4);
      const stop = end === -1 ? len : end + 3;
      out += '<span class="tok-comment">' + esc(code.slice(i, stop)) + '</span>';
      i = stop; continue;
    }
    if (code.startsWith('<![CDATA[', i)) {
      const end = code.indexOf(']]>', i + 9);
      const stop = end === -1 ? len : end + 3;
      out += '<span class="tok-cdata">' + esc(code.slice(i, stop)) + '</span>';
      i = stop; continue;
    }
    if (code.startsWith('<?', i)) {
      const end = code.indexOf('?>', i + 2);
      const stop = end === -1 ? len : end + 2;
      out += '<span class="tok-pi">' + esc(code.slice(i, stop)) + '</span>';
      i = stop; continue;
    }
    if (code.startsWith('<!', i)) {
      const end = code.indexOf('>', i + 2);
      const stop = end === -1 ? len : end + 1;
      out += '<span class="tok-doctype">' + esc(code.slice(i, stop)) + '</span>';
      i = stop; continue;
    }
    if (code[i] === '<') {
      const end = findTagEnd(code, i + 1);
      const stop = end === -1 ? len : end + 1;
      out += highlightTag(code.slice(i, stop));
      i = stop; continue;
    }
    let next = i;
    while (next < len && code[next] !== '<') next++;
    out += esc(code.slice(i, next));
    i = next;
  }
  return out;
}

/* ---------- 12. 格式化 ---------- */
function findMatchingClose(xml, startTagIndex, name) {
  const openEnd = findTagEnd(xml, startTagIndex + 1);
  if (openEnd === -1) return -1;
  let i = openEnd + 1;
  let nest = 0;
  const lower = name.toLowerCase();
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    if (lt === -1) return -1;
    if (xml.startsWith('<!--', lt)) {
      const c = xml.indexOf('-->', lt + 4);
      if (c === -1) return -1;
      i = c + 3; continue;
    }
    if (xml.startsWith('<![CDATA[', lt)) {
      const c = xml.indexOf(']]>', lt + 9);
      if (c === -1) return -1;
      i = c + 3; continue;
    }
    if (xml.startsWith('<?', lt)) {
      const c = xml.indexOf('?>', lt + 2);
      if (c === -1) return -1;
      i = c + 2; continue;
    }
    const end = findTagEnd(xml, lt + 1);
    if (end === -1) return -1;
    const t = xml.slice(lt, end + 1);
    if (t.startsWith('</')) {
      const cn = t.slice(2, -1).trim().toLowerCase();
      if (cn === lower) {
        if (nest === 0) return end + 1;
        nest--;
      }
    } else if (!t.endsWith('/>')) {
      const m = t.match(/^<([^\s>\/]+)/);
      if (m && m[1].toLowerCase() === lower) nest++;
    }
    i = end + 1;
  }
  return -1;
}
function formatXML(xml) {
  const tokens = []; let i = 0;
  const len = xml.length; const stack = [];
  const SENSITIVE = new Set(['text','tspan','style','script','desc','title','foreignobject']);
  while (i < len) {
    if (xml.startsWith('<!--', i)) {
      const end = xml.indexOf('-->', i + 4);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ type: 'meta', value: xml.slice(i, stop) }); i = stop;
    } else if (xml.startsWith('<![CDATA[', i)) {
      const end = xml.indexOf(']]>', i + 9);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ type: 'meta', value: xml.slice(i, stop) }); i = stop;
    } else if (xml.startsWith('<?', i)) {
      const end = xml.indexOf('?>', i + 2);
      const stop = end === -1 ? len : end + 2;
      tokens.push({ type: 'meta', value: xml.slice(i, stop) }); i = stop;
    } else if (xml.startsWith('<!', i)) {
      const end = xml.indexOf('>', i + 2);
      const stop = end === -1 ? len : end + 1;
      tokens.push({ type: 'meta', value: xml.slice(i, stop) }); i = stop;
    } else if (xml[i] === '<') {
      const end = findTagEnd(xml, i + 1);
      const stop = end === -1 ? len : end + 1;
      const tag = xml.slice(i, stop);
      const m = tag.match(/^<([^\s>\/]+)/);
      const name = m ? m[1] : '';
      if (!tag.startsWith('</') && !tag.endsWith('/>') && SENSITIVE.has(name.toLowerCase())) {
        const closeEnd = findMatchingClose(xml, i, name);
        if (closeEnd > 0) {
          tokens.push({ type: 'block', value: xml.slice(i, closeEnd) });
          i = closeEnd;
          continue;
        }
      }
      if (tag.startsWith('</')) { stack.pop(); tokens.push({ type: 'close', value: tag }); }
      else if (tag.endsWith('/>')) tokens.push({ type: 'self', value: tag });
      else {
        if (name) stack.push(name);
        tokens.push({ type: 'open', value: tag });
      }
      i = stop;
    } else {
      let next = i;
      while (next < len && xml[next] !== '<') next++;
      const text = xml.slice(i, next);
      if (text.trim()) tokens.push({ type: 'text', value: text });
      i = next;
    }
  }
  const INDENT = '  ';
  let out = ''; let depth = 0;
  for (let k = 0; k < tokens.length; k++) {
    const tok = tokens[k];
    if (tok.type === 'block') { out += INDENT.repeat(depth) + tok.value + '\n'; continue; }
    if (tok.type === 'open') {
      const next = tokens[k + 1], after = tokens[k + 2];
      if (next && next.type === 'text' && after && after.type === 'close') {
        const openName = tok.value.match(/^<([^\s>\/]+)/)?.[1];
        const closeName = after.value.match(/^<\/([^\s>]+)/)?.[1];
        if (openName && openName === closeName) { out += INDENT.repeat(depth) + tok.value + next.value + after.value + '\n'; k += 2; continue; }
      }
      out += INDENT.repeat(depth) + tok.value + '\n'; depth++;
    } else if (tok.type === 'close') {
      depth = Math.max(0, depth - 1);
      out += INDENT.repeat(depth) + tok.value + '\n';
    } else {
      out += INDENT.repeat(depth) + tok.value + '\n';
    }
  }
  return out.trimEnd();
}

/* ---------- 13. 草稿持久化 ---------- */
let draftWarned = false;
function saveDraftDebounced() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    try {
      localStorage.setItem(DRAFT_KEY, codeEl.value);
      const assetsObj = {};
      imageAssets.forEach((v, k) => { assetsObj[k] = v; });
      localStorage.setItem(DRAFT_ASSETS_KEY, JSON.stringify(assetsObj));
    } catch(e) {
      if (!draftWarned) {
        showToast('草稿过大，未能自动保存至本地，建议手动导出备份');
        draftWarned = true;
      }
    }
  }, 500);
}
function loadDraft() {
  try {
    const a = localStorage.getItem(DRAFT_ASSETS_KEY);
    if (a) {
      const assetsObj = JSON.parse(a);
      for (const k in assetsObj) {
        const v = assetsObj[k];
        if (typeof v === 'string') {
          imageAssets.set(k, {
            name: k.replace(/^asset:\/\//, ''),
            base64: v,
            width: 0,
            height: 0,
            selected: false
          });
        } else if (v && typeof v === 'object' && v.base64) {
          // [勾选功能] 规范化字段，保证 selected 一定存在
          imageAssets.set(k, {
            name: v.name || k.replace(/^asset:\/\//, ''),
            base64: v.base64,
            width: v.width || 0,
            height: v.height || 0,
            selected: !!v.selected
          });
        }
      }
    }
    const v = localStorage.getItem(DRAFT_KEY);
    if (typeof v === 'string' && v.trim()) return v;
  } catch(_) {}
  return null;
}

/* ---------- 14. 撤销/重做 ---------- */
let undoStack = [];
let undoIndex = -1;
let lastSnapshotTime = 0;

function recordSnapshot(force) {
  const text = codeEl.value;
  if (!force && undoIndex >= 0 && undoStack[undoIndex].text === text) return;
  const now = Date.now();
  const merge = !force && now - lastSnapshotTime < 400 && undoIndex === undoStack.length - 1 && undoIndex >= 0;
  if (merge) {
    undoStack[undoIndex] = { text, selStart: codeEl.selectionStart, selEnd: codeEl.selectionEnd };
  } else {
    if (undoIndex < undoStack.length - 1) undoStack = undoStack.slice(0, undoIndex + 1);
    undoStack.push({ text, selStart: codeEl.selectionStart, selEnd: codeEl.selectionEnd });
    undoIndex = undoStack.length - 1;
    // [P2] 根据文本长度动态调整步数上限
    const maxSteps = text.length > 500000 ? 30 : (text.length > 200000 ? 50 : 100);
    if (undoStack.length > maxSteps) { undoStack.shift(); undoIndex--; }
  }
  lastSnapshotTime = now;
  updateUndoRedoMenu();
}
function applySnapshot(s) {
  codeEl.value = s.text;
  try { codeEl.selectionStart = s.selStart; codeEl.selectionEnd = s.selEnd; } catch(_) {}
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); updateUndoRedoMenu();
}
function undo() {
  const cur = codeEl.value;
  if (undoIndex >= 0 && undoStack[undoIndex].text !== cur) recordSnapshot(true);
  if (undoIndex <= 0) { showToast('没有可撤销的操作'); return; }
  undoIndex--; applySnapshot(undoStack[undoIndex]);
  showToast('已撤销');
}
function redo() {
  const cur = codeEl.value;
  if (undoIndex >= 0 && undoIndex < undoStack.length - 1 && undoStack[undoIndex].text !== cur) recordSnapshot(true);
  if (undoIndex >= undoStack.length - 1) { showToast('没有可重做的操作'); return; }
  undoIndex++; applySnapshot(undoStack[undoIndex]);
  showToast('已重做');
}
function updateUndoRedoMenu() {
  btnUndo.disabled = undoIndex <= 0;
  btnRedo.disabled = undoIndex >= undoStack.length - 1;
}

/* ---------- 15. 文件载入 ---------- */
async function loadFile(file) {
  if (!file) return;
  const isSvg = /\.svg$/i.test(file.name) || file.type === 'image/svg+xml';
  if (!isSvg) { showToast('请选择 SVG 文件'); return; }
  if (file.size > MAX_FILE_SIZE) { showToast(`文件过大（${(file.size / 1024 / 1024).toFixed(1)}MB），上限 ${MAX_FILE_SIZE / 1024 / 1024}MB`); return; }
  try {
    let text = await file.text();
    text = text.replace(/^\uFEFF/, '');
    if (!text.trim()) { showToast('文件为空'); return; }
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const hasParseError = !!doc.querySelector('parsererror');
    codeEl.value = text;
    renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
    const lineCount = text.split('\n').length;
    const isSingleLine = (lineCount === 1 && text.length > 80);
    let msg;
    if (hasParseError) msg = `已载入 ${file.name}，但 SVG 解析失败，请检查语法`;
    else if (isSingleLine) msg = `已载入 ${file.name}（单行文件，可用「≡」格式化整理）`;
    else msg = `已载入：${file.name}`;
    showToast(msg);
  } catch (err) { showToast('读取失败：' + (err.message || '未知错误')); }
}

async function copySVGCode() {
  if (!currentSvg) return;
  const markup = serializeSVG(currentSvg);
  if (!markup) return;
  if (!navigator.clipboard || !navigator.clipboard.writeText) { showToast('当前环境不支持剪贴板（需要 HTTPS）'); return; }
  try {
    await navigator.clipboard.writeText(markup);
    showToast('SVG 代码已复制');
  } catch (err) { showToast('复制失败：' + (err.message || '权限被拒绝')); }
}

/* ---------- 16. 图片插入 ---------- */
function handleImageFile(file) {
  insertImgFile = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    insertImgDataUrl = e.target.result;
    const img = new Image();
    img.onload = () => {
      insertImgNaturalW = img.naturalWidth;
      insertImgNaturalH = img.naturalHeight;

      imgPreviewCanvas.style.display = 'block';
      imgPreviewImg.src = insertImgDataUrl;

      imgRatio.value = 'original';
      imgWInput.value = insertImgNaturalW;
      imgHInput.value = insertImgNaturalH;

      imgSizeRow.hidden = true;
      updateImagePreview();
      insertImageMask.hidden = false;
    };
    img.src = insertImgDataUrl;
  };
  reader.readAsDataURL(file);
}

function syncImgRatio() {
  const ratio = imgRatio.value;
  if (ratio === 'custom') {
    imgSizeRow.hidden = false;
  } else {
    imgSizeRow.hidden = true;
    if (ratio === 'original') {
      imgWInput.value = insertImgNaturalW;
      imgHInput.value = insertImgNaturalH;
    } else {
      const [w, h] = ratio.split(':').map(Number);
      const currentW = parseFloat(imgWInput.value) || insertImgNaturalW;
      imgWInput.value = currentW;
      imgHInput.value = Math.round(currentW * (h / w));
    }
  }
  updateImagePreview();
}

let isSyncingW = false, isSyncingH = false;

function updateImagePreview() {
  if (!insertImgDataUrl) return;
  const fill = document.querySelector('input[name="imgFill"]:checked').value;
  const shape = imgShape.value;
  const useMask = imgUseMask.checked;
  const w = parseFloat(imgWInput.value) || insertImgNaturalW;
  const h = parseFloat(imgHInput.value) || insertImgNaturalH;

  imgPreviewCanvas.style.aspectRatio = `${w} / ${h}`;
  imgPreviewImg.style.objectFit = fill === 'cover' ? 'cover' : 'contain';

  if (useMask) {
    if (shape === 'circle') imgPreviewCanvas.style.borderRadius = '50%';
    else if (shape === 'rounded') imgPreviewCanvas.style.borderRadius = '15%';
    else imgPreviewCanvas.style.borderRadius = '0';
  } else {
    imgPreviewCanvas.style.borderRadius = '0';
  }
}

async function compressImage(dataUrl, maxSide) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { naturalWidth: w, naturalHeight: h } = img;
      if (w <= maxSide && h <= maxSide) { resolve(dataUrl); return; }
      if (w > h) { h = Math.round(h * maxSide / w); w = maxSide; }
      else { w = Math.round(w * maxSide / h); h = maxSide; }

      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      try {
        const webpUrl = canvas.toDataURL('image/webp', 0.8);
        if (webpUrl.startsWith('data:image/webp')) resolve(webpUrl);
        else resolve(canvas.toDataURL('image/png'));
      } catch(e) {
        resolve(canvas.toDataURL('image/png'));
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/* ---------- 17. 预览缩放平移 ---------- */
function setPreviewBg(bg) {
  stageEl.className = 'stage bg-' + bg;
  bgBtns.forEach(b => b.classList.toggle('is-active', b.dataset.bg === bg));
}
function zoomAt(factor, localX, localY) {
  if (!currentSvg) return;
  const rect = getPreviewRect();
  const newScale = clamp(previewScale * factor, 0.05, 20);
  if (newScale === previewScale) return;
  const ratio = newScale / previewScale;
  const relX = localX - rect.width / 2 - previewPanX;
  const relY = localY - rect.height / 2 - previewPanY;
  previewPanX = localX - rect.width / 2 - relX * ratio;
  previewPanY = localY - rect.height / 2 - relY * ratio;
  previewScale = newScale;
  isFitMode = false;
  applyPreviewTransform();
}
function zoomByButton(factor) {
  if (!currentSvg) return;
  const rect = getPreviewRect();
  zoomAt(factor, rect.width / 2, rect.height / 2);
}

/* ---------- 18. 编辑器交互辅助 ---------- */
let lockedScrollTop = 0;
function scrollToSelection() {
  const idx = codeEl.selectionStart;
  const text = codeEl.value;
  const lineNo = text.slice(0, idx).split('\n').length;
  const lineHeight = parseFloat(getComputedStyle(codeEl).lineHeight) || 20;
  const padTop = parseFloat(getComputedStyle(codeEl).paddingTop) || 0;
  codeEl.scrollTop = Math.max(0, (lineNo - 1) * lineHeight - codeEl.clientHeight / 3 + padTop);
  syncScroll();
}

function handleTab(e) {
  const start = codeEl.selectionStart, end = codeEl.selectionEnd;
  const value = codeEl.value;
  const shift = e.shiftKey;
  if (start === end) {
    if (shift) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const lineText = value.slice(lineStart, start);
      if (lineText.startsWith('  ')) {
        codeEl.value = value.slice(0, lineStart) + lineText.slice(2) + value.slice(end);
        codeEl.selectionStart = codeEl.selectionEnd = Math.max(lineStart, start - 2);
      } else if (lineText.startsWith(' ')) {
        codeEl.value = value.slice(0, lineStart) + lineText.slice(1) + value.slice(end);
        codeEl.selectionStart = codeEl.selectionEnd = Math.max(lineStart, start - 1);
      }
    } else {
      const insert = '  ';
      codeEl.value = value.slice(0, start) + insert + value.slice(end);
      codeEl.selectionStart = codeEl.selectionEnd = start + insert.length;
    }
  } else {
    const linesStart = value.lastIndexOf('\n', start - 1) + 1;
    const before = value.slice(linesStart, start);
    const selectedBlock = before + value.slice(start, end);
    const lines = selectedBlock.split('\n');
    if (shift) {
      const newLines = lines.map(l => l.startsWith('  ') ? l.slice(2) : (l.startsWith(' ') ? l.slice(1) : l));
      const newBlock = newLines.join('\n');
      codeEl.value = value.slice(0, linesStart) + newBlock + value.slice(end);
      codeEl.selectionStart = linesStart;
      codeEl.selectionEnd = linesStart + newBlock.length;
    } else {
      const newLines = lines.map(l => '  ' + l);
      const newBlock = newLines.join('\n');
      codeEl.value = value.slice(0, linesStart) + newBlock + value.slice(end);
      codeEl.selectionStart = linesStart;
      codeEl.selectionEnd = linesStart + newBlock.length;
    }
  }
  // [问题3] 强制快照，Tab 每次独立撤销点
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
}
function handleEnterIndent() {
  const start = codeEl.selectionStart, end = codeEl.selectionEnd;
  const value = codeEl.value;
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const currentLine = value.slice(lineStart, start);
  const indentMatch = currentLine.match(/^([ \t]*)/);
  let indent = indentMatch ? indentMatch[1] : '';
  const trimmed = currentLine.trimEnd();
  if (trimmed.endsWith('>') && !trimmed.endsWith('/>') && !/<\/[^>]+>$/.test(trimmed)) indent += '  ';
  const insert = '\n' + indent;
  codeEl.value = value.slice(0, start) + insert + value.slice(end);
  codeEl.selectionStart = codeEl.selectionEnd = start + insert.length;
  // [问题3] 强制快照，Enter 每次独立撤销点
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
}

/* ---------- 19. 菜单 ---------- */
function closeAllMenus() {
  previewMenu.hidden = true;   btnPreviewMenu.setAttribute('aria-expanded', 'false');
  editorMenu.hidden  = true;   btnEditorMenu.setAttribute('aria-expanded',  'false');
  assetMenu.hidden   = true;   btnAssetMenu.setAttribute('aria-expanded',  'false');
  aiModelPopup.hidden = true;
}
function positionDropdown(btn, menu) {
  menu.classList.remove('dropdown--up');
  void menu.offsetHeight;
  const btnRect = btn.getBoundingClientRect();
  const menuH = menu.offsetHeight;
  const vh = window.innerHeight;
  const spaceBelow = vh - btnRect.bottom - 12;
  const spaceAbove = btnRect.top - 12;
  if (menuH > spaceBelow && spaceAbove > spaceBelow) menu.classList.add('dropdown--up');
}
function toggleMenu(btn, menu) {
  const willOpen = menu.hidden;
  closeAllMenus();
  if (willOpen) {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    positionDropdown(btn, menu);
    const first = menu.querySelector('button:not(:disabled)');
    if (first) first.focus();
  }
}
function handleMenuKeydown(e, menu) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const items = Array.from(menu.querySelectorAll('button:not(:disabled)'));
  if (!items.length) return;
  const idx = items.indexOf(document.activeElement);
  const next = e.key === 'ArrowDown' ? items[(idx + 1) % items.length] : items[(idx - 1 + items.length) % items.length];
  next.focus();
}

/* ============================================================
 * 20. AI 助手
 * ============================================================ */

function loadAIConfig() {
  try {
    const raw = localStorage.getItem(AI_STORE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || !d.configs) return;
    Object.keys(AI_PRESETS).forEach(id => {
      const c = d.configs[id];
      if (c && c.apiKey) aiConfig.configs[id] = c;
    });
    if (d.current && aiConfig.configs[d.current]) aiConfig.current = d.current;
  } catch (_) {}
}
function saveAIConfig() {
  try { localStorage.setItem(AI_STORE_KEY, JSON.stringify(aiConfig)); } catch (_) {}
}
function isAIConfigured(id) {
  if (!id) return false;
  const c = aiConfig.configs[id];
  return !!(c && c.apiKey);
}
function getModelLabel(id) {
  const conf = aiConfig.configs[id];
  if (id === 'custom' && conf && conf.displayName) return conf.displayName;
  return AI_PRESETS[id] ? AI_PRESETS[id].label : id;
}

function openAIPanel() {
  aiPane.hidden = false;
  codeAreaEl.hidden = true;
  gutterEl.hidden = true;
  btnAI.innerHTML = ICON_CODE;
  btnAI.classList.add('is-active');
  btnAI.title = '代码编辑';
  btnAI.setAttribute('aria-label', '代码编辑');
  updateSendState();
  updateAIImageBar();
  setTimeout(() => { try { aiInput.focus(); } catch (_) {} }, 80);
}
function closeAIPanel() {
  aiPane.hidden = true;
  codeAreaEl.hidden = false;
  gutterEl.hidden = false;
  btnAI.innerHTML = ICON_AI;
  btnAI.classList.remove('is-active');
  btnAI.title = 'AI 助手';
  btnAI.setAttribute('aria-label', 'AI 助手');
  try { aiInput.blur(); } catch (_) {}
  syncScroll();
}
function updateSendState() {
  btnAISend.disabled = aiSending || !isAIConfigured(aiConfig.current);
}

// [勾选功能] 图片条合并展示：代码引用 + 用户勾选
function updateAIImageBar() {
  const code = codeEl.value;
  const codeMatches = [...code.matchAll(/asset:\/\/([a-zA-Z0-9_]+)/g)];
  const codeIds = [...new Set(codeMatches.map(m => 'asset://' + m[1]))];

  // 勾选的（不含代码里已引用的）
  const selectedIds = [];
  imageAssets.forEach((v, id) => {
    if (!v || typeof v === 'string') return;
    if (!v.selected) return;
    if (codeIds.includes(id)) return;
    selectedIds.push(id);
  });

  const allIds = [...codeIds, ...selectedIds];

  // 清理不再存在的 skipped 项
  for (const id of aiSkippedAssets) {
    if (!allIds.includes(id)) aiSkippedAssets.delete(id);
  }

  if (allIds.length === 0) { aiImageBar.hidden = true; aiImageBar.innerHTML = ''; return; }
  aiImageBar.hidden = false;
  aiImageBar.innerHTML = '';

  const currentModel = aiConfig.current;
  const canVision = currentModel && isAIConfigured(currentModel) && !!aiConfig.configs[currentModel].vision;

  let effectiveCount = 0;
  for (const id of allIds) {
    if (aiSkippedAssets.has(id)) continue;
    if (!imageAssets.has(id)) continue;
    effectiveCount++;
    if (effectiveCount >= IMG_ATTACH_LIMIT) break;
  }

  let prefix;
  if (!currentModel) prefix = '📎 未选择模型';
  else if (!canVision) prefix = '📎 当前模型不支持图片，仅发送文本';
  else if (effectiveCount === 0) prefix = '📎 所有图片已跳过';
  else {
    const parts = [];
    if (codeIds.length > 0) parts.push(`代码引用 ${codeIds.length}`);
    if (selectedIds.length > 0) parts.push(`勾选 ${selectedIds.length}`);
    prefix = `📎 本次发送 ${Math.min(effectiveCount, IMG_ATTACH_LIMIT)} 张（${parts.join(' + ')}）`;
  }

  const text = document.createElement('span');
  text.className = 'ai-image-bar__text';
  text.textContent = prefix;
  aiImageBar.appendChild(text);

  let sentCount = 0;
  allIds.forEach((aid) => {
    const chip = document.createElement('span');
    chip.className = 'ai-image-bar__chip';

    const isFromCode = codeIds.includes(aid);
    const displayName = getAssetName(aid);
    const shortName = displayName.length > 10 ? displayName.slice(0, 10) + '…' : displayName;
    // [勾选功能] 来源标记：📄 代码引用 / 📎 参考图
    chip.textContent = (isFromCode ? '📄 ' : '📎 ') + shortName;
    chip.title = aid + ' · ' + displayName + (isFromCode ? '（代码引用）' : '（参考图）');

    const hasAsset = imageAssets.has(aid);
    if (!hasAsset) {
      chip.classList.add('is-disabled');
      chip.title += ' — 资产已丢失';
    } else if (!canVision) {
      chip.classList.add('is-disabled');
    } else if (aiSkippedAssets.has(aid)) {
      chip.classList.add('is-over');
      chip.style.cursor = 'pointer';
      chip.title += '（本次跳过，点击恢复）';
      chip.addEventListener('click', () => {
        aiSkippedAssets.delete(aid);
        updateAIImageBar();
      });
    } else {
      sentCount++;
      if (sentCount > IMG_ATTACH_LIMIT) {
        chip.classList.add('is-over');
        chip.title += '（超出5张上限，本次不发）';
      } else {
        chip.style.cursor = 'pointer';
        chip.title += '（点击跳过本次发送）';
        chip.addEventListener('click', () => {
          aiSkippedAssets.add(aid);
          updateAIImageBar();
        });
      }
    }
    aiImageBar.appendChild(chip);
  });
}

// [勾选功能] 合并代码引用 + 用户勾选（去重，代码引用优先）
function collectAttachedImages() {
  const code = codeEl.value;
  const codeMatches = [...code.matchAll(/asset:\/\/([a-zA-Z0-9_]+)/g)];
  const codeIds = [...new Set(codeMatches.map(m => 'asset://' + m[1]))];

  const result = [];
  const seen = new Set();

  // 优先级1：代码引用的
  for (const id of codeIds) {
    if (aiSkippedAssets.has(id)) continue;
    const base64 = getAssetBase64(id);
    if (!base64) continue;
    result.push({ id, base64, source: 'code' });
    seen.add(id);
    if (result.length >= IMG_ATTACH_LIMIT) return result;
  }

  // 优先级2：资源库勾选的（排除已在代码里的）
  for (const [id, v] of imageAssets) {
    if (result.length >= IMG_ATTACH_LIMIT) break;
    if (seen.has(id)) continue;
    if (aiSkippedAssets.has(id)) continue;
    if (!v || typeof v === 'string') continue;
    if (!v.selected) continue;
    if (!v.base64) continue;
    result.push({ id, base64: v.base64, source: 'selected' });
    seen.add(id);
  }

  return result;
}

function getSystemPrompt(useTools) {
  const base = `你是原生 SVG 专家。根据用户描述生成可直接运行的 SVG 源码。

严格要求：
1. 只返回 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H" width="100%" height="100%">...</svg> 格式的代码。
2. 必须包含 xmlns 和 viewBox 属性，viewBox 根据内容合理设定（如 0 0 400 400）。
3. 宽度高度用百分比（width="100%" height="100%"），以便在任意尺寸下自适应显示。
4. 禁止引用外部资源（禁止 <image href="http://...">、<use href="http://...">）。
5. 禁止 <script>、禁止 on* 事件属性（onclick 等）、禁止 <foreignObject>。
6. 动画使用 SMIL（<animate>、<animateTransform>）或内联 <style> 中的 CSS animation，禁止 JS。
7. 代码要有合理缩进与换行，方便用户后续编辑。
8. 用色要协调，避免默认黑色填充一切。`;
  if (useTools) {
    return base + `

9. 必须调用工具进行修改，不要直接回复代码文本。根据场景选择合适工具：
   - write_svg：从零生成，或全量重写时使用。
   - append_svg：用户明确要求"追加""再加一段""在末尾添加"时使用，code 只含图形元素片段。
   - replace_selection：用户要求修改局部代码或修复错误时使用。`;
  }
  return base + `

9. 直接返回 SVG 源码，不要用 \`\`\`svg 代码块包裹，不要加解释文字。`;
}

// [P4] scrollTop 合并到 rAF
function appendAIMsg(role, text) {
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg--' + role;
  div.textContent = text;
  aiMessagesEl.appendChild(div);
  requestAnimationFrame(() => {
    aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
  });
  return div;
}
function clearAIEmptyHint() {
  const empty = aiMessagesEl.querySelector('.ai-empty');
  if (empty) empty.remove();
}
function appendAIResult(code, explanation) {
  const wrap = document.createElement('div');
  wrap.className = 'ai-msg ai-msg--ai';
  if (explanation) {
    const desc = document.createElement('div');
    desc.textContent = explanation;
    desc.style.marginBottom = '6px';
    wrap.appendChild(desc);
  }
  const box = document.createElement('div');
  box.className = 'ai-result';
  const pre = document.createElement('pre');
  pre.className = 'ai-result__code';
  pre.innerHTML = '<code>' + highlightXML(code) + '</code>';
  box.appendChild(pre);

  const actions = document.createElement('div');
  actions.className = 'ai-result__actions';

  const applyBtn = document.createElement('button');
  applyBtn.type = 'button';
  applyBtn.className = 'ai-result__btn ai-result__btn--primary';
  applyBtn.textContent = '应用到编辑器';
  applyBtn.addEventListener('click', () => {
    try {
      applyAICode(code);
      closeAIPanel();
      showToast('已应用到编辑器');
    } catch (err) { showToast(err.message); }
  });
  actions.appendChild(applyBtn);

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'ai-result__btn';
  copyBtn.textContent = '复制';
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code); showToast('已复制'); }
    catch (_) { showToast('复制失败'); }
  });
  actions.appendChild(copyBtn);

  box.appendChild(actions);
  wrap.appendChild(box);
  aiMessagesEl.appendChild(wrap);
  requestAnimationFrame(() => {
    aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
  });
}

// [问题7] AI 生成的 SVG 若含外部引用，主动警告
function warnExternalRefsInAI(svgRoot) {
  const refs = detectExternalRefs(svgRoot);
  if (refs.length === 0) return;
  const first = refs[0];
  const shown = first.length > 50 ? first.slice(0, 50) + '…' : first;
  showToast(`AI 生成的 SVG 含外部引用：${shown}，导出 PNG 可能失败`);
}

function applyAICode(code) {
  const svg = parseSVG(code);
  warnExternalRefsInAI(svg);
  codeEl.value = code;
  renderEditor();
  schedulePreviewRender();
  recordSnapshot(true);
  saveDraftDebounced();
}
function appendAICode(fragment) {
  const current = codeEl.value;
  const idx = current.lastIndexOf('</svg>');
  if (idx < 0) throw new Error('当前代码中没有 </svg> 根标签，无法追加');
  const newCode = current.slice(0, idx) + '\n  ' + fragment.trim() + '\n' + current.slice(idx);
  const svg = parseSVG(newCode);
  warnExternalRefsInAI(svg);
  codeEl.value = newCode;
  renderEditor();
  schedulePreviewRender();
  recordSnapshot(true);
  saveDraftDebounced();
}
function replaceSelectionAI(fragment) {
  const start = sessionSelectionStart;
  const end = sessionSelectionEnd;
  if (start == null || end == null || start === end) {
    return appendAICode(fragment);
  }
  const current = codeEl.value;
  const newCode = current.slice(0, start) + fragment + current.slice(end);
  const svg = parseSVG(newCode);
  warnExternalRefsInAI(svg);
  codeEl.value = newCode;
  renderEditor();
  schedulePreviewRender();
  recordSnapshot(true);
  saveDraftDebounced();
}

function safeParseJSON(s) { try { return JSON.parse(s); } catch (_) { return {}; } }
function extractCodeFromText(text) {
  if (!text) return '';
  const fence = text.match(/```(?:svg|xml)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  return String(text).trim();
}

async function callChatAPI(conf, messages, withTools) {
  const body = { model: conf.model, messages, temperature: 0.7 };
  if (withTools) { body.tools = AI_TOOLS; body.tool_choice = 'auto'; }
  const res = await fetch(conf.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + conf.apiKey },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error('HTTP ' + res.status + (errText ? '：' + errText.slice(0, 300) : ''));
  }
  return res.json();
}

async function runConversation(conf, useTools, useVision, attachedImages) {
  const apiMessages = [{ role: 'system', content: getSystemPrompt(useTools) }];
  for (let i = 0; i < aiHistory.length - 1; i++) {
    apiMessages.push({ role: aiHistory[i].role, content: aiHistory[i].content });
  }

  // [勾选功能] 按来源分组说明，让 AI 区分"素材"和"参考图"
  let manifest = '';
  if (attachedImages && attachedImages.length > 0) {
    const codeRefs = attachedImages.filter(img => img.source === 'code');
    const selRefs = attachedImages.filter(img => img.source === 'selected');

    manifest = '【图片资产】\n';
    if (codeRefs.length > 0) {
      manifest += '代码已引用的图片（可直接用 <image href="asset://图片ID" .../> 嵌入）：\n';
      codeRefs.forEach(img => { manifest += '- ' + img.id + '\n'; });
    }
    if (selRefs.length > 0) {
      manifest += '\n用户提供的参考图片（仅供参考造型/配色/风格，请用矢量元素重绘，不要直接用 <image> 嵌入）：\n';
      selRefs.forEach(img => { manifest += '- ' + img.id + '\n'; });
    }
    manifest += '\n引用方式：如需引用代码中已有的图片资产，用 <image href="asset://图片ID" x="..." y="..." width="..." height="..." preserveAspectRatio="xMidYMid meet"/>；参考图片不要用 <image> 嵌入。\n\n';
  }

  const currentUser = aiHistory[aiHistory.length - 1];
  const enrichedText = manifest + '用户需求：' + currentUser.content;

  let userContent;
  if (attachedImages && attachedImages.length > 0 && useVision) {
    userContent = [{ type: 'text', text: enrichedText }];
    attachedImages.forEach(img => {
      userContent.push({ type: 'image_url', image_url: { url: img.base64, detail: 'low' } });
    });
  } else {
    userContent = enrichedText;
  }
  apiMessages.push({ role: 'user', content: userContent });

  const MAX_ROUNDS = 6;
  let pendingWrite = null;
  let pendingAppend = [];
  let pendingReplace = null;

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const data = await callChatAPI(conf, apiMessages, useTools);
    const msg = data.choices && data.choices[0] && data.choices[0].message;
    if (!msg) throw new Error('响应格式异常');

    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      const code = extractCodeFromText(msg.content || '');
      if (code && !useTools) pendingWrite = { code, explanation: '' };
      break;
    }

    apiMessages.push({ role: 'assistant', content: msg.content || '', tool_calls: msg.tool_calls });

    for (const tc of msg.tool_calls) {
      const fn = tc.function || {};
      const args = safeParseJSON(fn.arguments || '{}');
      let result;
      if (fn.name === 'write_svg') {
        if (args.code) pendingWrite = { code: args.code, explanation: args.explanation || '' };
        result = { ok: true, message: 'SVG 已接收' };
      } else if (fn.name === 'append_svg') {
        if (args.code) pendingAppend.push(args.code);
        result = { ok: true, message: '将追加到 </svg> 前' };
      } else if (fn.name === 'replace_selection') {
        if (args.code) pendingReplace = args.code;
        result = { ok: true, message: '将替换选区' };
      } else {
        result = { ok: false, message: 'unknown tool: ' + fn.name };
      }
      apiMessages.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(result) });
    }
    if (pendingWrite) break;
  }

  if (pendingWrite) return { action: 'write', code: pendingWrite.code, explanation: pendingWrite.explanation };
  if (pendingAppend.length > 0) return { action: 'append', fragments: pendingAppend };
  if (pendingReplace) return { action: 'replace', code: pendingReplace };
  return { action: 'none' };
}

async function sendAIMessage() {
  if (aiSending) return;
  const prompt = aiInput.value.trim();
  if (!prompt) return;
  const id = aiConfig.current;
  if (!id || !isAIConfigured(id)) { showToast('请先选择并配置模型'); return; }
  const conf = aiConfig.configs[id];

  sessionSelectionStart = codeEl.selectionStart;
  sessionSelectionEnd = codeEl.selectionEnd;

  aiSending = true;
  updateSendState();
  aiInput.value = '';
  aiInput.style.height = '32px';
  clearAIEmptyHint();
  appendAIMsg('user', prompt);
  const loadingEl = appendAIMsg('loading', '正在生成…');
  aiHistory.push({ role: 'user', content: prompt });
  while (aiHistory.length > AI_HISTORY_LIMIT) aiHistory.shift();

  const canVision = !!conf.vision;
  const attachedImages = canVision ? collectAttachedImages() : [];

  // [问题4] 压缩附件图片，避免请求体过大导致超时/被拒
  if (attachedImages.length > 0) {
    loadingEl.textContent = '正在压缩附件图片…';
    for (const img of attachedImages) {
      try {
        img.base64 = await compressImage(img.base64, 1024);
      } catch (_) {}
    }
    loadingEl.textContent = '正在生成…';
  }

  let useTools = !!conf.tools;
  let useVision = canVision && attachedImages.length > 0;
  let lastErr = null;
  let result = null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      result = await runConversation(conf, useTools, useVision, attachedImages);
      break;
    } catch (err) {
      lastErr = err;
      const low = String(err && err.message || '').toLowerCase();
      if (useVision && (low.includes('image') || low.includes('vision') || low.includes('multimodal') || low.includes('content'))) {
        useVision = false;
        loadingEl.textContent = '模型不支持图片输入，改为纯文本重试…';
        continue;
      }
      if (useTools && (low.includes('tool') || low.includes('function'))) {
        useTools = false;
        loadingEl.textContent = '模型不支持工具调用，改为文本模式重试…';
        continue;
      }
      break;
    }
  }
  loadingEl.remove();

  try {
    if (result && result.action === 'write') {
      parseSVG(result.code);
      aiHistory.push({ role: 'assistant', content: result.explanation || '已生成代码' });
      appendAIResult(result.code, result.explanation);
    } else if (result && result.action === 'append') {
      appendAICode(result.fragments.join('\n'));
      aiHistory.push({ role: 'assistant', content: '已追加代码片段。' });
      appendAIMsg('ai', '✅ 已追加代码片段到 </svg> 前。');
    } else if (result && result.action === 'replace') {
      replaceSelectionAI(result.code);
      aiHistory.push({ role: 'assistant', content: '已替换选区代码。' });
      appendAIMsg('ai', '✅ 已替换选区代码。');
    } else if (lastErr) {
      aiHistory.pop();
      appendAIMsg('error', '请求失败：' + (lastErr.message || '未知错误'));
    } else {
      aiHistory.push({ role: 'assistant', content: '已完成' });
      appendAIMsg('ai', 'AI 已完成处理。');
    }
  } catch (err) {
    appendAIMsg('error', 'AI 生成内容处理失败：' + (err.message || '未知错误') + '\n请重试或换一种描述。');
    aiHistory.pop();
  }

  aiSending = false;
  updateSendState();
  updateAIImageBar();
}

function positionAIModelPopup() {
  if (aiModelPopup.hidden) return;
  const rect = btnAIModelPlus.getBoundingClientRect();
  const gap = 8;
  aiModelPopup.style.visibility = 'hidden';
  const popupW = aiModelPopup.offsetWidth;
  const popupH = aiModelPopup.offsetHeight;
  const vv = window.visualViewport;
  const offsetTop = vv ? vv.offsetTop : 0;
  const offsetLeft = vv ? vv.offsetLeft : 0;
  const vh = vv ? vv.height : window.innerHeight;
  const vw = vv ? vv.width : window.innerWidth;
  const actualTop = rect.top + offsetTop;
  const actualBottom = rect.bottom + offsetTop;
  const actualLeft = rect.left + offsetLeft;
  const spaceAbove = actualTop;
  const spaceBelow = vh - actualBottom;
  let top;
  if (spaceAbove >= popupH + gap || spaceAbove >= spaceBelow) top = actualTop - popupH - gap;
  else top = actualBottom + gap;
  let left = actualLeft;
  if (left + popupW > vw + offsetLeft - 8) left = Math.max(8, vw + offsetLeft - popupW - 8);
  if (top < 8) top = 8;
  aiModelPopup.style.left = left + 'px';
  aiModelPopup.style.top = top + 'px';
  aiModelPopup.style.visibility = '';
}

function renderAIModelList() {
  aiModelPopup.innerHTML = '';
  Object.entries(AI_PRESETS).forEach(([id, preset]) => {
    const configured = isAIConfigured(id);
    const isCurrent = aiConfig.current === id;
    const item = document.createElement('div');
    item.className = 'ai-model-item' + (isCurrent ? ' is-current' : '');
    const nameSpan = document.createElement('span');
    nameSpan.className = 'ai-model-name'; nameSpan.textContent = getModelLabel(id);
    item.appendChild(nameSpan);
    const statusSpan = document.createElement('span');
    if (isCurrent) { statusSpan.className = 'ai-model-status is-ok'; statusSpan.textContent = '✓ 当前'; }
    else if (configured) { statusSpan.className = 'ai-model-status is-muted'; statusSpan.textContent = '已配置'; }
    else { statusSpan.className = 'ai-model-status is-none'; statusSpan.textContent = '未配置'; }
    item.appendChild(statusSpan);
    const editBtn = document.createElement('button');
    editBtn.type = 'button'; editBtn.className = 'ai-model-edit';
    editBtn.textContent = '⚙'; editBtn.title = '编辑配置';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      aiModelPopup.hidden = true;
      openAISettings(id);
    });
    item.appendChild(editBtn);
    item.addEventListener('click', () => {
      aiModelPopup.hidden = true;
      if (configured) { aiConfig.current = id; saveAIConfig(); updateSendState(); updateAIImageBar(); }
      else openAISettings(id);
    });
    aiModelPopup.appendChild(item);
  });
}

function openAISettings(id) {
  const preset = AI_PRESETS[id];
  const conf = aiConfig.configs[id];
  editingAIModelId = id;
  if (id === 'custom') {
    aiModalTitle.textContent = '添加自定义模型';
    aiModalDisplayNameRow.hidden = false;
    aiModalDisplayName.value = (conf && conf.displayName) || '';
  } else {
    aiModalTitle.textContent = '配置 ' + preset.label;
    aiModalDisplayNameRow.hidden = true;
  }
  aiModalEndpoint.value = (conf && conf.endpoint) || preset.endpoint || '';
  aiModalModelId.value = (conf && conf.model) || preset.model || '';
  aiModalApiKey.value = (conf && conf.apiKey) || '';
  aiModalTools.checked = (conf && typeof conf.tools === 'boolean') ? conf.tools : !!preset.tools;
  aiModalVision.checked = (conf && typeof conf.vision === 'boolean') ? conf.vision : !!preset.vision;
  aiModalDelete.hidden = !conf;
  showModalTestResult('', '');
  updateTestBtnState();
  aiModalMask.hidden = false;
  setTimeout(() => { try { aiModalApiKey.focus(); } catch (_) {} }, 60);
}
function closeAISettings() {
  aiModalMask.hidden = true;
  editingAIModelId = null;
  showModalTestResult('', '');
  if (modalTestAbort) { try { modalTestAbort.abort(); } catch (_) {} modalTestAbort = null; }
}
function showModalTestResult(type, msg) {
  aiModalTestResult.className = 'ai-modal-test';
  if (!msg) { aiModalTestResult.hidden = true; aiModalTestResult.textContent = ''; return; }
  aiModalTestResult.hidden = false;
  if (type === 'ok') aiModalTestResult.classList.add('is-ok');
  else if (type === 'err') aiModalTestResult.classList.add('is-err');
  else if (type === 'loading') aiModalTestResult.classList.add('is-loading');
  aiModalTestResult.textContent = msg;
}
function updateTestBtnState() {
  const hasEndpoint = aiModalEndpoint.value.trim().length > 0;
  const hasKey = aiModalApiKey.value.trim().length > 0;
  aiModalTest.disabled = !(hasEndpoint && hasKey);
}
async function testAIConnection() {
  const endpoint = aiModalEndpoint.value.trim();
  const model = aiModalModelId.value.trim();
  const apiKey = aiModalApiKey.value.trim();
  if (!endpoint) { showModalTestResult('err', '请填写 API Endpoint'); return; }
  if (!apiKey) { showModalTestResult('err', '请填写 API Key'); return; }
  if (modalTestAbort) { try { modalTestAbort.abort(); } catch (_) {} }
  modalTestAbort = new AbortController();
  const abortCtrl = modalTestAbort;
  const timeoutId = setTimeout(() => { try { abortCtrl.abort(); } catch (_) {} }, 15000);
  aiModalTest.disabled = true;
  aiModalTest.textContent = '测试中…';
  showModalTestResult('loading', '正在连接…');
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({ model: model || 'gpt-4o-mini', messages: [{ role: 'user', content: 'hi' }], max_tokens: 5, temperature: 0 }),
      signal: abortCtrl.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) {
      let errText = '';
      try { errText = await res.text(); } catch (_) {}
      let msg;
      if (res.status === 401) msg = 'API Key 无效或已过期';
      else if (res.status === 403) msg = '无权访问该模型，请检查 Key 权限';
      else if (res.status === 404) msg = 'Endpoint 路径错误，请确认是完整的 API 地址';
      else if (res.status === 429) msg = '请求频率超限，请稍后重试';
      else if (res.status >= 500) msg = '服务端错误，请稍后重试';
      else msg = '请求失败：' + (errText.slice(0, 100) || 'HTTP ' + res.status);
      showModalTestResult('err', msg);
    } else {
      showModalTestResult('ok', '✓ 连接正常');
    }
  } catch (err) {
    clearTimeout(timeoutId);
    if (err && err.name === 'AbortError') showModalTestResult('err', '连接超时（15 秒）');
    else showModalTestResult('err', '无法连接，请检查网络或 Endpoint 地址');
  } finally {
    aiModalTest.disabled = false;
    aiModalTest.textContent = '测试连接';
    modalTestAbort = null;
  }
}

function handleAIFix(errMessage) {
  const m = errMessage.match(/第\s*(\d+)\s*行/);
  if (!m) { showToast('无法从错误信息中定位行号'); return; }
  const lineNo = parseInt(m[1], 10);
  const lines = codeEl.value.split('\n');
  if (lineNo < 1 || lineNo > lines.length) { showToast('错误行超出代码范围'); return; }

  const startLine = Math.max(0, lineNo - 4);
  const endLine = Math.min(lines.length - 1, lineNo + 2);

  let startOffset = 0;
  for (let i = 0; i < startLine; i++) startOffset += lines[i].length + 1;
  let endOffset = startOffset;
  for (let i = startLine; i <= endLine; i++) {
    endOffset += lines[i].length;
    if (i < endLine) endOffset += 1;
  }

  try {
    codeEl.focus();
    codeEl.setSelectionRange(startOffset, endOffset);
  } catch (_) {}

  openAIPanel();

  const prompt = '我的 SVG 代码报错："' + errMessage + '"。\n\n' +
    '我已经选中了错误附近的代码（第 ' + (startLine + 1) + ' 到 ' + (endLine + 1) + ' 行）。\n' +
    '请只修复其中的错误，保持其他部分不变，只返回修复后的这段代码，不要包含 <svg> 根标签，不要 markdown 包裹。';

  aiInput.value = prompt;
  aiInput.dispatchEvent(new Event('input'));

  setTimeout(() => { try { aiInput.focus(); } catch (_) {} }, 100);
  showToast('已选中错误区域，点击发送让 AI 修复');
}

/* ============================================================
 * 21. 资源管理
 * ============================================================ */

function openAssetManager() {
  renderAssetList();
  assetManagerMask.hidden = false;
}
function closeAssetManager() {
  assetManagerMask.hidden = true;
}

function cssEscape(s) {
  return String(s).replace(/[^a-zA-Z0-9_-]/g, ch => '\\' + ch);
}

// [问题8] 更新资源占用提示条
function updateAssetUsage() {
  if (!assetUsageBar) return;
  let bytes = 0;
  imageAssets.forEach((v) => {
    const b64 = typeof v === 'string' ? v : v.base64;
    if (b64) bytes += Math.round(b64.length * 0.75);
  });
  const mb = (bytes / 1024 / 1024).toFixed(2);
  const LIMIT_MB = 5;
  const ratio = bytes / (LIMIT_MB * 1024 * 1024);

  assetUsageBar.className = 'asset-usage';
  if (ratio >= 0.9) assetUsageBar.classList.add('is-danger');
  else if (ratio >= 0.7) assetUsageBar.classList.add('is-warning');

  assetUsageBar.textContent = `资源占用约 ${mb} MB / ${LIMIT_MB} MB（localStorage 上限估算）`;
}

// [勾选功能] 更新"清空勾选"按钮文字与可见性
function updateSelectedCount() {
  if (!assetClearSelectedBtn) return;
  let count = 0;
  imageAssets.forEach((v) => {
    if (v && typeof v === 'object' && v.selected) count++;
  });
  if (count > 0) {
    assetClearSelectedBtn.hidden = false;
    assetClearSelectedBtn.textContent = `清空勾选 (${count})`;
  } else {
    assetClearSelectedBtn.hidden = true;
  }
}

// [勾选功能] 切换单项选中状态
function toggleAssetSelected(id, selected) {
  const v = imageAssets.get(id);
  if (!v || typeof v === 'string') return;
  v.selected = !!selected;
  saveDraftDebounced();
  const item = assetListEl.querySelector(`.asset-item[data-id="${cssEscape(id)}"]`);
  if (item) item.classList.toggle('is-selected', !!selected);
  updateSelectedCount();
  updateAIImageBar();
}

// [勾选功能] 清空全部勾选
function clearAllAssetSelections() {
  let count = 0;
  imageAssets.forEach((v) => {
    if (v && typeof v === 'object' && v.selected) {
      v.selected = false;
      count++;
    }
  });
  if (count === 0) { showToast('没有勾选的图片'); return; }
  saveDraftDebounced();
  renderAssetList();
  updateAIImageBar();
  showToast(`已清空 ${count} 张勾选`);
}

function renderAssetList() {
  updateAssetUsage();
  updateSelectedCount();   // [勾选功能]
  if (imageAssets.size === 0) {
    assetListEl.innerHTML = '<div class="asset-list__empty">还没有资源<br>点击上方按钮导入图片</div>';
    return;
  }
  assetListEl.innerHTML = '';
  const frag = document.createDocumentFragment();

  imageAssets.forEach((v, id) => {
    const name = getAssetName(id);
    const base64 = getAssetBase64(id);
    if (!base64) return;

    const meta = getAssetMeta(id);
    const dims = meta ? `${meta.width} × ${meta.height}` : '读取中…';

    const item = document.createElement('div');
    item.className = 'asset-item';
    // [勾选功能] 已勾选的项高亮
    if (getAssetSelected(id)) item.classList.add('is-selected');
    item.dataset.id = id;

    // [勾选功能] 勾选框
    const checkWrap = document.createElement('label');
    checkWrap.className = 'asset-item__check-wrap';
    checkWrap.title = '勾选后可作为参考图发送给 AI';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'asset-item__check';
    checkbox.checked = getAssetSelected(id);
    checkbox.addEventListener('change', (e) => {
      e.stopPropagation();
      toggleAssetSelected(id, checkbox.checked);
    });
    checkWrap.appendChild(checkbox);
    item.appendChild(checkWrap);

    const thumb = document.createElement('div');
    thumb.className = 'asset-item__thumb';
    const img = document.createElement('img');
    img.src = base64;
    img.alt = '';
    thumb.appendChild(img);
    item.appendChild(thumb);

    const info = document.createElement('div');
    info.className = 'asset-item__info';
    const nameEl = document.createElement('div');
    nameEl.className = 'asset-item__name';
    nameEl.textContent = name;
    nameEl.title = name;
    info.appendChild(nameEl);
    const idEl = document.createElement('div');
    idEl.className = 'asset-item__id';
    idEl.textContent = id;
    info.appendChild(idEl);
    const dimsEl = document.createElement('div');
    dimsEl.className = 'asset-item__dims';
    dimsEl.textContent = dims;
    info.appendChild(dimsEl);
    item.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'asset-item__actions';

    const insertBtn = document.createElement('button');
    insertBtn.type = 'button';
    insertBtn.className = 'asset-item__btn asset-item__btn--primary';
    insertBtn.textContent = '插入';
    insertBtn.title = '在光标处插入引用';
    insertBtn.addEventListener('click', () => insertAssetReference(id));
    actions.appendChild(insertBtn);

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'asset-item__btn';
    renameBtn.textContent = '改名';
    renameBtn.title = '重命名';
    renameBtn.addEventListener('click', () => renameAsset(id));
    actions.appendChild(renameBtn);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'asset-item__btn asset-item__btn--danger';
    delBtn.textContent = '删除';
    delBtn.title = '删除资源';
    delBtn.addEventListener('click', () => deleteAsset(id));
    actions.appendChild(delBtn);

    item.appendChild(actions);
    frag.appendChild(item);

    if (!meta) {
      const probe = new Image();
      probe.onload = () => {
        const cv = imageAssets.get(id);
        if (cv && typeof cv === 'object') {
          cv.width = probe.naturalWidth;
          cv.height = probe.naturalHeight;
          saveDraftDebounced();
          const dimsNow = assetListEl.querySelector(`.asset-item[data-id="${cssEscape(id)}"] .asset-item__dims`);
          if (dimsNow) dimsNow.textContent = `${cv.width} × ${cv.height}`;
        }
      };
      probe.src = base64;
    }
  });

  assetListEl.appendChild(frag);
}

function insertAssetReference(id) {
  const name = getAssetName(id);
  const meta = getAssetMeta(id);
  const w = meta ? meta.width : 100;
  const h = meta ? meta.height : 100;
  const snippet = `\n  <image href="${id}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;

  const start = codeEl.selectionStart;
  const value = codeEl.value;
  codeEl.value = value.slice(0, start) + snippet + value.slice(start);
  try { codeEl.selectionStart = codeEl.selectionEnd = start + snippet.length; } catch (_) {}
  renderEditor();
  schedulePreviewRender();
  recordSnapshot(true);
  saveDraftDebounced();
  showToast(`已插入 ${name} 的引用`);
}

function renameAsset(id) {
  const v = imageAssets.get(id);
  if (!v) return;
  const oldName = getAssetName(id);
  const raw = prompt('输入新的显示名称（不影响代码中的 asset:// 引用）：', oldName);
  if (raw == null) return;
  const newName = raw.trim();
  if (!newName) { showToast('名称不能为空'); return; }
  if (typeof v === 'string') {
    // [勾选功能] 兜底分支补 selected
    imageAssets.set(id, { name: newName, base64: v, width: 0, height: 0, selected: false });
  } else {
    v.name = newName;
  }
  saveDraftDebounced();
  renderAssetList();
  showToast('已重命名');
}

function deleteAsset(id) {
  const name = getAssetName(id);
  const refCount = (codeEl.value.match(new RegExp('asset:\\/\\/' + id.replace(/^asset:\/\//, ''), 'g')) || []).length;
  let msg = '确定删除资源「' + name + '」？';
  if (refCount > 0) msg = '代码中还有 ' + refCount + ' 处引用「' + name + '」。\n删除后这些引用将无法渲染。\n\n确定删除？';
  if (!confirm(msg)) return;
  imageAssets.delete(id);
  aiSkippedAssets.delete(id);
  saveDraftDebounced();
  renderAssetList();
  schedulePreviewRender();
  updateAIImageBar();
  showToast('已删除');
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('读取失败'));
    r.readAsDataURL(file);
  });
}
function readImageDimensions(dataUrl) {
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => resolve({ width: im.naturalWidth, height: im.naturalHeight });
    im.onerror = () => resolve({ width: 0, height: 0 });
    im.src = dataUrl;
  });
}

async function importAssetFiles(files) {
  if (!files || files.length === 0) return;
  const list = Array.from(files).filter(f => f.type && f.type.startsWith('image/'));
  if (list.length === 0) { showToast('未找到图片文件'); return; }

  showToast(`正在处理 ${list.length} 张图片…`);
  let success = 0;
  for (const file of list) {
    try {
      if (file.size > 20 * 1024 * 1024) { showToast(`「${file.name}」超过 20MB，已跳过`); continue; }
      const dataUrl = await readFileAsDataURL(file);
      const compressed = await compressImage(dataUrl, 2048);
      const id = genAssetId();
      const dims = await readImageDimensions(compressed);
      setAsset(id, compressed, file.name, dims.width, dims.height, false);
      success++;
    } catch (err) {
      showToast(`「${file.name}」导入失败：${err.message || '未知错误'}`);
    }
  }
  saveDraftDebounced();
  renderAssetList();
  showToast(`已导入 ${success}/${list.length} 张图片`);
}

async function importAssetFromUrl() {
  const url = prompt('输入图片的直链地址（http/https）：');
  if (!url) return;
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) { showToast('请输入有效的 http/https 地址'); return; }

  showToast('正在下载…');
  try {
    const res = await fetch(trimmed, { mode: 'cors' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const blob = await res.blob();
    if (!blob.type.startsWith('image/')) throw new Error('不是图片资源');
    const dataUrl = await readFileAsDataURL(new File([blob], 'remote_image', { type: blob.type }));
    const compressed = await compressImage(dataUrl, 2048);
    const dims = await readImageDimensions(compressed);
    const filename = (trimmed.split('/').pop() || 'remote_image').split('?')[0];
    const id = genAssetId();
    setAsset(id, compressed, filename || 'remote_image', dims.width, dims.height, false);
    saveDraftDebounced();
    renderAssetList();
    showToast('已添加网络图片');
  } catch (err) {
    showToast('下载失败（可能跨域）。可改用代码中直接 <image href="' + trimmed + '"/> 引用');
  }
}

/* ============================================================
 * 22. 事件绑定
 * ============================================================ */

// --- 分割器 ---
splitterEl.addEventListener('pointerdown', onSplitterPointerDown);
splitterEl.addEventListener('pointermove', onSplitterPointerMove);
splitterEl.addEventListener('pointerup', onSplitterPointerUp);
splitterEl.addEventListener('pointercancel', onSplitterPointerUp);

// --- 代码输入 ---
codeEl.addEventListener('focus', () => {
  requestAnimationFrame(() => {
    codeEl.scrollTop = lockedScrollTop;
    syncScroll();
    if (window.visualViewport && window.visualViewport.height < window.innerHeight - 100) {
      scrollToSelection();
    }
  });
});

// [P1] 失焦时若有未渲染的变更，立即渲染
codeEl.addEventListener('blur', () => {
  if (codeEl.value !== lastGoodCode) {
    clearTimeout(renderTimer);
    renderPreview();
  }
});

codeEl.addEventListener('input', () => {
  lockedScrollTop = codeEl.scrollTop;
  scheduleRenderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
});
let snapshotTimer = 0;
codeEl.addEventListener('input', () => {
  clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(() => recordSnapshot(false), 500);
});
codeEl.addEventListener('input', () => {
  clearTimeout(pasteTimer);
  pasteTimer = setTimeout(() => {
    const code = codeEl.value;
    if (code.includes('data:image/')) {
      const regex = /(?:xlink:)?href="(data:image\/[^;]+;base64,[^"]{500,})"/g;
      let hasChange = false;
      const newCode = code.replace(regex, (m, base64) => {
        hasChange = true;
        const id = genAssetId();
        setAsset(id, base64, 'pasted_' + Date.now() + '.png', 0, 0, false);
        return m.replace(base64, id);
      });
      if (hasChange) {
        const start = codeEl.selectionStart;
        codeEl.value = newCode;
        codeEl.selectionStart = codeEl.selectionEnd = Math.max(0, start - (code.length - newCode.length));
        renderEditor();
        schedulePreviewRender();
        saveDraftDebounced();
        showToast('已将超长 Base64 图片转为内部引用，避免卡顿');
      }
    }
  }, 800);
});
codeEl.addEventListener('scroll', () => {
  lockedScrollTop = codeEl.scrollTop;
  syncScroll();
});

codeEl.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); redo(); return; }
    if (k === 's') {
      e.preventDefault();
      if (e.shiftKey) fileInput.click();
      else if (currentSvg) openExportModal('svg');
      return;
    }
    if (e.code === 'Digit0' || k === '0') {
      e.preventDefault();
      if (currentSvg) fitToView();
      return;
    }
  }
  if (e.key === 'Tab') { e.preventDefault(); handleTab(e); return; }
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); handleEnterIndent(); return; }
});
document.addEventListener('selectionchange', () => {
  if (document.activeElement === codeEl) {
    updateCurrentLineHighlight();
    if (window.visualViewport && window.visualViewport.height < window.innerHeight - 100) {
      scrollToSelection();
    }
  }
});

// --- 视觉视口 ---
if (window.visualViewport) {
  window.visualViewport.addEventListener('scroll', () => {
    if (window.visualViewport.offsetTop === 0 && Math.abs(window.scrollY) > 1) window.scrollTo(0, 0);
  });
}

// --- 顶部菜单 ---
btnPreviewMenu.addEventListener('click', e => { e.stopPropagation(); toggleMenu(btnPreviewMenu, previewMenu); });
btnEditorMenu.addEventListener('click',  e => { e.stopPropagation(); toggleMenu(btnEditorMenu,  editorMenu); });
btnAssetMenu.addEventListener('click',   e => { e.stopPropagation(); toggleMenu(btnAssetMenu,   assetMenu); });
previewMenu.addEventListener('keydown', e => handleMenuKeydown(e, previewMenu));
editorMenu.addEventListener('keydown',  e => handleMenuKeydown(e, editorMenu));
assetMenu.addEventListener('keydown',   e => handleMenuKeydown(e, assetMenu));

// --- 撤销/重做/格式化 ---
btnUndo.addEventListener('click', undo);
btnRedo.addEventListener('click', redo);
btnFormat.addEventListener('click', () => {
  const raw = codeEl.value;
  if (!raw.trim()) return;
  try {
    const formatted = formatXML(raw);
    if (formatted === raw) { showToast('已是格式化状态'); return; }
    codeEl.value = formatted;
    renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
    showToast('代码已格式化');
  } catch (err) { showToast('格式化失败：' + (err.message || '未知错误')); }
});

// --- 预览菜单项 ---
menuOpenSvg.addEventListener('click', () => { closeAllMenus(); fileInput.click(); });
menuCopySvg.addEventListener('click', () => { closeAllMenus(); copySVGCode(); });
menuSavePng.addEventListener('click', () => { closeAllMenus(); openExportModal('png'); });
menuSaveSvg.addEventListener('click', () => { closeAllMenus(); openExportModal('svg'); });
menuInsertImage.addEventListener('click', () => { closeAllMenus(); imageInput.click(); });

// --- 编辑器菜单项 ---
menuWrap.addEventListener('click', e => {
  e.stopPropagation();
  isWrapMode = !isWrapMode;
  editorEl.classList.toggle('is-wrap', isWrapMode);
  codeEl.setAttribute('wrap', isWrapMode ? 'soft' : 'off');
  menuWrap.setAttribute('aria-checked', String(isWrapMode));
  const savedTop = codeEl.scrollTop;
  renderEditor(); codeEl.scrollTop = savedTop; syncScroll();
  showToast(isWrapMode ? '已开启自动换行' : '已关闭自动换行');
});
menuHighlightLine.addEventListener('click', e => {
  e.stopPropagation();
  highlightCurrentLineEnabled = !highlightCurrentLineEnabled;
  menuHighlightLine.setAttribute('aria-checked', String(highlightCurrentLineEnabled));
  updateCurrentLineHighlight();
  showToast(highlightCurrentLineEnabled ? '已开启当前行高亮' : '已关闭当前行高亮');
});
menuReset.addEventListener('click', () => {
  closeAllMenus();
  if (codeEl.value !== DEFAULT_CODE && codeEl.value.trim() !== '') {
    if (!confirm('确定要重置为默认示例吗？当前代码将被覆盖。')) return;
  }
  imageAssets.clear();
  aiSkippedAssets.clear();
  codeEl.value = DEFAULT_CODE;
  renderEditor(); renderPreview(); saveDraftDebounced(); recordSnapshot(true);
  showToast('已重置为默认示例');
});
menuClearCode.addEventListener('click', () => {
  closeAllMenus();
  if (codeEl.value.trim() !== '') {
    if (!confirm('确定要清空所有代码吗？')) return;
  }
  imageAssets.clear();
  aiSkippedAssets.clear();
  codeEl.value = '';
  try { localStorage.removeItem(DRAFT_KEY); localStorage.removeItem(DRAFT_ASSETS_KEY); } catch(_) {}
  renderEditor(); renderPreview(); recordSnapshot(true);
  showToast('代码已清空');
});

// --- 全局关闭 ---
document.addEventListener('click', e => {
  if (!e.target.closest('#previewActions')) {
    previewMenu.hidden = true; btnPreviewMenu.setAttribute('aria-expanded', 'false');
  }
  if (!e.target.closest('#editorActions')) {
    editorMenu.hidden = true; btnEditorMenu.setAttribute('aria-expanded', 'false');
  }
  if (!e.target.closest('#assetActions')) {
    assetMenu.hidden = true; btnAssetMenu.setAttribute('aria-expanded', 'false');
  }
  if (!e.target.closest('#btnAIModelPlus, #aiModelPopup')) {
    if (!aiModelPopup.hidden) aiModelPopup.hidden = true;
  }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!assetManagerMask.hidden) { closeAssetManager(); return; }
  if (!aiModalMask.hidden) { closeAISettings(); return; }
  if (!aiModelPopup.hidden) { aiModelPopup.hidden = true; return; }
  if (!insertImageMask.hidden) { insertImageMask.hidden = true; return; }
  if (!modalMask.hidden) { closeExportModal(); return; }
  closeAllMenus();
});

// --- 导出弹窗 ---
exportWInput.addEventListener('input', syncHeightFromWidth);
exportHInput.addEventListener('input', syncWidthFromHeight);
exportLock.addEventListener('click', () => {
  if (!exportState) return;
  exportState.lockRatio = !exportState.lockRatio;
  exportLock.textContent = exportState.lockRatio ? '🔒' : '🔓';
  exportLock.classList.toggle('is-locked', exportState.lockRatio);
  exportLock.setAttribute('aria-pressed', String(exportState.lockRatio));
  if (exportState.lockRatio) syncHeightFromWidth();
});
exportFormat.addEventListener('change', () => {
  if (!exportState) return;
  const isJpg = exportFormat.value === 'jpg';
  bgRow.hidden = isJpg;
  if (isJpg) exportWhiteBg.checked = false;
});
exportScale.addEventListener('change', () => {
  if (!exportState) return;
  const n = parseInt(exportScale.value, 10) || 1;
  exportWInput.value = Math.max(1, Math.round(exportState.originWidth  * n));
  exportHInput.value = Math.max(1, Math.round(exportState.originHeight * n));
});
exportOriginal.addEventListener('click', () => {
  if (!exportState) return;
  exportWInput.value = exportState.originWidth;
  exportHInput.value = exportState.originHeight;
  exportScale.value = '1';
});
exportCancel.addEventListener('click', closeExportModal);
exportConfirm.addEventListener('click', confirmExport);
modalMask.addEventListener('click', e => { if (e.target === modalMask) closeExportModal(); });
insertImageMask.addEventListener('click', e => { if (e.target === insertImageMask) insertImageMask.hidden = true; });

// --- 文件与图片 ---
warningClose.addEventListener('click', hideWarning);
fileInput.addEventListener('change', e => {
  const f = e.target.files?.[0];
  if (f) loadFile(f);
  e.target.value = '';
});

// --- 插入图片 ---
imageInput.addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (file) handleImageFile(file);
  e.target.value = '';
});
imgRatio.addEventListener('change', syncImgRatio);
imgWInput.addEventListener('input', () => {
  if (isSyncingH) return;
  const w = parseFloat(imgWInput.value);
  if (!w || w <= 0) return;
  if (imgRatio.value === 'original') {
    isSyncingW = true;
    imgHInput.value = Math.round(w * (insertImgNaturalH / insertImgNaturalW));
    isSyncingW = false;
  } else if (imgRatio.value !== 'custom') {
    const [rw, rh] = imgRatio.value.split(':').map(Number);
    isSyncingW = true;
    imgHInput.value = Math.round(w * (rh / rw));
    isSyncingW = false;
  }
  updateImagePreview();
});
imgHInput.addEventListener('input', () => {
  if (isSyncingW) return;
  const h = parseFloat(imgHInput.value);
  if (!h || h <= 0) return;
  if (imgRatio.value === 'original') {
    isSyncingH = true;
    imgWInput.value = Math.round(h * (insertImgNaturalW / insertImgNaturalH));
    isSyncingH = false;
  } else if (imgRatio.value !== 'custom') {
    const [rw, rh] = imgRatio.value.split(':').map(Number);
    isSyncingH = true;
    imgWInput.value = Math.round(h * (rw / rh));
    isSyncingH = false;
  }
  updateImagePreview();
});
['imgShape', 'imgUseMask'].forEach(id => {
  $(id).addEventListener('change', updateImagePreview);
});
document.querySelectorAll('input[name="imgFill"]').forEach(el => {
  el.addEventListener('change', updateImagePreview);
});
imgCancel.addEventListener('click', () => { insertImageMask.hidden = true; });
imgConfirm.addEventListener('click', async () => {
  const finalW = parseFloat(imgWInput.value);
  const finalH = parseFloat(imgHInput.value);
  if (!finalW || !finalH || finalW <= 0 || finalH <= 0) { showToast('请输入有效宽高'); return; }

  let finalUrl = insertImgDataUrl;
  if (imgCompress.checked) {
    finalUrl = await compressImage(finalUrl, 1024);
  }

  let hrefValue = finalUrl;
  if (finalUrl.length > 500) {
    const assetId = genAssetId();
    setAsset(
      assetId,
      finalUrl,
      (insertImgFile && insertImgFile.name) || ('image_' + Date.now() + '.png'),
      finalW,
      finalH,
      false
    );
    hrefValue = assetId;
  }

  const shape = imgShape.value;
  const useMask = imgUseMask.checked;
  const fill = document.querySelector('input[name="imgFill"]:checked').value;
  const insertType = document.querySelector('input[name="imgInsert"]:checked').value;
  const par = fill === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';

  let newSvgContent = '';

  if (insertType === 'replace') {
    let defs = '';
    let imgTag = '';
    let maskAttr = '';
    if (useMask && shape !== 'none') {
      const clipId = 'clip_' + Date.now();
      defs += `<defs><clipPath id="${clipId}">`;
      if (shape === 'circle') {
        const r = Math.min(finalW, finalH) / 2;
        defs += `<circle cx="${finalW/2}" cy="${finalH/2}" r="${r}" />`;
      } else if (shape === 'rounded') {
        defs += `<rect width="${finalW}" height="${finalH}" rx="${Math.min(finalW, finalH)*0.15}" />`;
      } else {
        defs += `<rect width="${finalW}" height="${finalH}" />`;
      }
      defs += `</clipPath></defs>`;
      maskAttr = ` clip-path="url(#${clipId})"`;
    }
    imgTag = `<image href="${hrefValue}" width="${finalW}" height="${finalH}" preserveAspectRatio="${par}"${maskAttr} />`;
    newSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${finalW} ${finalH}" width="100%" height="100%">\n  ${defs}\n  ${imgTag}\n</svg>`;

  } else {
    let currentCode = codeEl.value;
    if (!currentCode.trim()) {
      let defs = ''; let imgTag = ''; let maskAttr = '';
      if (useMask && shape !== 'none') {
        const clipId = 'clip_' + Date.now();
        defs += `<defs><clipPath id="${clipId}">`;
        if (shape === 'circle') {
          const r = Math.min(finalW, finalH) / 2;
          defs += `<circle cx="${finalW/2}" cy="${finalH/2}" r="${r}" />`;
        } else if (shape === 'rounded') {
          defs += `<rect width="${finalW}" height="${finalH}" rx="${Math.min(finalW, finalH)*0.15}" />`;
        } else {
          defs += `<rect width="${finalW}" height="${finalH}" />`;
        }
        defs += `</clipPath></defs>`;
        maskAttr = ` clip-path="url(#${clipId})"`;
      }
      imgTag = `<image href="${hrefValue}" width="${finalW}" height="${finalH}" preserveAspectRatio="${par}"${maskAttr} />`;
      newSvgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${finalW} ${finalH}" width="100%" height="100%">\n  ${defs}\n  ${imgTag}\n</svg>`;
    } else {
      let vbW = 100, vbH = 100, vbX = 0, vbY = 0;
      if (currentSvg) {
        const vb = currentSvg.getAttribute('viewBox');
        if (vb) {
          const p = vb.trim().split(/[\s,]+/).map(Number);
          if (p.length === 4) { vbX = p[0]; vbY = p[1]; vbW = p[2]; vbH = p[3]; }
        } else {
          const sz = getSize(currentSvg);
          vbW = sz.width; vbH = sz.height;
        }
      }
      const cx = vbX + vbW / 2;
      const cy = vbY + vbH / 2;
      const imgX = cx - finalW / 2;
      const imgY = cy - finalH / 2;

      let insertStr = '';
      let defsStr = '';
      let maskAttr = '';
      if (useMask && shape !== 'none') {
        const clipId = 'clip_' + Date.now();
        defsStr += `<defs><clipPath id="${clipId}">`;
        if (shape === 'circle') {
          const r = Math.min(finalW, finalH) / 2;
          defsStr += `<circle cx="${imgX + finalW/2}" cy="${imgY + finalH/2}" r="${r}" />`;
        } else if (shape === 'rounded') {
          defsStr += `<rect x="${imgX}" y="${imgY}" width="${finalW}" height="${finalH}" rx="${Math.min(finalW, finalH)*0.15}" />`;
        } else {
          defsStr += `<rect x="${imgX}" y="${imgY}" width="${finalW}" height="${finalH}" />`;
        }
        defsStr += `</clipPath></defs>`;
        maskAttr = ` clip-path="url(#${clipId})"`;
      }
      insertStr = `\n  ${defsStr}\n  <image href="${hrefValue}" x="${imgX}" y="${imgY}" width="${finalW}" height="${finalH}" preserveAspectRatio="${par}"${maskAttr} />\n`;

      const idx = currentCode.lastIndexOf('</svg>');
      if (idx !== -1) {
        newSvgContent = currentCode.slice(0, idx) + insertStr + currentCode.slice(idx);
      } else {
        newSvgContent = currentCode + insertStr;
      }
    }
  }

  codeEl.value = newSvgContent;
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
  insertImageMask.hidden = true;
  showToast('图片已插入');
});

// --- 拖拽 ---
let dragCounter = 0;
window.addEventListener('dragenter', e => {
  if (!e.dataTransfer) return;
  const types = e.dataTransfer.types || [];
  if (!Array.from(types).includes('Files')) return;
  e.preventDefault();
  dragCounter++;
  dropOverlay.hidden = false;
});
window.addEventListener('dragover', e => {
  if (!e.dataTransfer) return;
  const types = e.dataTransfer.types || [];
  if (!Array.from(types).includes('Files')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  try {
    const items = e.dataTransfer.items;
    if (items && items.length > 0 && items[0].kind === 'file') {
      const type = items[0].type || '';
      if (/svg/i.test(type)) dropOverlayText.textContent = '松开以载入 SVG 文件';
      else if (type) dropOverlayText.textContent = `松开以载入：${type}`;
    }
  } catch(_) {}
});
window.addEventListener('dragleave', e => {
  e.preventDefault();
  dragCounter--;
  if (dragCounter <= 0) {
    dragCounter = 0;
    dropOverlay.hidden = true;
    dropOverlayText.textContent = '松开以载入文件（SVG）';
  }
});
window.addEventListener('drop', e => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.hidden = true;
  dropOverlayText.textContent = '松开以载入文件（SVG）';
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
});

// --- 预览背景与缩放 ---
bgBtns.forEach(btn => btn.addEventListener('click', () => setPreviewBg(btn.dataset.bg)));
zoomInBtn.addEventListener('click', () => zoomByButton(1.25));
zoomOutBtn.addEventListener('click', () => zoomByButton(1/1.25));
zoomResetBtn.addEventListener('click', () => { if (!currentSvg) return; fitToView(); });

previewWrap.addEventListener('wheel', e => {
  if (!currentSvg || !modalMask.hidden || !insertImageMask.hidden) return;
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls, .warning-bar')) return;
  e.preventDefault();
  const rect = getPreviewRect();
  zoomAt(e.deltaY < 0 ? 1.15 : 1/1.15, e.clientX - rect.left, e.clientY - rect.top);
}, { passive: false });

// --- 平移捏合 ---
let isPanning = false, panHasMoved = false;
let panStartX = 0, panStartY = 0, panStartTx = 0, panStartTy = 0;
const activePointers = new Map();
let pinchStartDist = 0, pinchStartScale = 1, pinchStartPanX = 0, pinchStartPanY = 0;
let pinchCenterX = 0, pinchCenterY = 0;

previewWrap.addEventListener('pointerdown', e => {
  if (!currentSvg || !modalMask.hidden || !insertImageMask.hidden) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls, .warning-bar')) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    pinchStartScale = previewScale;
    pinchStartPanX = previewPanX;
    pinchStartPanY = previewPanY;
    const rect = getPreviewRect();
    pinchCenterX = (pts[0].x + pts[1].x) / 2 - rect.left;
    pinchCenterY = (pts[0].y + pts[1].y) / 2 - rect.top;
    isPanning = false; panHasMoved = true;
    try { previewWrap.setPointerCapture(e.pointerId); } catch(_) {}
    return;
  }
  isPanning = true; panHasMoved = false;
  panStartX = e.clientX; panStartY = e.clientY;
  panStartTx = previewPanX; panStartTy = previewPanY;
  try { previewWrap.setPointerCapture(e.pointerId); } catch(_) {}
});
previewWrap.addEventListener('pointermove', e => {
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (activePointers.size === 2 && pinchStartDist > 0) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const newScale = clamp(pinchStartScale * (dist / pinchStartDist), 0.05, 20);
    if (newScale !== previewScale) {
      const size = getSize(currentSvg);
      const rect = getPreviewRect();
      const s0 = pinchStartScale, s1 = newScale;
      const offsetX0 = (rect.width - size.width * s0) / 2 + pinchStartPanX;
      const offsetY0 = (rect.height - size.height * s0) / 2 + pinchStartPanY;
      const px = (pinchCenterX - offsetX0) / s0;
      const py = (pinchCenterY - offsetY0) / s0;
      previewPanX = pinchCenterX - px * s1 - (rect.width - size.width * s1) / 2;
      previewPanY = pinchCenterY - py * s1 - (rect.height - size.height * s1) / 2;
      previewScale = s1;
      isFitMode = false;
      applyPreviewTransform();
    }
    return;
  }
  if (!isPanning) return;
  const dx = e.clientX - panStartX, dy = e.clientY - panStartY;
  if (!panHasMoved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) panHasMoved = true;
  if (panHasMoved) {
    previewPanX = panStartTx + dx;
    previewPanY = panStartTy + dy;
    isFitMode = false;
    applyPreviewTransform();
  }
});
function endPan(e) {
  if (activePointers.has(e.pointerId)) activePointers.delete(e.pointerId);
  if (activePointers.size < 2) pinchStartDist = 0;
  if (activePointers.size === 1) {
    const p = activePointers.values().next().value;
    isPanning = true; panHasMoved = false;
    panStartX = p.x; panStartY = p.y;
    panStartTx = previewPanX; panStartTy = previewPanY;
    return;
  }
  if (!isPanning) return;
  isPanning = false;
  try { previewWrap.releasePointerCapture(e.pointerId); } catch(_) {}
}
previewWrap.addEventListener('pointerup', endPan);
previewWrap.addEventListener('pointercancel', endPan);

/* ============================================================
 * 23. 禁止 iOS Safari 页面级双击/双指缩放
 * ============================================================ */
['gesturestart', 'gesturechange', 'gestureend'].forEach(type => {
  document.addEventListener(type, e => e.preventDefault(), { passive: false });
});
let _lastTapEndAt = 0;
previewWrap.addEventListener('touchend', e => {
  // [问题6] 按钮区域不拦截双击，避免误伤缩放/背景切换
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls')) return;
  const now = Date.now();
  if (now - _lastTapEndAt < 300) {
    e.preventDefault();
  }
  _lastTapEndAt = now;
}, { passive: false });

/* ============================================================
 * 24. AI 事件绑定
 * ============================================================ */
btnAI.addEventListener('click', () => {
  if (aiPane.hidden) openAIPanel();
  else closeAIPanel();
});

btnAIModelPlus.addEventListener('pointerdown', (e) => { e.preventDefault(); });
btnAIModelPlus.addEventListener('click', (e) => {
  e.stopPropagation();
  const willShow = aiModelPopup.hidden;
  aiModelPopup.hidden = !willShow;
  if (willShow) { renderAIModelList(); positionAIModelPopup(); }
});

btnAISend.addEventListener('click', () => sendAIMessage());
aiInput.addEventListener('input', function () {
  this.style.height = '32px';
  this.style.height = Math.min(this.scrollHeight, 120) + 'px';
});
aiInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAIMessage(); }
});
aiInput.addEventListener('focus', () => {
  setTimeout(() => {
    if (window.visualViewport && window.visualViewport.height < window.innerHeight - 100) {
      try { aiInput.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
    }
  }, 300);
});

aiModalCancel.addEventListener('click', closeAISettings);
aiModalSave.addEventListener('click', () => {
  const id = editingAIModelId;
  if (!id) return;
  const endpoint = aiModalEndpoint.value.trim();
  const model = aiModalModelId.value.trim();
  const apiKey = aiModalApiKey.value.trim();
  if (!endpoint) { showToast('请填写 API Endpoint'); return; }
  if (!apiKey) { showToast('请填写 API Key'); return; }
  const conf = { endpoint, model, apiKey, tools: !!aiModalTools.checked, vision: !!aiModalVision.checked };
  if (id === 'custom') conf.displayName = aiModalDisplayName.value.trim() || '自定义';
  aiConfig.configs[id] = conf;
  aiConfig.current = id;
  saveAIConfig();
  closeAISettings();
  updateSendState();
  updateAIImageBar();
});
aiModalDelete.addEventListener('click', () => {
  const id = editingAIModelId;
  if (!id) return;
  if (!confirm('删除「' + getModelLabel(id) + '」的配置？')) return;
  delete aiConfig.configs[id];
  if (aiConfig.current === id) aiConfig.current = null;
  saveAIConfig();
  closeAISettings();
  updateSendState();
  updateAIImageBar();
});
aiModalTest.addEventListener('click', testAIConnection);
aiModalEndpoint.addEventListener('input', updateTestBtnState);
aiModalApiKey.addEventListener('input', updateTestBtnState);
aiModalMask.addEventListener('click', (e) => { if (e.target === aiModalMask) closeAISettings(); });

/* ============================================================
 * 25. 资源管理事件绑定
 * ============================================================ */
menuAssetManager.addEventListener('click', () => {
  closeAllMenus();
  openAssetManager();
});
assetManagerClose.addEventListener('click', closeAssetManager);
assetManagerMask.addEventListener('click', (e) => {
  if (e.target === assetManagerMask) closeAssetManager();
});
assetImportBtn.addEventListener('click', () => {
  assetFileInput.value = '';
  assetFileInput.click();
});
assetFileInput.addEventListener('change', (e) => {
  const files = e.target.files;
  importAssetFiles(files);
  e.target.value = '';
});
assetUrlBtn.addEventListener('click', importAssetFromUrl);
// [勾选功能] 清空全部勾选
if (assetClearSelectedBtn) {
  assetClearSelectedBtn.addEventListener('click', clearAllAssetSelections);
}

/* ============================================================
 * 26. 窗口事件
 * ============================================================ */
window.addEventListener('resize', () => {
  invalidatePreviewRect();
  if (appEl.style.height && window.visualViewport && window.visualViewport.height >= window.innerHeight - 100) {
    appEl.style.height = '';
  }
  if (currentSvg) {
    if (isFitMode) fitToView();
    else applyPreviewTransform();
  }
  if (!previewMenu.hidden) positionDropdown(btnPreviewMenu, previewMenu);
  if (!editorMenu.hidden)  positionDropdown(btnEditorMenu,  editorMenu);
  if (!assetMenu.hidden)   positionDropdown(btnAssetMenu,   assetMenu);
  if (!aiModelPopup.hidden) positionAIModelPopup();
});

(function detectScrollbarWidth() {
  const div = document.createElement('div');
  div.style.cssText = 'width:100px;height:100px;overflow:scroll;position:absolute;top:-9999px;left:0;';
  document.body.appendChild(div);
  const w = div.offsetWidth - div.clientWidth;
  div.remove();
  document.documentElement.style.setProperty('--ed-sbw', w + 'px');
})();

if (window.visualViewport) {
  let vvRaf = 0;
  const onVVResize = () => {
    if (vvRaf) return;
    vvRaf = requestAnimationFrame(() => {
      vvRaf = 0;
      const vv = window.visualViewport;
      appEl.style.height = (vv.height < window.innerHeight - 100) ? (vv.height + 'px') : '';
      invalidatePreviewRect();
      if (currentSvg) {
        if (isFitMode) fitToView();
        else applyPreviewTransform();
      }
    });
  };
  window.visualViewport.addEventListener('resize', onVVResize);
}

/* ============================================================
 * 27. 初始化
 * ============================================================ */
loadAIConfig();
const draft = loadDraft();
codeEl.value = draft || DEFAULT_CODE;
setPreviewBg('checker');
recordSnapshot(true);
renderEditor();
renderPreview();
applySplit();
updateUndoRedoMenu();
updateSendState();

})();