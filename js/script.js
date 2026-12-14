(function () {
'use strict';

const $ = id => document.getElementById(id);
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
const menuNewBlankCanvas = $('menuNewBlankCanvas');
const menuResetExample = $('menuResetExample');
const menuClearCode = $('menuClearCode');
const menuThemeToggle = $('menuThemeToggle');
const zoomInBtn     = $('zoomIn');
const zoomOutBtn    = $('zoomOut');
const zoomResetBtn  = $('zoomReset');
const zoomLabel     = zoomResetBtn;
const bgBtns        = Array.from(document.querySelectorAll('.bg-btn'));
const splitterEl    = $('splitter');
const splitterGrips = Array.from(document.querySelectorAll('.tool-grip'));
const btnCreateShape = $('btnCreateShape');
const animControls    = $('animControls');
const btnAnimCycle    = $('btnAnimCycle');
const animCycleIcon   = $('animCycleIcon');
const warningBar   = $('warningBar');
const warningText  = $('warningText');
const warningClose = $('warningClose');
const modalMask      = $('modalMask');
const modalTitle     = $('modalTitle');
const modalSubtitle  = $('modalSubtitle');
const exportTopRow   = $('exportTopRow');
const formatRow      = $('formatRow');
const exportPresetGroup = $('exportPresetGroup');
const exportPresetBtns = Array.from(document.querySelectorAll('.export-preset-btn'));
const exportWInput   = $('exportW');
const exportHInput   = $('exportH');
const exportLock     = $('exportLock');
const exportHint     = $('exportHint');
const exportFormat   = $('exportFormat');
const bgRow          = $('bgRow');
const exportWhiteBg  = $('exportWhiteBg');
const viewBoxRow     = $('viewBoxRow');
const exportScaleViewBox = $('exportScaleViewBox');
const exportOriginal = $('exportOriginal');
const exportCancel   = $('exportCancel');
const exportConfirm  = $('exportConfirm');
const imageFileInput       = $('imageFileInput');
const imageConfigMask      = $('imageConfigMask');
const imageConfigPreview   = $('imageConfigPreview');
const imageConfigRatio     = $('imageConfigRatio');
const imageConfigCustomRow = $('imageConfigCustomRow');
const imageConfigCustomW   = $('imageConfigCustomW');
const imageConfigCustomH   = $('imageConfigCustomH');
const imageConfigClip      = $('imageConfigClip');
const imageConfigCompress  = $('imageConfigCompress');
const imageConfigCancel    = $('imageConfigCancel');
const imageConfigConfirm   = $('imageConfigConfirm');
const imageConfigFillRadios   = Array.from(document.querySelectorAll('input[name="imageConfigFill"]'));
const imageConfigInsertRadios = Array.from(document.querySelectorAll('input[name="imageConfigInsert"]'));
const attrPanel            = $('attrPanel');
const attrPanelTag         = $('attrPanelTag');
const attrPanelId          = $('attrPanelId');
const attrPanelWarning     = $('attrPanelWarning');
const attrPanelBody        = $('attrPanelBody');
const attrPanelClose       = $('attrPanelClose');
const attrPanelLocate      = $('attrPanelLocate');
const menuSetCanvas        = $('menuSetCanvas');
const attrPanelTreeBtn = $('attrPanelTreeBtn');

const btnAI                 = $('btnAI');
const aiPane                = $('aiPane');
const aiMessagesEl          = $('aiMessages');
const aiInput               = $('aiInput');
const btnAISend             = $('btnAISend');
const btnAIModelPlus        = $('btnAIModelPlus');
const aiModelPopup          = $('aiModelPopup');
const aiModalMask           = $('aiModalMask');
const aiModalTitle          = $('aiModalTitle');
const aiModalDisplayNameRow = $('aiModalDisplayNameRow');
const aiModalDisplayName    = $('aiModalDisplayName');
const aiModalEndpoint       = $('aiModalEndpoint');
const aiModalModelId        = $('aiModalModelId');
const aiModalApiKey         = $('aiModalApiKey');
const aiModalTools          = $('aiModalTools');
const aiModalTestResult     = $('aiModalTestResult');
const aiModalDelete         = $('aiModalDelete');
const aiModalTest           = $('aiModalTest');
const aiModalCancel         = $('aiModalCancel');
const aiModalSave           = $('aiModalSave');
const codeAreaEl            = $('codeArea');
const aiImageBar       = $('aiImageBar');
const btnAIAttach      = $('btnAIAttach');
const aiRefFileInput   = $('aiRefFileInput');
const aiModalVision    = $('aiModalVision');

let content       = null;
let CONFIG        = null;
let contentLoaded = false;
let currentLocale = 'zh';
let currentTheme  = 'light';
let currentSvg   = null;
let lastGoodCode = null;
let renderTimer  = null;
let toastTimer   = null;
let draftTimer   = null;
let previewScale = 1;
let previewPanX  = 0;
let previewPanY  = 0;
let exportState  = null;
let isWrapMode   = false;
let splitState = 'default';
let splitRatio = 0.8;
let highlightCurrentLineEnabled = true;
let isFitMode = true;
let animState = 'playing';
const imageImportState = {
  file: null, dataUrl: '', originalW: 0, originalH: 0,
  ratio: 'original', customW: 100, customH: 100,
  clipEnabled: true,
  fillMode: 'slice', insertMode: 'replace',
  compress: true, busy: false
};
let selectedPath = null;
let attrPanelOpen = false;
let attrCommitTimer = 0;
let suppressAttrRebuild = false;
let mobileView = 'code';
let canvasRootMode = false;
let canvasBackPath = null;
let cachedPreviewRect = null;

const MAX_SIDE      = 4096;
const RECENT_COLORS_KEY  = 'svg-editor.recent-colors.v1';
const RECENT_COLORS_MAX  = 8;
const DRAFT_KEY     = 'svg-editor.draft.v1';
const HISTORY_MAX   = 20;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SNAPSHOT_DEBOUNCE_MS     = 500;
const SNAPSHOT_MERGE_WINDOW_MS = SNAPSHOT_DEBOUNCE_MS;
const THEME_KEY  = 'svg-editor.theme.v1';
const LOCALE_KEY = 'svg-editor.locale.v1';

const AI_STORE_KEY = 'svg-editor.ai.v1';
const AI_HISTORY_LIMIT = 10;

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

const ICON_AI = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor" stroke="none"><path d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z"/></svg>';
const ICON_CODE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor" stroke="none"><path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z"/></svg>';

let aiConfig = { configs: {}, current: null };
let aiHistory = [];
let aiSending = false;
let editingAIModelId = null;
let modalTestAbort = null;
let sessionSelectionStart = null;
let sessionSelectionEnd = null;
let sessionCodeSnapshot = null;
let aiDiffLines = new Set();
let aiDiffClearTimer = 0;
const AI_REF_LIMIT = 5;
let aiRefImages = [];

let treeMode = false;
let treeBackPath = null;
let treeSelectedPaths = [];
let treeContextMenuEl = null;
let treeContextPath = null;
const _treeCollapsed = new Set();
let treeSuppressClick = false;

const ANIM_ICON_PLAY = '<polygon points="7,5 19,12 7,19"/>';
const ANIM_ICON_LOOP = '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>';
const ANIM_ICON_STOP = '<rect x="6" y="6" width="12" height="12" rx="1.5"/>';
const FALLBACK_CODE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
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

function resolveAttrLabel(spec, el) {
  if (spec.labelKey) return t(spec.labelKey);
  const tag = el ? (el.localName || '').toLowerCase() : '';
  const isAnim = tag === 'animate' || tag === 'animatetransform'
              || tag === 'animatemotion' || tag === 'animatecolor' || tag === 'set';
  const key = (isAnim ? 'animField.' : 'attr.') + spec.name;
  const translated = t(key);
  if (translated !== key) return translated;
  return spec.name;
}

function getPreviewRect() {
  if (!cachedPreviewRect) cachedPreviewRect = previewHost.getBoundingClientRect();
  return cachedPreviewRect;
}
function invalidatePreviewRect() { cachedPreviewRect = null; }
function stamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}`
       + `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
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
errorEl.setAttribute('role', 'alert');
previewWrap.appendChild(errorEl);
function showError(msg) {
  if (msg) {
    errorEl.innerHTML = '';
    const text = document.createElement('div');
    text.textContent = msg;
    errorEl.appendChild(text);
    const fixBtn = document.createElement('button');
    fixBtn.type = 'button';
    fixBtn.className = 'error__fix';
    fixBtn.textContent = 'AI 修复';
    fixBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleAIFix(msg);
    });
    errorEl.appendChild(fixBtn);
    errorEl.hidden = false;
    warningBar.hidden = true;
  } else {
    errorEl.hidden = true;
    errorEl.innerHTML = '';
  }
}
function handleAIFix(errMessage) {
  const m = errMessage.match(/第\s*(\d+)\s*行/);
  if (!m) { showToast('无法从错误信息中定位行号'); return; }
  const lineNo = parseInt(m[1], 10);
  const lines = codeEl.value.split('\n');
  if (lineNo < 1 || lineNo > lines.length) { showToast('错误行超出代码范围'); return; }

  const currentId = aiConfig.current;
  if (!currentId || !isAIConfigured(currentId)) {
    showToast('请先配置 AI 模型');
    openAISettings(currentId || 'deepseek');
    return;
  }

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
    codeEl.focus({ preventScroll: true });
    codeEl.setSelectionRange(startOffset, endOffset);
  } catch (_) {}

  openAIPanel();
  const prompt = '我的 SVG 代码报错："' + errMessage + '"\n\n' +
    '我已经选中了错误附近的代码（第 ' + (startLine + 1) + ' 到 ' + (endLine + 1) + ' 行）。\n' +
    '请只修复其中的错误，保持其他部分不变，只返回修复后的这段代码，不要包含 <svg> 根标签，不要 markdown 包裹。';
  aiInput.value = prompt;
  aiInput.dispatchEvent(new Event('input'));
  sendAIMessage(true);
}

function computeDiffLines(oldCode, newCode) {
  const oldLines = new Set(oldCode.split('\n').map(l => l.trim()).filter(Boolean));
  const newLines = newCode.split('\n');
  const changed = new Set();
  newLines.forEach((line, i) => {
    const t = line.trim();
    if (t && !oldLines.has(t)) changed.add(i + 1);
  });
  return changed;
}

function markAIDiff(oldCode, newCode) {
  const changed = computeDiffLines(oldCode, newCode);
  const totalLines = newCode.split('\n').length;
  if (changed.size === 0 || changed.size > totalLines * 0.5) {
    aiDiffLines.clear();
  } else {
    aiDiffLines = changed;
  }
  lineNodes.forEach((node, i) => {
    if (aiDiffLines.has(i + 1)) node.classList.add('is-diff-changed');
    else node.classList.remove('is-diff-changed');
  });
  clearTimeout(aiDiffClearTimer);
  aiDiffClearTimer = setTimeout(clearAIDiff, 2500);
}

function clearAIDiff() {
  aiDiffLines.clear();
  lineNodes.forEach(node => node.classList.remove('is-diff-changed'));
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
  [menuCopySvg, menuSavePng, menuSaveSvg]
    .forEach(b => b.disabled = !ok);
}
function loadSavedTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'dark') return 'dark';
  } catch (_) {}
  return 'light';
}
function applyTheme(theme) {
  if (theme !== 'dark') theme = 'light';
  currentTheme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  updateThemeMenuState();
}
function updateThemeMenuState() {
  if (!menuThemeToggle) return;
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  menuThemeToggle.textContent = t('theme.' + next);
}
function detectLocale() {
  try {
    const saved = localStorage.getItem(LOCALE_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch (_) {}
  const lang = (navigator.language || '').toLowerCase();
  return /^zh/.test(lang) ? 'zh' : 'en';
}
function t(key, params) {
  const parts = String(key).split('.');
  let cur = content && content[currentLocale];
  for (const p of parts) {
    if (!cur || typeof cur !== 'object') { cur = null; break; }
    cur = cur[p];
  }
  if (cur == null) {
    let fb = content && content.zh;
    for (const p of parts) {
      if (!fb || typeof fb !== 'object') { fb = null; break; }
      fb = fb[p];
    }
    cur = fb != null ? fb : key;
  }
  if (typeof cur !== 'string') cur = key;
  return params
    ? cur.replace(/\{(\w+)\}/g, (_, k) => params[k] != null ? params[k] : '')
    : cur;
}
function buildFallbackConfig() {
  return {
    animSpecs: [],
    posAttrs: {},
    posAttrTextarea: ['d', 'points'],
    pathLengthTags: ['rect','circle','ellipse','line','image','use','text','tspan','path','polyline','polygon'],
    fillSpecs: [
      { name: 'fill', type: 'color' },
      { name: 'stroke', type: 'color' },
      { name: 'opacity', type: 'number', step: 0.1, min: 0, max: 1 }
    ],
    strokeAdvSpecs: [],
    refSpecs: [],
    refUnitSpecs: [],
    renderSpecs: [],
    interactSpecs: [],
    textBaseSpecs: [],
    textAdvSpecs: [],
    transformSpecs: [
      { key: 'tx', labelKey: 'field.translateX', step: 1, animKey: 'translate-tx' },
      { key: 'ty', labelKey: 'field.translateY', step: 1, animKey: 'translate-ty' },
      { key: 'rot', labelKey: 'field.rotation', step: 1, animKey: 'rotate' },
      { key: 'rotCx', labelKey: 'field.rotCenterX', step: 1 },
      { key: 'rotCy', labelKey: 'field.rotCenterY', step: 1 },
      { key: 'scale', labelKey: 'field.scale', step: 0.1, min: 0, animKey: 'scale' },
      { key: 'skewX', labelKey: 'field.skewX', step: 1 },
      { key: 'skewY', labelKey: 'field.skewY', step: 1 }
    ],
    canvasPresets: [
      { key: 'ratio1_1', mode: 'ratio', ratio: 1 }
    ],
    presetColors: ['#000000', '#ffffff', '#2563eb'],
    vbLabels: ['minX', 'minY', 'width', 'height'],
    parOptions: ['', 'xMidYMid meet']
  };
}
async function loadContentAndConfig() {
  currentLocale = detectLocale();
  try { localStorage.setItem(LOCALE_KEY, currentLocale); } catch (_) {}
  try {
    const [contentRes, configRes] = await Promise.all([
      fetch('./data/i18n.json', { cache: 'no-cache' }),
      fetch('./data/config.json', { cache: 'no-cache' })
    ]);
    if (!contentRes.ok) throw new Error('i18n.json HTTP ' + contentRes.status);
    if (!configRes.ok) throw new Error('config.json HTTP ' + configRes.status);
    content = await contentRes.json();
    CONFIG  = await configRes.json();
    contentLoaded = true;
  } catch (err) {
    console.warn('[i18n] 资源加载失败，回退到内置 fallback：', err);
    content = { zh: {}, en: {} };
    CONFIG  = buildFallbackConfig();
    contentLoaded = false;
  }
  if (!content[currentLocale]) currentLocale = 'zh';
}
function applyI18n() {
  if (!contentLoaded) return;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.dataset.i18nTitle;
    if (key) el.title = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (key) el.placeholder = t(key);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.dataset.i18nAria;
    if (key) el.setAttribute('aria-label', t(key));
  });
  const titleEl = document.querySelector('title[data-i18n]');
  if (titleEl) {
    const key = titleEl.dataset.i18n;
    if (key) document.title = t(key);
  }
}
function getExampleCode() {
  if (content && content[currentLocale] && content[currentLocale].example && content[currentLocale].example.code) {
    return content[currentLocale].example.code;
  }
  if (content && content.zh && content.zh.example && content.zh.example.code) {
    return content.zh.example.code;
  }
  return FALLBACK_CODE;
}

function parseSVG(code) {
  const doc = new DOMParser().parseFromString(code, 'image/svg+xml');
  const errNode = doc.querySelector('parsererror');
  if (errNode) {
    const detail = (errNode.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    const lineInfo = extractErrorLine(errNode.textContent || '');
    const linePart = lineInfo ? t('toast.lineNear', { line: lineInfo.line }) : '';
    throw new Error(t('toast.svgSyntaxError', { detail, line: linePart }));
  }
  const root = doc.documentElement;
  if (!root || root.nodeName.toLowerCase() !== 'svg') {
    throw new Error(t('toast.rootMustBeSvg'));
  }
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
  const DANGEROUS = new Set(['script','iframe','object','embed','meta','link']);
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
  const toRemove = [];
  nodes.forEach(el => {
    const tag = (el.nodeName || '').toLowerCase();
    if (DANGEROUS.has(tag)) { toRemove.push(el); return; }

    if (tag === 'style' && el.textContent) {
      let css = el.textContent;
      css = css.replace(/@import[^;]*;/gi, '');
      css = css.replace(/javascript\s*:/gi, '');
      css = css.replace(/expression\s*\(/gi, '');
      el.textContent = css;
    }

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
const RESOURCE_TAGS = ['image','use','feimage'];
function detectExternalRefs(root) {
  const refs = [];
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of nodes) {
    const tag = el.nodeName.toLowerCase();
    if (!RESOURCE_TAGS.includes(tag)) continue;
    const href = el.getAttribute('href') || el.getAttribute('xlink:href');
    if (!href) continue;
    const v = href.trim();
    if (!v || v.startsWith('data:') || v.startsWith('#')) continue;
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
        const ratio = (width != null && height != null)
          ? Math.min(width / p[2], height / p[3]) : 1;
        clone.setAttribute('viewBox', [p[0], p[1], p[2] * ratio, p[3] * ratio].join(' '));
      }
    }
  }
  let xml = new XMLSerializer().serializeToString(clone);
  if (!/^\s*<\?xml/.test(xml)) xml = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
  return xml;
}

const shadow = previewHost.attachShadow({ mode: 'open' });
shadow.innerHTML = `
  <style>
    :host { display: block; width: 100%; height: 100%; }
    .stage {
      position: relative; width: 100%; height: 100%;
      overflow: hidden; background: #ffffff;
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
      transform-origin: center center;
      will-change: transform; transition: opacity .2s;
      outline: 1px solid rgba(200, 200, 200, 0.5);
      outline-offset: -1px;
    }
    .canvas > * { display: block; }
    .canvas a, .canvas a * { pointer-events: none; cursor: default; }
    .stage.is-stale .canvas { opacity: 0.35; }
    .selection-overlay {
      position: absolute; inset: 0;
      pointer-events: none;
      z-index: 10;
    }
    .selection-box {
      position: absolute;
      pointer-events: none;
      box-sizing: border-box;
      background:
        repeating-linear-gradient(to right, #2563eb 0 5px, transparent 5px 9px) 0 0 / 100% 1.5px no-repeat,
        repeating-linear-gradient(to right, #2563eb 0 5px, transparent 5px 9px) 0 100% / 100% 1.5px no-repeat,
        repeating-linear-gradient(to bottom, #2563eb 0 5px, transparent 5px 9px) 0 0 / 1.5px 100% no-repeat,
        repeating-linear-gradient(to bottom, #2563eb 0 5px, transparent 5px 9px) 100% 0 / 1.5px 100% no-repeat,
        rgba(37, 99, 235, 0.04);
    }
  </style>
  <div class="stage bg-checker">
    <div class="canvas"></div>
    <div class="selection-overlay"></div>
  </div>
`;
const stageEl  = shadow.querySelector('.stage');
const canvasEl = shadow.querySelector('.canvas');
const selectionOverlayEl = shadow.querySelector('.selection-overlay');
class DomRenderer {
  constructor() { this.host = null; this.type = 'dom'; }
  getType() { return this.type; }
  async mount(hostEl, svgRoot, size) {
    this.host = hostEl;
    const node = document.importNode(svgRoot, true);
    node.setAttribute('width',  String(Math.round(size.width)));
    node.setAttribute('height', String(Math.round(size.height)));
    hostEl.replaceChildren(node);
    try {
      const anims = node.querySelectorAll(
        'animate, animateTransform, animateMotion, animateColor, set'
      );
      anims.forEach(a => { try { a.beginElement(); } catch (_) {} });
    } catch (_) {}
  }
  unmount() { if (this.host) this.host.replaceChildren(); }
  destroy() { this.unmount(); this.host = null; }
  async exportBlob({ markup, width, height, format, whiteBg }) {
    return canvas2dExportBlob(markup, width, height, format, whiteBg);
  }
}
const domRenderer = new DomRenderer();
if (window.ResizeObserver) {
  const previewResizeObserver = new ResizeObserver(() => {
    invalidatePreviewRect();
    if (currentSvg) {
      if (isFitMode) fitToView();
      else applyPreviewTransform();
    } else {
      scheduleRefreshSelectionOverlay();
    }
  });
  previewResizeObserver.observe(previewWrap);
}

async function canvas2dExportBlob(markup, width, height, format, whiteBg) {
  const isJpg = format === 'jpg';
  const needWhite = isJpg || whiteBg;
  const mime = isJpg ? 'image/jpeg' : `image/${format}`;
  const quality = (format === 'png') ? undefined : 0.92;
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no-canvas');
  if (needWhite) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height); }
  const blobUrl = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
  const img = new Image();
  try {
    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('render'));
      img.src = blobUrl;
    });
    ctx.drawImage(img, 0, 0, width, height);
  } finally { URL.revokeObjectURL(blobUrl); }
  const needsManualImageDraw = (() => {
    if (!/<image\b[^>]*(?:href|xlink:href)\s*=\s*["']data:/i.test(markup)) return false;
    const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
    const imgs = doc.querySelectorAll('image');
    for (const im of imgs) {
      const par  = im.getAttribute('preserveAspectRatio') || '';
      const clip = im.getAttribute('clip-path') || '';
      if (/slice/i.test(par) || /url\(#/.test(clip)) return true;
    }
    return false;
  })();
  if (needsManualImageDraw) {
    try {
      await drawDataImagesToCanvas(ctx, markup, width, height);
    } catch (err) {
      console.warn('[export] 手动补画图片失败：', err);
    }
  }
  const blob = await new Promise(res => canvas.toBlob(res, mime, quality));
  if (!blob) throw new Error('png');
  return blob;
}
const _imgCache = new Map();
function loadImageFromUrl(url) {
  if (!url) return Promise.reject(new Error('url'));
  if (_imgCache.has(url)) return Promise.resolve(_imgCache.get(url));
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      if (_imgCache.size >= 20) {
        const firstKey = _imgCache.keys().next().value;
        _imgCache.delete(firstKey);
        if (typeof firstKey === 'string' && firstKey.startsWith('blob:')) {
          try { URL.revokeObjectURL(firstKey); } catch (_) {}
        }
      }
      _imgCache.set(url, im);
      res(im);
    };
    im.onerror = () => rej(new Error('img'));
    im.src = url;
  });
}
function applyClipShapeToCtx(ctx, shapeEl, sx, sy, offsetX, offsetY) {
  const tag = shapeEl.localName.toLowerCase();
  const num = (a, d) => { const v = parseFloat(shapeEl.getAttribute(a)); return isFinite(v) ? v : d; };
  ctx.beginPath();
  if (tag === 'rect') {
    const x = num('x', 0), y = num('y', 0);
    const w = num('width', 0), h = num('height', 0);
    const rx = num('rx', 0), ry = num('ry', 0);
    const px = x * sx + offsetX, py = y * sy + offsetY;
    const pw = w * sx, ph = h * sy;
    const r = Math.min(rx * sx, ry * sy, pw / 2, ph / 2);
    if (r > 0) {
      ctx.moveTo(px + r, py);
      ctx.arcTo(px + pw, py, px + pw, py + ph, r);
      ctx.arcTo(px + pw, py + ph, px, py + ph, r);
      ctx.arcTo(px, py + ph, px, py, r);
      ctx.arcTo(px, py, px + pw, py, r);
      ctx.closePath();
    } else {
      ctx.rect(px, py, pw, ph);
    }
  } else if (tag === 'circle') {
    const cx = num('cx', 0), cy = num('cy', 0), r = num('r', 0);
    ctx.arc(cx * sx + offsetX, cy * sy + offsetY, r * Math.min(Math.abs(sx), Math.abs(sy)), 0, Math.PI * 2);
  } else if (tag === 'ellipse') {
    const cx = num('cx', 0), cy = num('cy', 0);
    const rx = num('rx', 0), ry = num('ry', 0);
    ctx.ellipse(cx * sx + offsetX, cy * sy + offsetY, Math.abs(rx * sx), Math.abs(ry * sy), 0, 0, Math.PI * 2);
  } else if (tag === 'polygon' || tag === 'polyline') {
    const pointsStr = shapeEl.getAttribute('points') || '';
    const nums = pointsStr.trim().split(/[\s,]+/).map(Number).filter(n => isFinite(n));
    if (nums.length < 4) return;
    ctx.moveTo(nums[0] * sx + offsetX, nums[1] * sy + offsetY);
    for (let i = 2; i < nums.length; i += 2) {
      ctx.lineTo(nums[i] * sx + offsetX, nums[i + 1] * sy + offsetY);
    }
    ctx.closePath();
  }
}
function computeParDrawRect(img, boxX, boxY, boxW, boxH, par) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  if (!iw || !ih) return null;
  const meet = par.includes('meet');
  const isSlice = !meet;
  let dw, dh, dx, dy;
  const sx = 0, sy = 0, sw = iw, sh = ih;
  if (isSlice) {
    const k = Math.max(boxW / iw, boxH / ih);
    dw = iw * k; dh = ih * k;
    dx = boxX + (boxW - dw) / 2;
    dy = boxY + (boxH - dh) / 2;
  } else {
    const k = Math.min(boxW / iw, boxH / ih);
    dw = iw * k; dh = ih * k;
    dx = boxX + (boxW - dw) / 2;
    dy = boxY + (boxH - dh) / 2;
  }
  return { sx, sy, sw, sh, dx, dy, dw, dh, needClip: isSlice };
}
function computeParDrawRectLocal(img, x, y, w, h, par) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  if (!iw || !ih) return null;
  const isSlice = !par.includes('meet');
  let dw, dh, dx, dy;
  const sx = 0, sy = 0, sw = iw, sh = ih;
  if (isSlice) {
    const k = Math.max(w / iw, h / ih);
    dw = iw * k; dh = ih * k;
    dx = x + (w - dw) / 2;
    dy = y + (h - dh) / 2;
  } else {
    const k = Math.min(w / iw, h / ih);
    dw = iw * k; dh = ih * k;
    dx = x + (w - dw) / 2;
    dy = y + (h - dh) / 2;
  }
  return { sx, sy, sw, sh, dx, dy, dw, dh };
}
async function drawDataImagesToCanvas(ctx, markup, canvasW, canvasH) {
  const domRoot = canvasEl.firstElementChild;
  const domHasImages = domRoot
    && domRoot.localName && domRoot.localName.toLowerCase() === 'svg'
    && domRoot.querySelector('image');

  if (domHasImages) {
    try {
      await drawDataImagesFromDom(ctx, domRoot, canvasW, canvasH);
      return;
    } catch (err) {
      console.warn('[export] DOM 方式绘制图片失败，降级到 markup 方式：', err);
    }
  }
  await drawDataImagesFromMarkup(ctx, markup, canvasW, canvasH);
}
async function drawDataImagesFromDom(ctx, svgRoot, canvasW, canvasH) {
  let svgW = 0, svgH = 0;
  try {
    svgW = svgRoot.width.baseVal.value;
    svgH = svgRoot.height.baseVal.value;
  } catch (_) {}
  if (!svgW || svgW <= 0 || !svgH || svgH <= 0) {
    const vb = svgRoot.getAttribute('viewBox');
    if (vb) {
      const p = vb.trim().split(/[\s,]+/).map(Number);
      if (p.length === 4 && p[2] > 0 && p[3] > 0) {
        const firstEl = svgRoot.querySelector('image, rect, circle, path, g');
        if (firstEl) {
          try {
            const c = firstEl.getCTM();
            if (c && c.a > 0 && c.d > 0) {
              svgW = p[2] * c.a;
              svgH = p[3] * c.d;
            }
          } catch (_) {}
        }
      }
    }
  }
  if (!svgW || svgW <= 0) svgW = svgRoot.clientWidth || canvasW;
  if (!svgH || svgH <= 0) svgH = svgRoot.clientHeight || canvasH;
  const scaleX = canvasW / svgW;
  const scaleY = canvasH / svgH;
  const clipMap = {};
  svgRoot.querySelectorAll('clipPath').forEach(cp => {
    const id = cp.getAttribute('id');
    if (id) clipMap[id] = cp.firstElementChild;
  });
  const images = Array.from(svgRoot.querySelectorAll('image'));
  for (const imgEl of images) {
    const href = imgEl.getAttribute('href') || imgEl.getAttribute('xlink:href');
    if (!href || !href.startsWith('data:')) continue;
    let im;
    try { im = await loadImageFromUrl(href); } catch (_) { continue; }
    const x = parseFloat(imgEl.getAttribute('x')) || 0;
    const y = parseFloat(imgEl.getAttribute('y')) || 0;
    const w = parseFloat(imgEl.getAttribute('width'));
    const h = parseFloat(imgEl.getAttribute('height'));
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) continue;
    const par = imgEl.getAttribute('preserveAspectRatio') || 'xMidYMid meet';
    const drawRect = computeParDrawRectLocal(im, x, y, w, h, par);
    if (!drawRect) continue;
    let ctm = null;
    try { ctm = imgEl.getCTM(); } catch (_) {}
    if (!ctm) {
      const vb = svgRoot.getAttribute('viewBox');
      if (vb) {
        const p = vb.trim().split(/[\s,]+/).map(Number);
        if (p.length === 4 && p[2] > 0 && p[3] > 0) {
          const s = Math.min(canvasW / p[2], canvasH / p[3]);
          ctm = { a: s, b: 0, c: 0, d: s, e: -p[0] * s, f: -p[1] * s };
        }
      }
      if (!ctm) continue;
    }
    const clipAttr = imgEl.getAttribute('clip-path') || '';
    const cidMatch = clipAttr.match(/url\(#([^)]+)\)/);
    const clipEl = cidMatch ? clipMap[cidMatch[1]] : null;
    ctx.save();
    ctx.setTransform(
      ctm.a * scaleX, ctm.b * scaleY,
      ctm.c * scaleX, ctm.d * scaleY,
      ctm.e * scaleX, ctm.f * scaleY
    );
    if (clipEl) {
      applyClipShapeToCtx(ctx, clipEl, 1, 1, 0, 0);
      ctx.clip();
    }
    ctx.drawImage(
      im,
      drawRect.sx, drawRect.sy, drawRect.sw, drawRect.sh,
      drawRect.dx, drawRect.dy, drawRect.dw, drawRect.dh
    );
    ctx.restore();
  }
}
async function drawDataImagesFromMarkup(ctx, markup, canvasW, canvasH) {
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root) return;

  let vb = { x: 0, y: 0, w: canvasW, h: canvasH };
  const vbAttr = root.getAttribute('viewBox');
  if (vbAttr) {
    const p = vbAttr.trim().split(/[\s,]+/).map(Number);
    if (p.length === 4 && p[2] > 0 && p[3] > 0) {
      vb = { x: p[0], y: p[1], w: p[2], h: p[3] };
    }
  }
  const sx = canvasW / vb.w;
  const sy = canvasH / vb.h;
  const offsetX = -vb.x * sx;
  const offsetY = -vb.y * sy;
  const clipMap = {};
  root.querySelectorAll('clipPath').forEach(cp => {
    const id = cp.getAttribute('id');
    if (!id) return;
    const shape = cp.firstElementChild;
    if (shape) clipMap[id] = shape;
  });
  const images = [];
  root.querySelectorAll('image').forEach(img => {
    const href = img.getAttribute('href') || img.getAttribute('xlink:href');
    if (!href || !href.startsWith('data:')) return;
    const x = parseFloat(img.getAttribute('x'));
    const y = parseFloat(img.getAttribute('y'));
    const w = parseFloat(img.getAttribute('width'));
    const h = parseFloat(img.getAttribute('height'));
    if (!isFinite(w) || !isFinite(h) || w <= 0 || h <= 0) return;
    const par = img.getAttribute('preserveAspectRatio') || 'xMidYMid meet';
    const clipAttr = img.getAttribute('clip-path') || '';
    const cidMatch = clipAttr.match(/url\(#([^)]+)\)/);
    const clipEl = cidMatch ? clipMap[cidMatch[1]] : null;
    images.push({ href, x: isFinite(x) ? x : 0, y: isFinite(y) ? y : 0, w, h, par, clipEl });
  });
  for (const t of images) {
    let im;
    try { im = await loadImageFromUrl(t.href); } catch (_) { continue; }
    const drawRect = computeParDrawRect(
      im, t.x * sx + offsetX, t.y * sy + offsetY, t.w * sx, t.h * sy, t.par
    );
    if (!drawRect) continue;
    ctx.save();
    if (t.clipEl) {
      applyClipShapeToCtx(ctx, t.clipEl, sx, sy, offsetX, offsetY);
      ctx.clip();
    } else if (drawRect.needClip) {
      ctx.beginPath();
      ctx.rect(t.x * sx + offsetX, t.y * sy + offsetY, t.w * sx, t.h * sy);
      ctx.clip();
    }
    ctx.drawImage(
      im,
      drawRect.sx, drawRect.sy, drawRect.sw, drawRect.sh,
      drawRect.dx, drawRect.dy, drawRect.dw, drawRect.dh
    );
    ctx.restore();
  }
}

function applyPreviewTransform() {
  if (!currentSvg) return;
  const s = previewScale;
  canvasEl.style.transformOrigin = 'center center';
  canvasEl.style.transform =
    `translate(calc(-50% + ${previewPanX}px), calc(-50% + ${previewPanY}px)) ` +
    `scale(${s})`;
  zoomLabel.textContent = Math.round(s * 100) + '%';
  scheduleRefreshSelectionOverlay();
}
function fitToView() {
  if (!currentSvg) return;
  const size = getSize(currentSvg);
  const rect = getPreviewRect();
  const pad = 40;
  const s = Math.min((rect.width - pad) / size.width, (rect.height - pad) / size.height, 1);
  previewScale = clamp(s, 0.05, 20);
  previewPanX = 0;
  previewPanY = 0;
  isFitMode = true;
  applyPreviewTransform();
}
function updateBadge(width, height) {
  badge.textContent = `${Math.round(width)} × ${Math.round(height)}`;
  badge.hidden = false;
}
function hasAnySvgAnimation() {
  if (!currentSvg) return false;
  return currentSvg.querySelector('animate, animateTransform, animateMotion, animateColor, set') !== null;
}
function updateAnimControls() {
  if (!animControls) return;
  const has = hasAnySvgAnimation();
  animControls.hidden = !has;
  if (!has) return;

  let iconHtml, fill, stroke, strokeW, titleKey;
  if (animState === 'playing') {
    iconHtml = ANIM_ICON_PLAY; fill = 'currentColor'; stroke = 'none'; strokeW = null;
    titleKey = 'preview.animPlay';
  } else if (animState === 'looping') {
    iconHtml = ANIM_ICON_LOOP; fill = 'none'; stroke = 'currentColor'; strokeW = '2.4';
    titleKey = 'preview.animLoop';
  } else {
    iconHtml = ANIM_ICON_STOP; fill = 'currentColor'; stroke = 'none'; strokeW = null;
    titleKey = 'preview.animStop';
  }
  animCycleIcon.innerHTML = iconHtml;
  animCycleIcon.setAttribute('fill', fill);
  animCycleIcon.setAttribute('stroke', stroke);
  if (strokeW) {
    animCycleIcon.setAttribute('stroke-width', strokeW);
    animCycleIcon.setAttribute('stroke-linecap', 'round');
    animCycleIcon.setAttribute('stroke-linejoin', 'round');
  } else {
    animCycleIcon.removeAttribute('stroke-width');
    animCycleIcon.removeAttribute('stroke-linecap');
    animCycleIcon.removeAttribute('stroke-linejoin');
  }
  const title = t(titleKey) || titleKey;
  btnAnimCycle.title = title;
  btnAnimCycle.setAttribute('aria-label', title);
}

function applyAnimState() {
  const svg = canvasEl.firstElementChild;
  if (!svg) return;
  const anims = svg.querySelectorAll('animate, animateTransform, animateMotion, animateColor, set');
  anims.forEach(a => {
    if (a._endHandler) {
      try { a.removeEventListener('end', a._endHandler); } catch (_) {}
      a._endHandler = null;
    }
  });

  if (animState === 'stopped') {
    try { svg.pauseAnimations(); } catch (_) {}
    return;
  }
  if (animState === 'playing') {
    const totalCount = anims.length;
    let endedCount = 0;
    try { svg.unpauseAnimations(); } catch (_) {}
    anims.forEach(a => {
      a.setAttribute('repeatCount', '1');
      const handler = () => {
        endedCount++;
        if (endedCount >= totalCount && animState === 'playing') {
          animState = 'stopped';
          try { svg.pauseAnimations(); } catch (_) {}
          updateAnimControls();
        }
      };
      a._endHandler = handler;
      try { a.addEventListener('end', handler); } catch (_) {}
      try { a.beginElement(); } catch (_) {}
    });
  } else if (animState === 'looping') {
    anims.forEach(a => {
      a.setAttribute('repeatCount', 'indefinite');
      try { a.beginElement(); } catch (_) {}
    });
    try { svg.unpauseAnimations(); } catch (_) {}
  }
}
function cycleAnimState() {
  if (animState === 'playing') animState = 'looping';
  else if (animState === 'looping') animState = 'stopped';
  else animState = 'playing';
  applyAnimState();
  updateAnimControls();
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
    closeAttrPanel();
    updateAnimControls();
    return;
  }
  if (code === lastGoodCode) {
    showError('');
    stageEl.classList.remove('is-stale');
    return;
  }
  let svg;
  try { svg = parseSVG(code); }
  catch (err) {
    showError(err.message || t('toast.parseFailed', { msg: '' }));
    locateErrorInEditor(err.message);
    stageEl.classList.add('is-stale');
    return;
  }
  showError('');
  stageEl.classList.remove('is-stale');
  currentSvg = svg;
  lastGoodCode = code;
  const refs = detectExternalRefs(svg);
  if (refs.length > 0) {
    const first = refs[0];
    const shown = first.length > 50 ? first.slice(0, 50) + '…' : first;
    const suffix = refs.length > 1 ? ' +' + (refs.length - 1) : '';
    showWarning(t('preview.externalRefWarning', { refs: shown + suffix }));
  } else { hideWarning(); }
  const size = getSize(svg);
  try {
    await domRenderer.mount(canvasEl, svg, size);
  } catch (err) {
    console.error(err);
    showToast(t('toast.renderFailed', { msg: err.message || '' }));
    return;
  }
  applyAnimState();
  updateAnimControls();
  updateBadge(size.width, size.height);
  if (isFitMode) fitToView();
  updateButtons();
  if (selectedPath) {
    const parsedEl = resolvePath(currentSvg, selectedPath);
    const mismatch = parsedEl && (
      (_selectedElementId && parsedEl.getAttribute('id') !== _selectedElementId) ||
      (!_selectedElementId && _selectedElementTag && parsedEl.localName !== _selectedElementTag)
    );
    const svgVisible = canvasEl.firstElementChild;
    const visibleEl = svgVisible ? resolvePath(svgVisible, selectedPath) : null;
    if (visibleEl && visibleEl !== svgVisible && !mismatch) {
      applySelectionOutline(visibleEl);
      if (!suppressAttrRebuild && attrPanelOpen) rebuildAttrPanel();
    } else {
      clearSelection();
    }
  }
}
function locateErrorInEditor(msg) {
  const m = msg.match(/第\s*(\d+)\s*行/);
  if (!m) return;
  const lineNo = parseInt(m[1], 10);
  if (!lineNo) return;
  const lines = codeEl.value.split('\n');
  let offset = 0;
  for (let i = 0; i < lineNo - 1 && i < lines.length; i++) offset += lines[i].length + 1;
  const lineHeight = parseFloat(getComputedStyle(codeEl).lineHeight) || 21;
  const padTop = parseFloat(getComputedStyle(codeEl).paddingTop) || 0;
  codeEl.scrollTop = Math.max(0, (lineNo - 2) * lineHeight - codeEl.clientHeight / 3 + padTop);
  syncScroll();
  try { codeEl.setSelectionRange(offset, offset + (lines[lineNo - 1] || '').length); } catch(_) {}
}
function schedulePreviewRender() {
  clearTimeout(renderTimer);
  const code = codeEl.value;
  const delay = code.length > 500000 ? 600 : 250;
  renderTimer = setTimeout(renderPreview, delay);
}

function isIOSLike() {
  if (navigator.userAgentData) return navigator.userAgentData.platform === 'iOS';
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
         (navigator.maxTouchPoints > 2 && /Macintosh/.test(navigator.userAgent));
}
async function saveWithFilePicker(blob, filename) {
  const ext = blob.type === 'image/jpeg' ? 'jpg'
            : blob.type === 'image/webp' ? 'webp'
            : blob.type === 'image/svg+xml' ? 'svg' : 'png';
  const types = [{ description: 'File', accept: { [blob.type]: ['.' + ext] } }];
  const handle = await window.showSaveFilePicker({ suggestedName: filename, types });
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
  showToast(t('toast.saved'));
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
      showToast(t('toast.shareFailed', { msg: (err && err.message) || '' }));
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
    showToast(t('toast.svgSaved', { w: width, h: height }));
  } catch (err) {
    console.error(err);
    showToast(t('toast.svgSaveFailed', { msg: err.message || '' }));
  }
}
async function exportImage(width, height, format, whiteBg, scaleViewBox) {
  if (!currentSvg) return;
  try {
    const markup = serializeSVG(currentSvg, width, height, scaleViewBox);
    const blob = await domRenderer.exportBlob({ markup, width, height, format, whiteBg });
    const ext = blob.type === 'image/jpeg' ? 'jpg'
              : blob.type === 'image/webp' ? 'webp' : 'png';
    downloadBlob(blob, `svg-${stamp()}.${ext}`);
    const bgLabel = whiteBg ? t('export.whiteBgLabel') : t('export.transparentLabel');
    showToast(t('toast.imageSaved', {
      ext: ext.toUpperCase(),
      w: width,
      h: height,
      bg: bgLabel
    }));
  } catch (err) {
    console.error(err);
    showToast(t('toast.imageExportFailed', { msg: err.message || '' }));
  }
}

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
function applySplit() {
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

  const SNAP_THRESHOLD = 30;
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
  if (wasMax && currentSvg) { requestAnimationFrame(() => { invalidatePreviewRect(); fitToView(); }); }
}

splitterEl.addEventListener('pointerdown', onSplitterPointerDown);
splitterEl.addEventListener('pointermove', onSplitterPointerMove);
splitterEl.addEventListener('pointerup', onSplitterPointerUp);
splitterEl.addEventListener('pointercancel', onSplitterPointerUp);

function syncScroll() {
  const top = codeEl.scrollTop, left = codeEl.scrollLeft;
  highlightEl.scrollTop = top;
  highlightEl.scrollLeft = left;
  gutterEl.scrollTop = top;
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
  gutterEl.style.minWidth = `calc(${digits}ch + 22px)`;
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
let _lineOffsets = null;
let _lineOffsetsStamp = -1;
function invalidateLineOffsets() {
  _lineOffsets = null;
  _lineOffsetsStamp = -1;
}
function getLineOffsets() {
  const text = codeEl.value;
  const stamp = text.length * 31
              + (text.charCodeAt(0) || 0)
              + (text.charCodeAt(text.length - 1) || 0);
  if (_lineOffsets && _lineOffsetsStamp === stamp) return _lineOffsets;
  const offsets = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) offsets.push(i + 1);
  }
  _lineOffsets = offsets;
  _lineOffsetsStamp = stamp;
  return offsets;
}
function posToLineNo(pos) {
  const offs = getLineOffsets();
  let lo = 0, hi = offs.length - 1, ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (offs[mid] <= pos) { ans = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return ans + 1;
}
let lineNodes = [], lastLineHtmls = [], currentLineEl = null;
function updateCurrentLineHighlight() {
  if (!highlightCurrentLineEnabled) {
    if (currentLineEl) currentLineEl.classList.remove('current');
    currentLineEl = null;
    highlightCode.querySelectorAll('.line.current').forEach(el => el.classList.remove('current'));
    return;
  }
  const lineNo = posToLineNo(codeEl.selectionStart);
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
  while (lineHtmls.length < lineCount) lineHtmls.push('');
  const container = highlightCode;
  const newLen = lineHtmls.length, oldLen = lineNodes.length;
  const minLen = Math.min(newLen, oldLen);
  const markB64 = (node, h) => {
    if (h.length > 1000 && h.indexOf('data:') >= 0) node.classList.add('b64-heavy');
    else node.classList.remove('b64-heavy');
  };
  const markDiff = (node, i) => {
    if (aiDiffLines.has(i + 1)) node.classList.add('is-diff-changed');
    else node.classList.remove('is-diff-changed');
  };
  for (let i = 0; i < minLen; i++) {
    if (lastLineHtmls[i] !== lineHtmls[i]) {
      const h = lineHtmls[i] || '';
      lineNodes[i].innerHTML = h;
      markB64(lineNodes[i], h);
      markDiff(lineNodes[i], i);
    }
  }
  for (let i = oldLen; i < newLen; i++) {
    const sp = document.createElement('span');
    sp.className = 'line';
    const h = lineHtmls[i] || '';
    sp.innerHTML = h;
    markB64(sp, h);
    markDiff(sp, i);
    container.appendChild(sp);
    lineNodes.push(sp);
  }
  for (let i = newLen; i < oldLen; i++) container.removeChild(lineNodes[i]);
  lineNodes.length = newLen;
  lastLineHtmls = lineHtmls;
  updateCurrentLineHighlight();
  observeLinesForWrap();
  syncScroll();
}
let renderEditorRafId = 0;
function scheduleRenderEditor() {
  if (renderEditorRafId) return;
  renderEditorRafId = requestAnimationFrame(() => {
    renderEditorRafId = 0;
    renderEditor();
  });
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
  const [, open, name, attrs, close] = m;
  return esc(open) + '<span class="tok-tag">' + esc(name) + '</span>' + highlightAttrs(attrs) + esc(close);
}

function highlightAttrs(attrs) {
  if (!attrs) return '';
  if (attrs.length > 1500 && /data:[^"']{500,}/.test(attrs)) {
    if (!/[<>&]/.test(attrs)) return attrs;
    if (!/[<>]/.test(attrs)) return attrs.replace(/&/g, '&amp;');
    return esc(attrs);
  }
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

function findMatchingClose(xml, startTagIndex, name) {
  const openEnd = findTagEnd(xml, startTagIndex + 1);
  if (openEnd === -1) return -1;
  let i = openEnd + 1, nest = 0;
  const lower = name.toLowerCase();
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    if (lt === -1) return -1;
    if (xml.startsWith('<!--', lt)) { const c = xml.indexOf('-->', lt + 4); if (c === -1) return -1; i = c + 3; continue; }
    if (xml.startsWith('<![CDATA[', lt)) { const c = xml.indexOf(']]>', lt + 9); if (c === -1) return -1; i = c + 3; continue; }
    if (xml.startsWith('<?', lt)) { const c = xml.indexOf('?>', lt + 2); if (c === -1) return -1; i = c + 2; continue; }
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
    if (tok.type === 'block') {
      out += INDENT.repeat(depth) + tok.value + '\n';
      continue;
    }
    if (tok.type === 'open') {
      const next = tokens[k + 1], after = tokens[k + 2];
      if (next && next.type === 'text' && after && after.type === 'close') {
        const openName = tok.value.match(/^<([^\s>\/]+)/)?.[1];
        const closeName = after.value.match(/^<\/([^\s>]+)/)?.[1];
        if (openName && openName === closeName) {
          out += INDENT.repeat(depth) + tok.value + next.value + after.value + '\n';
          k += 2; continue;
        }
      }
      out += INDENT.repeat(depth) + tok.value + '\n';
      depth++;
    } else if (tok.type === 'close') {
      depth = Math.max(0, depth - 1);
      out += INDENT.repeat(depth) + tok.value + '\n';
    } else {
      out += INDENT.repeat(depth) + tok.value + '\n';
    }
  }
  return out.trimEnd();
}

function saveDraftDebounced() {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    try { localStorage.setItem(DRAFT_KEY, codeEl.value); } catch(_) {}
  }, 500);
}
function loadDraft() {
  try {
    const v = localStorage.getItem(DRAFT_KEY);
    if (typeof v === 'string' && v.trim()) return v;
  } catch(_) {}
  return null;
}

let undoStack = [];
let undoIndex = -1;
let lastSnapshotTime = 0;
function recordSnapshot(force) {
  const text = codeEl.value;
  if (!force && undoIndex >= 0 && undoStack[undoIndex].text === text) return;
  const now = Date.now();
  const merge = !force && now - lastSnapshotTime < SNAPSHOT_MERGE_WINDOW_MS
                && undoIndex === undoStack.length - 1 && undoIndex >= 0;
  if (merge) {
    undoStack[undoIndex] = { text, selStart: codeEl.selectionStart, selEnd: codeEl.selectionEnd };
  } else {
    if (undoIndex < undoStack.length - 1) undoStack = undoStack.slice(0, undoIndex + 1);
    undoStack.push({ text, selStart: codeEl.selectionStart, selEnd: codeEl.selectionEnd });
    undoIndex = undoStack.length - 1;
    if (undoStack.length > 100) { undoStack.shift(); undoIndex--; }
  }
  lastSnapshotTime = now;
  updateUndoRedoMenu();
}
function applySnapshot(s) {
  codeEl.value = s.text;
  try { codeEl.selectionStart = s.selStart; codeEl.selectionEnd = s.selEnd; } catch(_) {}
  invalidateLineOffsets();
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); updateUndoRedoMenu();
}
function undo() {
  const cur = codeEl.value;
  if (undoIndex >= 0 && undoStack[undoIndex].text !== cur) recordSnapshot(true);
  if (undoIndex <= 0) { showToast(t('toast.noUndo')); return; }
  undoIndex--; applySnapshot(undoStack[undoIndex]);
  showToast(t('toast.undone'));
}
function redo() {
  const cur = codeEl.value;
  if (undoIndex >= 0 && undoIndex < undoStack.length - 1 && undoStack[undoIndex].text !== cur) recordSnapshot(true);
  if (undoIndex >= undoStack.length - 1) { showToast(t('toast.noRedo')); return; }
  undoIndex++; applySnapshot(undoStack[undoIndex]);
  showToast(t('toast.redone'));
}
function updateUndoRedoMenu() {
  btnUndo.disabled = undoIndex <= 0;
  btnRedo.disabled = undoIndex >= undoStack.length - 1;
}

function isMobileViewport() {
  return window.innerWidth <= 480;
}

async function loadFile(file) {
  if (!file) return;
  const isSvg = /\.svg$/i.test(file.name) || file.type === 'image/svg+xml';
  if (!isSvg) { showToast(t('toast.notSvgFile')); return; }
  if (file.size > MAX_FILE_SIZE) {
    const size = (file.size / 1024 / 1024).toFixed(1);
    showToast(t('toast.fileTooLarge', { size, max: MAX_FILE_SIZE / 1024 / 1024 }));
    return;
  }
  try {
    let text = await file.text();
    text = text.replace(/^\uFEFF/, '');
    if (!text.trim()) { showToast(t('toast.fileEmpty')); return; }
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const hasParseError = !!doc.querySelector('parsererror');
    codeEl.value = text;
    selectedPath = null;
    invalidateLineOffsets();
    renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
    const lineCount = text.split('\n').length;
    const isSingleLine = (lineCount === 1 && text.length > 80);
    let msg;
    if (hasParseError) msg = t('toast.fileLoadedParseError', { name: file.name });
    else if (isSingleLine) msg = t('toast.fileLoadedSingleLine', { name: file.name });
    else msg = t('toast.fileLoaded', { name: file.name });
    showToast(msg);
  } catch (err) {
    showToast(t('toast.readFailed', { msg: err.message || '' }));
  }
}

async function copySVGCode() {
  if (!currentSvg) return;
  const raw = codeEl.value.trim();
  const markup = raw || serializeSVG(currentSvg);
  if (!markup) return;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    showToast(t('toast.copyUnsupported')); return;
  }
  try {
    await navigator.clipboard.writeText(markup);
    showToast(t('toast.codeCopied'));
  } catch (err) { showToast(t('toast.copyFailed', { msg: err.message || '' })); }
}
async function copyPNGImage() {
  if (!currentSvg) return;
  if (!navigator.clipboard || !window.ClipboardItem) {
    showToast(t('toast.pngUnsupported')); return;
  }
  try {
    const size = getSize(currentSvg);
    let w = Math.round(size.width), h = Math.round(size.height);
    const longest = Math.max(w, h);
    if (longest > MAX_SIDE) {
      const k = MAX_SIDE / longest;
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }
    const markup = serializeSVG(currentSvg, w, h);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no-canvas');
    const blobUrl = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }));
    const img = new Image();
    try {
      await new Promise((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error('render'));
        img.src = blobUrl;
      });
      ctx.drawImage(img, 0, 0, w, h);
    } finally { URL.revokeObjectURL(blobUrl); }
    const item = new ClipboardItem({
      'image/png': new Promise((resolve, reject) => {
        canvas.toBlob(b => b ? resolve(b) : reject(new Error('png')), 'image/png');
      })
    });
    await navigator.clipboard.write([item]);
    showToast(t('toast.pngCopied', { w, h }));
  } catch (err) {
    console.error(err);
    if (isIOSLike() && currentSvg) {
      showToast(t('toast.iosNoCopy'));
      try {
        const size = getSize(currentSvg);
        const w = Math.round(size.width), h = Math.round(size.height);
        const markup = serializeSVG(currentSvg, w, h);
        const blob = await canvas2dExportBlob(markup, w, h, 'png', false);
        downloadBlob(blob, `svg-${stamp()}.png`);
      } catch (_) { showToast(t('toast.pngExportFailed')); }
      return;
    }
    showToast(t('toast.copyFailed', { msg: err.message || '' }));
  }
}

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

let lockedScrollTop = 0;
codeEl.addEventListener('focus', () => {
  requestAnimationFrame(() => { codeEl.scrollTop = lockedScrollTop; syncScroll(); });
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('scroll', () => {
    if (window.visualViewport.offsetTop === 0 && Math.abs(window.scrollY) > 1) window.scrollTo(0, 0);
  });
}

codeEl.addEventListener('input', () => {
  lockedScrollTop = codeEl.scrollTop;
  invalidateLineOffsets();
  scheduleRenderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
});
let snapshotTimer = 0;
codeEl.addEventListener('input', () => {
  clearTimeout(snapshotTimer);
  snapshotTimer = setTimeout(() => recordSnapshot(false), SNAPSHOT_DEBOUNCE_MS);
});
codeEl.addEventListener('scroll', () => {
  lockedScrollTop = codeEl.scrollTop;
  syncScroll();
});

let isPanning = false, panHasMoved = false;
let panStartX = 0, panStartY = 0, panStartTx = 0, panStartTy = 0;
const activePointers = new Map();
let pinchStartDist = 0, pinchStartScale = 1, pinchStartPanX = 0, pinchStartPanY = 0;
let pinchCenterX = 0, pinchCenterY = 0;
let downTargetEl = null;
let didPinch = false;

previewWrap.addEventListener('pointerdown', e => {
  if (!currentSvg || !modalMask.hidden) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls, .warning-bar')) return;
  let realTarget = null;
  const composed = typeof e.composedPath === 'function' ? e.composedPath() : [];
  for (const node of composed) {
    if (node instanceof Element && node !== canvasEl && canvasEl.contains(node)) {
      realTarget = node;
      break;
    }
  }
  downTargetEl = realTarget;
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
    didPinch = true;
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
  if (!panHasMoved && !didPinch) {
    handlePreviewClick(downTargetEl);
  }
  didPinch = false;
  downTargetEl = null;
}
previewWrap.addEventListener('pointerup', endPan);
previewWrap.addEventListener('pointercancel', endPan);
previewWrap.addEventListener('dblclick', e => {
  if (!currentSvg || !modalMask.hidden) return;
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls, .warning-bar')) return;
  fitToView();
});

function handlePreviewClick(target) {
  if (!currentSvg) return;
  const svgRoot = canvasEl.firstElementChild;
  if (!svgRoot) return;
  if (!target || target === svgRoot) {
    clearSelection();
    closeAllMenus();
    closeAnimAddMenu();
    closeCreateShapeMenu();
    return;
  }
  let cur = target;
  while (cur && cur !== svgRoot && !svgRoot.contains(cur)) cur = cur.parentElement;
  if (!cur || cur === svgRoot) {
    clearSelection();
    closeAllMenus();
    closeAnimAddMenu();
    closeCreateShapeMenu();
    return;
  }
  selectElement(cur);
}

attrPanelClose.addEventListener('click', clearSelection);
attrPanelLocate.addEventListener('click', locateSelectedInSource);
if (attrPanelTreeBtn) attrPanelTreeBtn.addEventListener('click', () => {
  if (treeMode) exitTreeMode();
  else enterTreeMode();
});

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
  invalidateLineOffsets();
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot();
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
  invalidateLineOffsets();
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot();
}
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
  if (document.activeElement === codeEl) updateCurrentLineHighlight();
});

function closeAllMenus() {
  previewMenu.hidden = true;   btnPreviewMenu.setAttribute('aria-expanded', 'false');
  editorMenu.hidden  = true;   btnEditorMenu.setAttribute('aria-expanded',  'false');
}

function positionDropdown(btn, menu) {
  menu.classList.remove('dropdown--up');
  void menu.offsetHeight;
  const btnRect = btn.getBoundingClientRect();
  const menuH = menu.offsetHeight;
  const menuW = menu.offsetWidth || 200;
  const vh = window.innerHeight;
  const spaceBelow = vh - btnRect.bottom - 12;
  const spaceAbove = btnRect.top - 12;
  let overlappedBelow = false;
  if (attrPanelOpen && !attrPanel.hidden) {
    const apRect = attrPanel.getBoundingClientRect();
    const menuLeft = btnRect.right - menuW;
    const menuRight = btnRect.right;
    const menuTop = btnRect.bottom + 6;
    const menuBottom = menuTop + menuH;
    if (menuLeft < apRect.right && menuRight > apRect.left
        && menuTop < apRect.bottom && menuBottom > apRect.top) {
      overlappedBelow = true;
    }
  }
  if (overlappedBelow && spaceAbove >= menuH + 12) {
    menu.classList.add('dropdown--up');
    return;
  }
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
btnPreviewMenu.addEventListener('click', e => { e.stopPropagation(); toggleMenu(btnPreviewMenu, previewMenu); });
btnEditorMenu.addEventListener('click',  e => { e.stopPropagation(); toggleMenu(btnEditorMenu,  editorMenu); });
function handleMenuKeydown(e, menu) {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const items = Array.from(menu.querySelectorAll('button:not(:disabled)'));
  if (!items.length) return;
  const idx = items.indexOf(document.activeElement);
  const next = e.key === 'ArrowDown'
    ? items[(idx + 1) % items.length]
    : items[(idx - 1 + items.length) % items.length];
  next.focus();
}
previewMenu.addEventListener('keydown', e => handleMenuKeydown(e, previewMenu));
editorMenu.addEventListener('keydown',  e => handleMenuKeydown(e, editorMenu));
btnCreateShape.addEventListener('click', e => {
  e.stopPropagation();
  if (createShapeMenuEl) closeCreateShapeMenu();
  else openCreateShapeMenu(btnCreateShape);
});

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

aiModalCancel.addEventListener('click', closeAISettings);
aiModalSave.addEventListener('click', () => {
  const id = editingAIModelId;
  if (!id) return;
  const endpoint = aiModalEndpoint.value.trim();
  const model = aiModalModelId.value.trim();
  const apiKey = aiModalApiKey.value.trim();
  if (!endpoint) { showToast('请填写 API Endpoint'); return; }
  if (!apiKey) { showToast('请填写 API Key'); return; }
  const conf = {
    endpoint, model, apiKey,
    tools: !!aiModalTools.checked,
    vision: !!(aiModalVision && aiModalVision.checked)
  };
  if (id === 'custom') conf.displayName = aiModalDisplayName.value.trim() || '自定义';
  aiConfig.configs[id] = conf;
  aiConfig.current = id;
  saveAIConfig();
  closeAISettings();
  updateSendState();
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
});
aiModalTest.addEventListener('click', testAIConnection);
aiModalEndpoint.addEventListener('input', updateTestBtnState);
aiModalApiKey.addEventListener('input', updateTestBtnState);
aiModalMask.addEventListener('click', (e) => { if (e.target === aiModalMask) closeAISettings(); });

if (btnAIAttach) btnAIAttach.addEventListener('click', () => {
  if (!aiRefFileInput) return;
  aiRefFileInput.click();
});
if (aiRefFileInput) aiRefFileInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  e.target.value = '';
  if (files.length > 0) await handleAIRefFiles(files);
});

if (btnAnimCycle) btnAnimCycle.addEventListener('click', cycleAnimState);
btnUndo.addEventListener('click', undo);
btnRedo.addEventListener('click', redo);
btnFormat.addEventListener('click', () => {
  const raw = codeEl.value;
  if (!raw.trim()) return;
  try {
    const formatted = formatXML(raw);
    if (formatted === raw) { showToast(t('toast.alreadyFormatted')); return; }
    codeEl.value = formatted;
    invalidateLineOffsets();
    renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
    showToast(t('toast.formatted'));
  } catch (err) { showToast(t('toast.formatFailed', { msg: err.message || '' })); }
});
menuOpenSvg.addEventListener('click', () => { closeAllMenus(); fileInput.click(); });
menuInsertImage.addEventListener('click', () => { closeAllMenus(); imageFileInput.click(); });
menuCopySvg.addEventListener('click', () => { closeAllMenus(); copySVGCode(); });
menuSavePng.addEventListener('click', () => { closeAllMenus(); openExportModal('png'); });
menuSaveSvg.addEventListener('click', () => { closeAllMenus(); openExportModal('svg'); });
menuWrap.addEventListener('click', e => {
  e.stopPropagation();
  isWrapMode = !isWrapMode;
  editorEl.classList.toggle('is-wrap', isWrapMode);
  codeEl.setAttribute('wrap', isWrapMode ? 'soft' : 'off');
  menuWrap.setAttribute('aria-checked', String(isWrapMode));
  const savedTop = codeEl.scrollTop;
  renderEditor();
  codeEl.scrollTop = savedTop;
  syncScroll();
  closeAllMenus();
});
menuHighlightLine.addEventListener('click', e => {
  e.stopPropagation();
  highlightCurrentLineEnabled = !highlightCurrentLineEnabled;
  menuHighlightLine.setAttribute('aria-checked', String(highlightCurrentLineEnabled));
  updateCurrentLineHighlight();
  closeAllMenus();
});
menuNewBlankCanvas.addEventListener('click', () => {
  closeAllMenus();
  const current = codeEl.value.trim();
  const emptyMarkup = buildEmptySvgMarkup();
  const isAlreadyEmpty = !current || current === emptyMarkup;
  if (!isAlreadyEmpty) {
    if (!confirm(t('toast.blankCanvasConfirm'))) return;
  }
  codeEl.value = emptyMarkup;
  selectedPath = null;
  _selectedElementTag = null;
  _selectedElementId  = null;
  canvasRootMode = false;
  canvasBackPath = null;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  showToast(t('toast.blankCanvasCreated'));
});
menuResetExample.addEventListener('click', () => {
  closeAllMenus();
  codeEl.value = getExampleCode();
  selectedPath = null;
  invalidateLineOffsets();
  renderEditor(); renderPreview(); saveDraftDebounced(); recordSnapshot(true);
  showToast(t('toast.exampleRestored'));
});
menuClearCode.addEventListener('click', () => {
  closeAllMenus();
  if (!codeEl.value.trim()) { showToast(t('toast.codeEmpty')); return; }
  if (!confirm(t('toast.clearCodeConfirm'))) return;
  codeEl.value = '';
  selectedPath = null;
  if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  closeAttrPanel();
  showToast(t('toast.codeCleared'));
});
menuThemeToggle.addEventListener('click', () => {
  closeAllMenus();
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});

document.addEventListener('click', e => {
  if (!e.target.closest('#previewActions')) {
    previewMenu.hidden = true; btnPreviewMenu.setAttribute('aria-expanded', 'false');
  }
  if (!e.target.closest('#editorActions')) {
    editorMenu.hidden = true; btnEditorMenu.setAttribute('aria-expanded', 'false');
  }
  if (!e.target.closest('#btnAIModelPlus, #aiModelPopup')) {
    if (!aiModelPopup.hidden) aiModelPopup.hidden = true;
  }
  closeFilterPicker();
  closeAnimAddMenu();
  closeCreateShapeMenu();
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!aiModalMask.hidden) { closeAISettings(); return; }
  if (!aiModelPopup.hidden) { aiModelPopup.hidden = true; return; }
  if (createShapeMenuEl) { closeCreateShapeMenu(); return; }
  if (filterPickerEl) { closeFilterPicker(); return; }
  if (markerPickerEl) { closeMarkerPicker(); return; }
  if (colorPopoverEl) { closeColorPopover(); return; }
  if (gradientEditorMask) {
    const cancelBtn = gradientEditorMask.querySelector('[data-action="cancel"]');
    if (cancelBtn) { cancelBtn.click(); return; }
  }
  if (filterEditorMask) {
    const cancelBtn = filterEditorMask.querySelector('[data-action="cancel"]');
    if (cancelBtn) { cancelBtn.click(); return; }
  }
  if (!imageConfigMask.hidden) { closeImageConfigModal(); return; }
  if (!modalMask.hidden) { closeExportModal(); return; }
  if (treeContextMenuEl) { treeHideContextMenu(); return; }
  if (attrPanelOpen) { clearSelection(); return; }
  closeAllMenus();
});

let _releaseExportTrap = null;
function updatePresetActiveState() {
  if (!exportState) return;
  const curW = parseInt(exportWInput.value, 10);
  const curH = parseInt(exportHInput.value, 10);
  exportPresetBtns.forEach(btn => {
    const factor = parseFloat(btn.dataset.factor);
    const targetW = Math.round(exportState.originWidth * factor);
    const targetH = Math.round(exportState.originHeight * factor);
    btn.classList.toggle('is-active', curW === targetW && curH === targetH);
  });
}
function applyExportPreset(factor) {
  if (!exportState) return;
  const w = Math.round(exportState.originWidth * factor);
  const h = Math.round(exportState.originHeight * factor);
  if (w > MAX_SIDE || h > MAX_SIDE) {
    showToast(t('export.sizeExceeded', { max: MAX_SIDE }));
    return;
  }
  exportWInput.value = w;
  exportHInput.value = h;
  updatePresetActiveState();
}
function openExportModal(format) {
  if (!currentSvg) return;
  const size = getSize(currentSvg);
  const ow = Math.round(size.width), oh = Math.round(size.height);
  exportState = {
    mode: format, originWidth: ow, originHeight: oh,
    lockRatio: true, hasViewBox: !!currentSvg.getAttribute('viewBox')
  };
  const isSvg = format === 'svg';
  modalTitle.textContent = isSvg ? t('export.titleSvg') : t('export.titleImage');
  exportWInput.value = ow;
  exportHInput.value = oh;
  exportLock.classList.add('is-locked');
  exportLock.setAttribute('aria-pressed', 'true');
  const hasFO = !isSvg && !!currentSvg.querySelector('foreignObject');
  if (hasFO) {
    exportHint.textContent = t('export.hintForeignObject');
    exportHint.hidden = false;
  } else if (!exportState.hasViewBox) {
    exportHint.textContent = t('export.hintNoViewBox');
    exportHint.hidden = false;
  } else exportHint.hidden = true;
  exportTopRow.hidden = isSvg;
  formatRow.hidden = isSvg;
  exportPresetGroup.hidden = isSvg;
  if (!isSvg && format === 'png') exportFormat.value = 'png';
  const isJpg = !isSvg && exportFormat.value === 'jpg';
  bgRow.hidden = isSvg || isJpg;
  exportWhiteBg.checked = false;
  viewBoxRow.hidden = !(exportState.hasViewBox && !isSvg);
  exportScaleViewBox.checked = false;
  exportConfirm.textContent = isIOSLike() ? t('export.confirmIOS') : t('export.confirm');
  modalSubtitle.textContent = isIOSLike()
    ? t('export.subtitleIOS')
    : (isSvg ? t('export.subtitleSvg') : t('export.subtitleImage'));
  updatePresetActiveState();
  modalMask.hidden = false;
  _releaseExportTrap = trapFocusIn(modalMask);
}
function closeExportModal() {
  modalMask.hidden = true;
  exportState = null;
  if (_releaseExportTrap) { _releaseExportTrap(); _releaseExportTrap = null; }
}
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
  if (!w || !h || w <= 0 || h <= 0 || !isFinite(w) || !isFinite(h)) {
    showToast(t('export.invalidSize')); return;
  }
  if (w > MAX_SIDE || h > MAX_SIDE) { showToast(t('export.sizeExceeded', { max: MAX_SIDE })); return; }
  const mode = exportState.mode;
  const format = mode === 'svg' ? 'svg' : exportFormat.value;
  const isJpg = format === 'jpg';
  const whiteBg = isJpg || exportWhiteBg.checked;
  const scaleVB = !viewBoxRow.hidden && exportScaleViewBox.checked;
  closeExportModal();
  if (mode === 'svg') exportSVG(w, h, scaleVB);
  else exportImage(w, h, format, whiteBg, scaleVB);
}
exportWInput.addEventListener('input', () => {
  syncHeightFromWidth();
  updatePresetActiveState();
});
exportHInput.addEventListener('input', () => {
  syncWidthFromHeight();
  updatePresetActiveState();
});
exportLock.addEventListener('click', () => {
  if (!exportState) return;
  exportState.lockRatio = !exportState.lockRatio;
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
exportOriginal.addEventListener('click', () => {
  if (!exportState) return;
  exportWInput.value = exportState.originWidth;
  exportHInput.value = exportState.originHeight;
  updatePresetActiveState();
});
exportPresetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const factor = parseFloat(btn.dataset.factor);
    applyExportPreset(factor);
  });
});
exportCancel.addEventListener('click', closeExportModal);
exportConfirm.addEventListener('click', confirmExport);
modalMask.addEventListener('click', e => { if (e.target === modalMask) closeExportModal(); });
warningClose.addEventListener('click', hideWarning);
fileInput.addEventListener('change', e => {
  const f = e.target.files?.[0];
  if (f) loadFile(f);
  e.target.value = '';
});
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
});
window.addEventListener('dragleave', e => {
  e.preventDefault();
  dragCounter--;
  if (dragCounter <= 0) { dragCounter = 0; dropOverlay.hidden = true; }
});
window.addEventListener('drop', e => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.hidden = true;
  const file = e.dataTransfer?.files?.[0];
  if (file) loadFile(file);
});
bgBtns.forEach(btn => btn.addEventListener('click', () => setPreviewBg(btn.dataset.bg)));
previewWrap.addEventListener('wheel', e => {
  if (!currentSvg || !modalMask.hidden) return;
  if (e.target.closest && e.target.closest('.preview-actions, .view-controls, .warning-bar')) return;
  e.preventDefault();
  const rect = getPreviewRect();
  zoomAt(e.deltaY < 0 ? 1.15 : 1/1.15, e.clientX - rect.left, e.clientY - rect.top);
}, { passive: false });
zoomInBtn.addEventListener('click', () => zoomByButton(1.25));
zoomOutBtn.addEventListener('click', () => zoomByButton(1/1.25));
zoomResetBtn.addEventListener('click', () => {
  if (!currentSvg) return;
  fitToView();
});
window.addEventListener('resize', () => {
  invalidatePreviewRect();
  updateAttrPanelTop();
  if (currentSvg) {
    if (isFitMode) fitToView();
    else applyPreviewTransform();
  }
  if (!previewMenu.hidden) positionDropdown(btnPreviewMenu, previewMenu);
  if (!editorMenu.hidden)  positionDropdown(btnEditorMenu,  editorMenu);
  if (!isMobileViewport()) {
    if (editorEl.hidden) editorEl.hidden = false;
  } else {
    if (mobileView === 'attr' && attrPanelOpen) {
      editorEl.hidden = true;
      attrPanel.hidden = false;
    } else {
      editorEl.hidden = false;
      attrPanel.hidden = true;
      mobileView = 'code';
    }
  }
});

function trapFocusIn(container, opts) {
  const { autoFocus = false } = opts || {};
  const prev = document.activeElement;
  const getFocusable = () => Array.from(
    container.querySelectorAll(
      'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
    )
  ).filter(el => el.offsetParent !== null);
  const onKey = (e) => {
    if (e.key !== 'Tab') return;
    const list = getFocusable();
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  container.addEventListener('keydown', onKey);
  if (autoFocus) {
    const list = getFocusable();
    if (list.length) list[0].focus();
  } else {
    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '-1');
    }
    container.focus({ preventScroll: true });
  }
  return () => {
    container.removeEventListener('keydown', onKey);
    if (prev && prev.focus) {
      const isInputLike = prev.tagName === 'INPUT' || prev.tagName === 'TEXTAREA';
      if (isMobileViewport() && isInputLike) {
      } else {
        try { prev.focus(); } catch (_) {}
      }
    }
  };
}

(function detectScrollbarWidth() {
  const div = document.createElement('div');
  div.style.cssText = 'width:100px;height:100px;overflow:scroll;position:absolute;top:-9999px;left:0;';
  document.body.appendChild(div);
  const w = div.offsetWidth - div.clientWidth;
  div.remove();
  document.documentElement.style.setProperty('--ed-sbw', w + 'px');
})();
(function setupPreventPageZoom() {
  const isPreviewTarget = (target) =>
    !!(target && target.closest && target.closest('#previewWrap'));
  const preventGesture = (e) => {
    if (isPreviewTarget(e.target)) return;
    e.preventDefault();
  };
  document.addEventListener('gesturestart',  preventGesture, { passive: false });
  document.addEventListener('gesturechange', preventGesture, { passive: false });
  document.addEventListener('gestureend',    preventGesture, { passive: false });
})();
function getSpecsBySource(source, tagName) {
  const result = [];
  for (const key of String(source).split('+')) {
    if (key === 'posAttrs') {
      getPosAttrs(tagName).forEach(spec => result.push({ spec, rowType: 'row' }));
    } else if (key === 'refSpecs') {
      (CONFIG.refSpecs || []).forEach(spec => result.push({ spec, rowType: 'ref' }));
    } else {
      (CONFIG[key] || []).forEach(spec => result.push({ spec, rowType: 'row' }));
    }
  }
  return result;
}
function evalPanelWhen(item, ctx) {
  if (item.tags && !item.tags.some(tg => tg.toLowerCase() === ctx.tagName.toLowerCase())) return false;
  const w = item.when ? String(item.when).trim() : '';
  if (!w) return true;
  if (w === '!isReadOnly') return !ctx.isReadOnly;
  if (w === 'isReadOnly')  return ctx.isReadOnly;
  if (w === 'hasSpecs')    return getSpecsBySource(item.source, ctx.tagName).length > 0;
  return true;
}
function renderPanelItem(item, ctx) {
  if (item.type === 'group') {
    const specs = getSpecsBySource(item.source, ctx.tagName);
    if (specs.length === 0) return null;
    const rows = specs.map(({ spec, rowType }) =>
      rowType === 'ref'
        ? makeRefRow(ctx.el, spec, ctx.isReadOnly, false)
        : makeRow(ctx.el, spec, ctx.isReadOnly, false)
    );
    return makeGroup(t(item.titleKey), rows);
  }
  if (item.type === 'transform')  return makeTransformGroup(ctx.el, ctx.isReadOnly);
  if (item.type === 'childAnims') return makeChildAnimsGroup(ctx.el, ctx.isReadOnly);
  if (item.type === 'structure')  return makeStructureGroup(ctx.el, ctx.isReadOnly);
  return null;
}
function makeGroup(title, rows) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title'; tEl.textContent = title;
  const items = document.createElement('div');
  items.className = 'attr-group__items';
  rows.forEach(r => items.appendChild(r));
  g.appendChild(tEl); g.appendChild(items);
  return g;
}
function renderHeaderId(el, isReadOnly) {
  attrPanelId.innerHTML = '';
  attrPanelId.hidden = false;
  attrPanelId.classList.remove('attr-panel__id--empty', 'attr-panel__id--readonly', 'attr-panel__id--error');
  const idVal = el.getAttribute('id') || '';
  if (isReadOnly) {
    attrPanelId.textContent = idVal ? '#' + idVal : '+ id';
    attrPanelId.classList.add('attr-panel__id--readonly');
    if (!idVal) attrPanelId.classList.add('attr-panel__id--empty');
    attrPanelId.onclick = null;
    return;
  }
  if (!idVal) {
    attrPanelId.textContent = '+ id';
    attrPanelId.classList.add('attr-panel__id--empty');
  } else {
    attrPanelId.textContent = '#' + idVal;
  }
  attrPanelId.onclick = () => {
    if (attrPanelId.querySelector('input')) return;
    startInlineIdEdit(el, idVal);
  };
}
function startInlineIdEdit(el, idVal) {
  attrPanelId.classList.remove('attr-panel__id--error');
  attrPanelId.innerHTML = '';
  const wrap = document.createElement('span');
  wrap.className = 'attr-panel__id-edit';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'attr-panel__id-input';
  input.value = idVal;
  input.placeholder = 'id';
  wrap.appendChild(input);
  attrPanelId.appendChild(wrap);
  input.focus();
  input.select();
  let committed = false;
  const commit = () => {
    if (committed) return;
    const newId = input.value.trim();
    if (newId === idVal) { committed = true; rebuildAttrPanel(); return; }
    if (newId && hasDuplicateId(newId, el)) {
      attrPanelId.classList.add('attr-panel__id--error');
      showToast(t('toast.idExists', { id: newId }));
      input.focus();
      return;
    }
    committed = true;
    commitAttrChange(el, 'id', newId);
    _selectedElementId = newId || null;
    setTimeout(() => rebuildAttrPanel(), 120);
  };
  const cancel = () => {
    if (committed) return;
    committed = true;
    rebuildAttrPanel();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); commit(); }
    else if (e.key === 'Escape') { e.preventDefault(); cancel(); }
  });
  input.addEventListener('blur', commit);
}
function hasDuplicateId(id, excludeEl) {
  if (!currentSvg) return false;
  const all = currentSvg.querySelectorAll('[id]');
  for (const node of all) {
    if (node === excludeEl) continue;
    if (node.getAttribute('id') === id) return true;
  }
  return false;
}
let childTextCommitTimer = 0;
function makeChildTextRow(el, childTag, type, isReadOnly) {
  const row = document.createElement('div');
  row.className = 'attr-row attr-row--full';
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = childTag;
  const _id = nextRowUid();
  label.htmlFor = _id;
  row.appendChild(label);
  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  let input;
  if (type === 'textarea') {
    input = document.createElement('textarea');
    input.className = 'attr-row__textarea';
    input.rows = 2;
  } else {
    input = document.createElement('input');
    input.type = 'text';
    input.className = 'attr-row__input';
  }
  input.id = _id;
  const child = el.querySelector(':scope > ' + childTag);
  input.value = child ? (child.textContent || '') : '';
  input.placeholder = child ? '' : t('field.childPlaceholder') || '';
  if (isReadOnly) input.disabled = true;
  input.addEventListener('input', () => {
    scheduleChildTextCommit(el, childTag, input.value);
  });
  ctrl.appendChild(input);
  row.appendChild(ctrl);
  return row;
}
function scheduleChildTextCommit(el, childTag, text) {
  clearTimeout(childTextCommitTimer);
  childTextCommitTimer = setTimeout(() => commitChildText(el, childTag, text), 400);
}
function commitChildText(el, childTag, text) {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }
  const code = codeEl.value;
  const escaped = esc(text);
  const childRe = new RegExp(`<${childTag}\\b[^>]*>([\\s\\S]*?)<\\/${childTag}>`, 'i');
  if (loc.isSelfClosing) {
    if (!text.trim()) return;
    const m = loc.tag.match(/^<([^\s>\/]+)/);
    const tagName = m ? m[1] : '';
    const openTag = loc.tag.replace(/\/>\s*$/, '>');
    const newBlock = `${openTag}<${childTag}>${escaped}</${childTag}></${tagName}>`;
    codeEl.value = code.slice(0, loc.start) + newBlock + code.slice(loc.end);
  } else {
    const closeEnd = skipElementContent(code, loc.start, loc.tag);
    if (closeEnd < 0) { showToast(t('toast.structError')); return; }
    const closeStart = code.lastIndexOf('</', closeEnd - 1);
    if (closeStart < 0) return;
    const openEnd = loc.start + loc.tag.length;
    const innerCode = code.slice(openEnd, closeStart);
    const m2 = innerCode.match(childRe);
    if (m2) {
      const newInner = text.trim()
        ? innerCode.replace(childRe, `<${childTag}>${escaped}</${childTag}>`)
        : innerCode.replace(childRe, '');
      codeEl.value = code.slice(0, openEnd) + newInner + code.slice(closeStart);
    } else if (text.trim()) {
      const newInner = `<${childTag}>${escaped}</${childTag}>` + innerCode;
      codeEl.value = code.slice(0, openEnd) + newInner + code.slice(closeStart);
    } else {
      return;
    }
  }
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
}
function scheduleStyleCommit(el, name, value) {
  clearTimeout(attrCommitTimer);
  attrCommitTimer = setTimeout(() => commitStyleChange(el, name, value), 300);
}
function commitStyleChange(el, name, value) {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.srcMissing')); return; }
  const original = codeEl.value.slice(loc.start, loc.end);
  const patched = patchStyleInTag(original, name, value);
  if (patched === original) return;
  codeEl.value = codeEl.value.slice(0, loc.start) + patched + codeEl.value.slice(loc.end);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { suppressAttrRebuild = false; }, 400);
}
function makeStyleRow(el, spec, isReadOnly) {
  const row = document.createElement('div');
  row.className = 'attr-row';
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = resolveAttrLabel(spec, el);
  label.title = spec.name;
  const _id = nextRowUid();
  label.htmlFor = _id;
  row.appendChild(label);
  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  let value = '';
  if (el.style) value = el.style.getPropertyValue(spec.name) || '';
  if (!value) value = el.getAttribute(spec.name) || '';
  if (!value) label.classList.add('attr-row__label--from-style');
  let input;
  if (spec.type === 'select') {
    input = document.createElement('select');
    input.className = 'attr-row__select';
    input.id = _id;
    spec.options.forEach(opt => {
      const o = document.createElement('option');
      o.value = opt;
      o.textContent = opt === '' ? t('field.defaultOption') || '(default)' : opt;
      input.appendChild(o);
    });
    input.value = value;
    input.addEventListener('change', () => commitStyleChange(el, spec.name, input.value));
  } else {
    input = document.createElement('input');
    input.type = 'text';
    input.className = 'attr-row__input';
    input.id = _id;
    input.value = value;
    input.addEventListener('input', () => scheduleStyleCommit(el, spec.name, input.value));
  }
  if (isReadOnly) input.disabled = true;
  ctrl.appendChild(input);
  row.appendChild(ctrl);
  return row;
}
let _rowUid = 0;
const nextRowUid = () => 'attr-' + (++_rowUid);
function parseDuration(str) {
  if (!str) return 0;
  const m = String(str).match(/^([\d.]+)\s*(ms|s|min)?$/);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = m[2] || 's';
  if (unit === 'ms') return n / 1000;
  if (unit === 'min') return n * 60;
  return n;
}
function formatDuration(sec) {
  const v = Math.round(sec * 100) / 100;
  return v + 's';
}
function readCommonDur(el) {
  if (!el) return 2;
  const anims = el.querySelectorAll('animate, animateTransform, animateColor, set');
  let maxEnd = 0;
  for (const a of anims) {
    const begin = parseDuration(a.getAttribute('begin'));
    const dur = parseDuration(a.getAttribute('dur'));
    if (dur > 0) {
      const end = begin + dur;
      if (end > maxEnd) maxEnd = end;
    }
  }
  return maxEnd > 0 ? maxEnd : 2;
}
function findAnimateForField(el, fieldName) {
  if (!el) return null;
  for (const child of el.children) {
    const tag = child.localName;
    if (tag !== 'animate' && tag !== 'animateTransform' && tag !== 'animateColor' && tag !== 'set') continue;
    if (child.getAttribute('attributeName') === fieldName) return child;
  }
  return null;
}
function readAnimToState(el, fieldName) {
  const baseVal = el ? (el.getAttribute(fieldName) || '') : '';
  const animate = el ? findAnimateForField(el, fieldName) : null;
  if (!animate) {
    const defaultEnd = readCommonDur(el) || 2;
    return {
      fieldName,
      baseVal,
      beginTime: 0,
      beginValue: baseVal,
      endTime: defaultEnd,
      endValue: baseVal,
      currentTime: 0,
      middleFrames: []
    };
  }
  const begin = parseDuration(animate.getAttribute('begin'));
  const dur = parseDuration(animate.getAttribute('dur'));
  const end = begin + (dur > 0 ? dur : 2);
  const values = (animate.getAttribute('values') || '').split(';').filter(v => v !== '');
  const keyTimes = (animate.getAttribute('keyTimes') || '').split(';').map(parseFloat).filter(isFinite);
  const n = values.length;
  if (n === 0) {
    return {
      fieldName, baseVal,
      beginTime: begin,
      beginValue: baseVal,
      endTime: end,
      endValue: baseVal,
      currentTime: begin,
      middleFrames: []
    };
  }
  let kt = keyTimes;
  if (kt.length !== n) {
    kt = [];
    for (let i = 0; i < n; i++) kt.push(n === 1 ? 0 : i / (n - 1));
  }
  const middleFrames = [];
  for (let i = 1; i < n - 1; i++) {
    middleFrames.push({
      time: begin + kt[i] * (end - begin),
      value: values[i]
    });
  }
  return {
    fieldName,
    baseVal,
    beginTime: begin,
    beginValue: values[0],
    endTime: end,
    endValue: values[n - 1],
    currentTime: begin,
    middleFrames
  };
}
function collectFramesFromState(state) {
  const frames = [{ time: state.beginTime, value: state.beginValue }];
  const sorted = [...state.middleFrames].sort((a, b) => a.time - b.time);
  for (const f of sorted) {
    if (f.time > state.beginTime + 0.001 && f.time < state.endTime - 0.001) {
      frames.push({ time: f.time, value: f.value });
    }
  }
  frames.push({ time: state.endTime, value: state.endValue });
  return frames;
}
function writeAnimFromState(target, fieldName, state) {
  const begin = state.beginTime;
  const end = state.endTime;
  const dur = end - begin;
  if (dur <= 0) return false;
  const frames = collectFramesFromState(state);
  const values = frames.map(f => f.value);
  const keyTimes = frames.map(f => {
    const kt = (f.time - begin) / dur;
    return String(Math.round(kt * 1000) / 1000);
  });
  let animateEl = findAnimateForField(target, fieldName);
  if (!animateEl) {
    animateEl = document.createElementNS(SVG_NS, 'animate');
    animateEl.setAttribute('attributeName', fieldName);
    animateEl.setAttribute('repeatCount', 'indefinite');
    target.appendChild(animateEl);
  }
  animateEl.setAttribute('begin', formatDuration(begin));
  animateEl.setAttribute('dur', formatDuration(dur));
  animateEl.setAttribute('values', values.join(';'));
  animateEl.setAttribute('keyTimes', keyTimes.join(';'));
  animateEl.removeAttribute('from');
  animateEl.removeAttribute('to');
  animateEl.removeAttribute('by');
  return true;
}
function openFieldAnimDialog(el, fieldName) {
  if (!selectedPath) return;
  const state = readAnimToState(el, fieldName);
  const fieldLabel = fieldName;

  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal modal--field-anim" role="dialog" aria-modal="true" aria-labelledby="faTitle">
      <h3 id="faTitle" class="modal__title">${t('fieldAnim.title') || '设置字段动画'}：${fieldLabel}</h3>
      <div class="fa-timeline">
        <div class="fa-timeline-track">
          <div class="fa-timeline-thumb" style="left:0%"></div>
        </div>
      </div>
      <div class="fa-grid">
        <div class="fa-col">
          <div class="fa-col__title">${t('fieldAnim.start') || '开始'}</div>
          <label class="modal__label">${t('fieldAnim.time') || '时间'}</label>
          <input class="modal__input" type="number" min="0" step="0.1" inputmode="decimal" data-field="beginTime" />
          <label class="modal__label">${t('fieldAnim.value') || '参数'}</label>
          <input class="modal__input" type="text" data-field="beginValue" />
        </div>
        <div class="fa-col">
          <div class="fa-col__title">${t('fieldAnim.current') || '当前'}</div>
          <label class="modal__label">${t('fieldAnim.time') || '时间'}</label>
          <input class="modal__input" type="number" min="0" step="0.1" inputmode="decimal" data-field="currentTime" />
          <label class="modal__label">${t('fieldAnim.value') || '参数'}</label>
          <input class="modal__input" type="text" data-field="currentValue" />
        </div>
        <div class="fa-col">
          <div class="fa-col__title">${t('fieldAnim.end') || '结束'}</div>
          <label class="modal__label">${t('fieldAnim.time') || '时间'}</label>
          <input class="modal__input" type="number" min="0.1" step="0.1" inputmode="decimal" data-field="endTime" />
          <label class="modal__label">${t('fieldAnim.value') || '参数'}</label>
          <input class="modal__input" type="text" data-field="endValue" />
        </div>
      </div>
      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="cancel">${t('btn.cancel')}</button>
        <button class="btn btn--primary" type="button" data-action="apply">${t('fieldAnim.confirm') || '确认'}</button>
      </div>
    </div>
  `;
  document.body.appendChild(mask);
  const release = trapFocusIn(mask);
  const trackEl = mask.querySelector('.fa-timeline-track');
  const thumbEl = mask.querySelector('.fa-timeline-thumb');
  const beginTimeInput = mask.querySelector('[data-field="beginTime"]');
  const beginValueInput = mask.querySelector('[data-field="beginValue"]');
  const currTimeInput = mask.querySelector('[data-field="currentTime"]');
  const currValueInput = mask.querySelector('[data-field="currentValue"]');
  const endTimeInput = mask.querySelector('[data-field="endTime"]');
  const endValueInput = mask.querySelector('[data-field="endValue"]');
  function findFrameAt(time) {
    for (let i = 0; i < state.middleFrames.length; i++) {
      if (Math.abs(state.middleFrames[i].time - time) < 0.01) return i;
    }
    return -1;
  }
  function renderDots() {
    trackEl.querySelectorAll('.fa-timeline-dot').forEach(d => d.remove());
    const dur = state.endTime - state.beginTime;
    if (dur <= 0) return;
    const dots = [];
    dots.push({ time: state.beginTime });
    for (const f of state.middleFrames) {
      if (f.time > state.beginTime + 0.001 && f.time < state.endTime - 0.001) {
        dots.push({ time: f.time });
      }
    }
    dots.push({ time: state.endTime });
    for (const d of dots) {
      const ratio = (d.time - state.beginTime) / dur;
      const dot = document.createElement('div');
      dot.className = 'fa-timeline-dot';
      dot.style.left = (Math.max(0, Math.min(1, ratio)) * 100) + '%';
      dot.dataset.time = String(d.time);
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        state.currentTime = d.time;
        render();
      });
      trackEl.appendChild(dot);
    }
  }
  function renderThumb() {
    const dur = state.endTime - state.beginTime;
    if (dur <= 0) return;
    const ratio = (state.currentTime - state.beginTime) / dur;
    thumbEl.style.left = (Math.max(0, Math.min(1, ratio)) * 100) + '%';
  }
  function renderCurrentColumn() {
    const isBegin = Math.abs(state.currentTime - state.beginTime) < 0.001;
    const isEnd = Math.abs(state.currentTime - state.endTime) < 0.001;
    currTimeInput.value = String(Math.round(state.currentTime * 100) / 100);
    if (isBegin) {
      currValueInput.value = state.beginValue;
      currValueInput.readOnly = true;
    } else if (isEnd) {
      currValueInput.value = state.endValue;
      currValueInput.readOnly = true;
    } else {
      const idx = findFrameAt(state.currentTime);
      if (idx >= 0) {
        currValueInput.value = state.middleFrames[idx].value;
      } else {
        currValueInput.value = '';
      }
      currValueInput.readOnly = false;
    }
  }
  function render() {
    beginTimeInput.value = String(Math.round(state.beginTime * 100) / 100);
    beginValueInput.value = state.beginValue;
    endTimeInput.value = String(Math.round(state.endTime * 100) / 100);
    endValueInput.value = state.endValue;
    renderCurrentColumn();
    renderDots();
    renderThumb();
  }
  let dragging = false;
  function updateFromX(clientX) {
    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    let ratio = (clientX - rect.left) / rect.width;
    ratio = Math.max(0, Math.min(1, ratio));
    let time = state.beginTime + ratio * (state.endTime - state.beginTime);
    const snapThreshold = 0.02 * (state.endTime - state.beginTime);
    if (Math.abs(time - state.beginTime) < snapThreshold) time = state.beginTime;
    else if (Math.abs(time - state.endTime) < snapThreshold) time = state.endTime;
    else {
      for (const f of state.middleFrames) {
        if (Math.abs(f.time - time) < snapThreshold) { time = f.time; break; }
      }
    }
    state.currentTime = Math.round(time * 100) / 100;
    renderCurrentColumn();
    renderThumb();
  }
  thumbEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    dragging = true;
    try { thumbEl.setPointerCapture(e.pointerId); } catch (_) {}
  });
  thumbEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    updateFromX(e.clientX);
  });
  function endDrag(e) {
    dragging = false;
    try { thumbEl.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  thumbEl.addEventListener('pointerup', endDrag);
  thumbEl.addEventListener('pointercancel', endDrag);
  trackEl.addEventListener('click', (e) => {
    if (e.target === thumbEl) return;
    updateFromX(e.clientX);
  });
  currTimeInput.addEventListener('change', () => {
    let v = parseFloat(currTimeInput.value);
    if (!isFinite(v)) { renderCurrentColumn(); return; }
    if (v < state.beginTime) v = state.beginTime;
    if (v > state.endTime) v = state.endTime;
    state.currentTime = Math.round(v * 100) / 100;
    renderCurrentColumn();
    renderThumb();
  });
  currValueInput.addEventListener('input', () => {
    if (currValueInput.readOnly) return;
    const v = currValueInput.value;
    const idx = findFrameAt(state.currentTime);
    const isEdge = Math.abs(state.currentTime - state.beginTime) < 0.001
                || Math.abs(state.currentTime - state.endTime) < 0.001;
    if (isEdge) return;
    if (v === '') {
      if (idx >= 0) {
        state.middleFrames.splice(idx, 1);
        renderDots();
      }
    } else {
      if (idx >= 0) {
        state.middleFrames[idx].value = v;
      } else {
        state.middleFrames.push({ time: state.currentTime, value: v });
        renderDots();
      }
    }
  });
  beginTimeInput.addEventListener('change', () => {
    let v = parseFloat(beginTimeInput.value);
    if (!isFinite(v) || v < 0) { beginTimeInput.value = String(state.beginTime); return; }
    if (v >= state.endTime) {
      v = state.endTime - 0.1;
      if (v < 0) v = 0;
    }
    const removed = state.middleFrames.filter(f => f.time <= v + 0.001).length;
    state.beginTime = Math.round(v * 100) / 100;
    state.middleFrames = state.middleFrames.filter(f => f.time > state.beginTime + 0.001);
    if (state.currentTime < state.beginTime) state.currentTime = state.beginTime;
    if (removed > 0) {
      showToast(t('fieldAnim.framesRemoved', { count: removed }) || `已删除 ${removed} 个越界关键帧`);
    }
    render();
  });
  beginValueInput.addEventListener('input', () => {
    state.beginValue = beginValueInput.value;
    renderCurrentColumn();
  });
  endTimeInput.addEventListener('change', () => {
    let v = parseFloat(endTimeInput.value);
    if (!isFinite(v) || v <= state.beginTime) {
      endTimeInput.value = String(state.endTime);
      return;
    }
    const removed = state.middleFrames.filter(f => f.time >= v - 0.001).length;
    state.endTime = Math.round(v * 100) / 100;
    state.middleFrames = state.middleFrames.filter(f => f.time < state.endTime - 0.001);
    if (state.currentTime > state.endTime) state.currentTime = state.endTime;
    if (removed > 0) {
      showToast(t('fieldAnim.framesRemoved', { count: removed }) || `已删除 ${removed} 个越界关键帧`);
    }
    render();
  });
  endValueInput.addEventListener('input', () => {
    state.endValue = endValueInput.value;
    renderCurrentColumn();
  });
  const close = () => {
    if (release) release();
    if (mask.parentNode) mask.parentNode.removeChild(mask);
  };
  mask.querySelector('[data-action="cancel"]').addEventListener('click', close);
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
  mask.querySelector('[data-action="apply"]').addEventListener('click', () => {
    if (state.endTime <= state.beginTime) {
      showToast(t('fieldAnim.invalidRange') || '结束时间必须大于开始时间');
      return;
    }
    if (state.beginValue === '' || state.endValue === '') {
      showToast(t('fieldAnim.emptyValue') || '参数不能为空');
      return;
    }
    let svgRoot;
    try { svgRoot = parseSVG(codeEl.value); }
    catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }
    const target = resolvePath(svgRoot, selectedPath);
    if (!target) { showToast(t('toast.noSourceLocate')); return; }
    const ok = writeAnimFromState(target, fieldName, state);
    if (!ok) { showToast(t('fieldAnim.invalidRange') || '结束时间必须大于开始时间'); return; }
    codeEl.value = serializeSVG(svgRoot);
    currentSvg = svgRoot;
    invalidateLineOffsets();
    renderEditor();
    renderPreview();
    saveDraftDebounced();
    recordSnapshot(true);
    close();
    showToast(t('fieldAnim.saved', { field: fieldName }) || `已设置 ${fieldName} 动画`);
    suppressAttrRebuild = true;
    setTimeout(() => {
      suppressAttrRebuild = false;
      if (attrPanelOpen && !canvasRootMode) rebuildAttrPanel();
    }, 120);
  });
  render();
}

function makeRow(el, spec, isReadOnly, isCanvas) {
  const row = document.createElement('div');
  row.className = 'attr-row';
  if (spec.type === 'textarea') row.classList.add('attr-row--full');

  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = resolveAttrLabel(spec, el);
  label.title = spec.name;
  const _id = nextRowUid();
  label.htmlFor = _id;
  const animBuilder = getFieldAnimBuilder(spec.name);
  const canAddPreset = !!animBuilder && spec.type !== 'textarea';
  const canKeyframe = !!spec.animatable;

  if (!isReadOnly && !isCanvas && (canAddPreset || canKeyframe)) {
    if (canAddPreset) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'attr-row__anim-add';
      addBtn.title = t('anim.addAnimFor', { field: resolveAttrLabel(spec, el) });
      addBtn.textContent = '+';
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        addFieldAnim(el, resolveAttrLabel(spec, el), animBuilder);
      });
      label.appendChild(addBtn);
    }
    if (canKeyframe) {
      const kfBtn = document.createElement('button');
      kfBtn.type = 'button';
      kfBtn.className = 'attr-row__kf-btn';
      kfBtn.title = t('keyframe.addBtn') || '打关键帧';
      kfBtn.textContent = '◆';
      if (hasFieldAnim(el, spec.name)) kfBtn.classList.add('has-kf');
      kfBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openFieldAnimDialog(el, spec.name);
      });
      label.appendChild(kfBtn);
    }
    if (hasFieldAnim(el, spec.name) && (canAddPreset || canKeyframe)) {
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'attr-row__anim-remove';
      rmBtn.title = t('anim.removeAnim');
      rmBtn.textContent = '−';
      rmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFieldAnims(el, spec.name);
      });
      label.appendChild(rmBtn);
    }
  }
  row.appendChild(label);
  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  row.appendChild(ctrl);
  let value = el.getAttribute(spec.name) || '';
  if (!value && el.style && el.style.getPropertyValue(spec.name)) {
    value = el.style.getPropertyValue(spec.name);
    label.classList.add('attr-row__label--from-style');
  }
  let input;
  if (spec.type === 'select') {
    input = document.createElement('select');
    input.className = 'attr-row__select';
    input.id = _id;
    input.dataset.attrName = spec.name;
    spec.options.forEach(opt => {
      const o = document.createElement('option');
      o.value = opt;
      o.textContent = opt === '' ? t('field.defaultOption') || '(default)' : opt;
      input.appendChild(o);
    });
    input.value = value;
  } else if (spec.type === 'textarea') {
    input = document.createElement('textarea');
    input.className = 'attr-row__textarea';
    input.id = _id;
    input.dataset.attrName = spec.name;
    input.value = value;
  } else if (spec.type === 'color') {
    const wrap = document.createElement('div');
    wrap.className = 'attr-color';
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.className = 'attr-color__picker';
    picker.value = /^#[0-9a-f]{6}$/i.test(value) ? value
                : /^#[0-9a-f]{3}$/i.test(value) ? '#' + value[1]+value[1]+value[2]+value[2]+value[3]+value[3]
                : '#000000';
    const text = document.createElement('input');
    text.type = 'text';
    text.className = 'attr-row__input attr-color__text';
    text.id = _id;
    text.dataset.attrName = spec.name;
    text.value = value;
    text.placeholder = '#000000 / none / url(#id)';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'attr-color__toggle';
    toggle.title = t('color.moreOptions');
    toggle.textContent = '▾';

    picker.addEventListener('input', () => {
      text.value = picker.value;
      if (isCanvas) commitCanvasAttr(spec.name, picker.value);
      else commitAttrChange(el, spec.name, picker.value);
    });
    picker.addEventListener('change', () => {
      pushRecentColor(picker.value);
    });
    text.addEventListener('input', () => {
      if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value;
      if (isCanvas) scheduleCanvasAttrCommit(spec.name, text.value);
      else scheduleAttrCommit(el, spec.name, text.value);
    });
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverContext(isCanvas ? null : selectedPath, spec.name);
      openColorPopover(toggle, text.value, (val) => {
        text.value = val;
        if (/^#[0-9a-f]{6}$/i.test(val)) picker.value = val;
        if (isCanvas) {
          clearTimeout(canvasAttrTimer);
          commitCanvasAttr(spec.name, val);
        } else {
          commitAttrChange(el, spec.name, val);
        }
      });
    });
    wrap.appendChild(picker);
    wrap.appendChild(text);
    wrap.appendChild(toggle);
    ctrl.appendChild(wrap);
    if (isReadOnly) { picker.disabled = true; text.disabled = true; toggle.disabled = true; }
    return row;
  } else {
    input = document.createElement('input');
    input.type = spec.type === 'number' ? 'number' : 'text';
    input.id = _id;
    input.dataset.attrName = spec.name;
    if (spec.type === 'number') {
      if (spec.step != null) input.step = spec.step;
      if (spec.min  != null) input.min  = spec.min;
      if (spec.max  != null) input.max  = spec.max;
    }
    input.className = 'attr-row__input';
    input.value = value;
    if (spec.name === 'd' || spec.name === 'points') {
      input.placeholder = spec.name === 'd' ? 'M 0 0 L 100 0' : '0,0 100,0 100,100';
    }
  }
  input.addEventListener('input', () => {
    if (isCanvas) scheduleCanvasAttrCommit(spec.name, input.value);
    else scheduleAttrCommit(el, spec.name, input.value);
  });
  if (spec.type === 'select') {
    input.addEventListener('change', () => {
      if (isCanvas) {
        clearTimeout(canvasAttrTimer);
        commitCanvasAttr(spec.name, input.value);
      } else {
        commitAttrChange(el, spec.name, input.value);
      }
    });
  }
  if (isReadOnly) input.disabled = true;
  ctrl.appendChild(input);

  if (spec.presets && spec.presets.length > 0 && !isReadOnly) {
    const presetSel = document.createElement('select');
    presetSel.className = 'attr-row__select';
    presetSel.style.cssText = 'margin-top:4px;height:22px;padding:0 4px;font-size:11px;';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = ''; emptyOpt.textContent = t('field.presetPlaceholder') || '…';
    presetSel.appendChild(emptyOpt);
    spec.presets.forEach(p => {
      const o = document.createElement('option');
      o.value = p.value; o.textContent = t(p.labelKey);
      presetSel.appendChild(o);
    });
    presetSel.value = '';
    presetSel.addEventListener('change', () => {
      const hasEmpty = spec.presets.some(p => p.value === '');
      if (presetSel.value === '' && !hasEmpty) return;
      input.value = presetSel.value;
      if (isCanvas) {
        clearTimeout(canvasAttrTimer);
        commitCanvasAttr(spec.name, presetSel.value);
      } else {
        commitAttrChange(el, spec.name, presetSel.value);
      }
    });
    ctrl.appendChild(presetSel);
  }
  if (!isReadOnly && !isCanvas && spec.sliders === 'values') {
    const sliders = makeValuesSliders(el.getAttribute(spec.name) || '', (newVal) => {
      commitAttrChange(el, spec.name, newVal);
    });
    if (sliders.childElementCount > 0) ctrl.appendChild(sliders);
  }
  if (!isReadOnly && !isCanvas && spec.sliders === 'fromto') {
    const sliders = makeFromToSliders(el, spec.name, (newVal) => {
      commitAttrChange(el, spec.name, newVal);
    });
    if (sliders && sliders.childElementCount > 0) ctrl.appendChild(sliders);
  }
  return row;
}
function collectDefsIds(tagName) {
  if (!currentSvg) return [];
  const ids = [];
  currentSvg.querySelectorAll(tagName).forEach(el => {
    const id = el.getAttribute('id');
    if (id) ids.push(id);
  });
  return ids;
}
const REF_ONCREATE_HANDLERS = {
  filter: (targetEl, attrName, anchorBtn) => {
    openFilterPicker(anchorBtn, [...selectedPath], attrName);
  },
  marker: (targetEl, attrName, anchorBtn) => {
    openMarkerPicker(anchorBtn, [...selectedPath], attrName);
  }
};
function makeRefRow(el, spec, isReadOnly, isCanvas) {
  const row = document.createElement('div');
  row.className = 'attr-row';
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = resolveAttrLabel(spec, el);
  label.title = spec.name;
  const _id = nextRowUid();
  label.htmlFor = _id;
  row.appendChild(label);
  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  if (spec.onCreate) ctrl.classList.add('attr-row__control--with-extra');
  const targetEl = isCanvas ? currentSvg : el;
  const value = targetEl.getAttribute(spec.name) || '';
  const m = value.match(/url\(#([^)]+)\)/);
  const currentId = m ? m[1] : '';
  const ids = collectDefsIds(spec.defTag);
  const input = document.createElement('input');
  input.type = 'text';
  input.id = _id;
  input.className = 'attr-row__input';
  input.value = currentId;
  input.placeholder = ids.length ? ids.slice(0, 2).map(i => '#' + i).join(' / ') : 'id';
  if (isReadOnly) input.disabled = true;
  const listId = 'ref-list-' + Math.random().toString(36).slice(2, 8);
  const datalist = document.createElement('datalist');
  datalist.id = listId;
  ids.forEach(id => {
    const opt = document.createElement('option');
    opt.value = id;
    datalist.appendChild(opt);
  });
  input.setAttribute('list', listId);
  const commit = () => {
    const v = input.value.trim().replace(/^#/, '');
    const finalVal = v ? `url(#${v})` : '';
    if (isCanvas) commitCanvasAttr(spec.name, finalVal);
    else commitAttrChange(el, spec.name, finalVal);
  };
  input.addEventListener('change', commit);
  ctrl.appendChild(input);

  if (spec.onCreate && !isReadOnly) {
    const extraBtn = document.createElement('button');
    extraBtn.type = 'button';
    extraBtn.className = 'attr-row__extra-btn';
    extraBtn.textContent = '＋';
    extraBtn.title = t('btn.newItem') || 'New';
    extraBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const handler = REF_ONCREATE_HANDLERS[spec.onCreate];
      if (handler) handler(el, spec.name, extraBtn);
    });
    ctrl.appendChild(extraBtn);
  }

  ctrl.appendChild(datalist);
  row.appendChild(ctrl);
  return row;
}
function makeStructureGroup(el, isReadOnly) {
  const group = document.createElement('div');
  group.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title'; tEl.textContent = t('group.structure');
  const items = document.createElement('div');
  items.className = 'attr-group__items';
  items.style.gridTemplateColumns = '1fr 1fr';

  items.appendChild(makeChildTextRow(el, 'title', 'text', isReadOnly));
  items.appendChild(makeChildTextRow(el, 'desc',  'textarea', isReadOnly));

  const dupBtn = document.createElement('button');
  dupBtn.type = 'button';
  dupBtn.className = 'attr-action-btn';
  dupBtn.textContent = t('btn.copy');
  dupBtn.addEventListener('click', duplicateSelectedElement);

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'attr-action-btn attr-action-btn--danger';
  delBtn.textContent = t('btn.delete');
  delBtn.addEventListener('click', deleteSelectedElement);

  const copyAttrBtn = document.createElement('button');
  copyAttrBtn.type = 'button';
  copyAttrBtn.className = 'attr-action-btn';
  copyAttrBtn.textContent = t('btn.copyAttr');
  copyAttrBtn.title = t('btn.copyAttrTitle');
  copyAttrBtn.disabled = isReadOnly;
  copyAttrBtn.addEventListener('click', () => copyElementAttrs(el));

  const pasteAttrBtn = document.createElement('button');
  pasteAttrBtn.type = 'button';
  pasteAttrBtn.className = 'attr-action-btn attr-action-btn--paste';
  pasteAttrBtn.textContent = t('btn.pasteAttr');
  pasteAttrBtn.title = t('btn.pasteAttrTitle');
  pasteAttrBtn.disabled = isReadOnly || !attrClipboard;
  pasteAttrBtn.addEventListener('click', () => pasteElementAttrs(el));
  items.appendChild(dupBtn);
  items.appendChild(delBtn);
  items.appendChild(copyAttrBtn);
  items.appendChild(pasteAttrBtn);
  group.appendChild(tEl);
  group.appendChild(items);
  return group;
}
function makeChildAnimsGroup(el, isReadOnly) {
  const animChildren = [];
  Array.from(el.children || []).forEach((child, idx) => {
    if (ANIM_TAGS.has(child.localName.toLowerCase())) animChildren.push({ child, idx });
  });
  if (animChildren.length === 0) return null;
  const animGroup = document.createElement('div');
  animGroup.className = 'attr-group';
  const animTitle = document.createElement('div');
  animTitle.className = 'attr-group__title';
  animTitle.textContent = t('group.animation');
  const animItems = document.createElement('div');
  animItems.className = 'attr-group__items';
  animItems.style.gridTemplateColumns = '1fr';
  animChildren.forEach(({ child, idx }) => {
    const row = document.createElement('div');
    row.className = 'attr-anim-row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'attr-anim-item';
    const an = child.getAttribute('attributeName') || '';
    btn.textContent = `<${child.localName}>${an ? ' ' + an : ''}`;
    btn.addEventListener('click', () => {
      const newPath = [...selectedPath, idx];
      const svgVisible = canvasEl.firstElementChild;
      const target = svgVisible ? resolvePath(svgVisible, newPath) : null;
      if (target) {
        selectedPath = newPath;
        _selectedElementTag = target.localName;
        _selectedElementId  = target.getAttribute('id') || null;
        applySelectionOutline(target);
        rebuildAttrPanel();
      }
    });
    row.appendChild(btn);
    if (!isReadOnly) {
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'attr-anim-remove';
      rmBtn.title = t('anim.removeAnim');
      rmBtn.textContent = '−';
      rmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const animPath = [...selectedPath, idx];
        if (!deleteElementAtPath(animPath)) return;
        suppressAttrRebuild = true;
        setTimeout(() => {
          suppressAttrRebuild = false;
          if (attrPanelOpen && !canvasRootMode && selectedPath) rebuildAttrPanel();
        }, 120);
        showToast(t('anim.deletedAnim') || t('toast.deleted'));
      });
      row.appendChild(rmBtn);
    }
    animItems.appendChild(row);
  });
  animGroup.appendChild(animTitle);
  animGroup.appendChild(animItems);
  return animGroup;
}
function buildAnimFromSpecPreset(preset, el) {
  if (!preset) return '';
  const attrs = { ...(preset.attrs || {}) };
  if (preset.dynamic === 'rotateCenter') {
    const c = getElementCenter(el);
    attrs.attributeName = attrs.attributeName || 'transform';
    attrs.from = `0 ${c.x} ${c.y}`;
    attrs.to   = `360 ${c.x} ${c.y}`;
  }
  return buildAnimTag(preset.kind, attrs);
}

function makeTransformGroup(el, isReadOnly) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title';
  tEl.textContent = t('group.transform');
  const items = document.createElement('div');
  items.className = 'attr-group__items';

  const raw = el.getAttribute('transform') || '';
  const parsed = parseTransform(raw);
  const center = getElementCenter(el);
  const values = {
    tx: parsed.tx, ty: parsed.ty,
    rot: parsed.rot,
    rotCx: parsed.rotCx != null ? parsed.rotCx : center.x,
    rotCy: parsed.rotCy != null ? parsed.rotCy : center.y,
    scale: parsed.scale,
    skewX: parsed.skewX,
    skewY: parsed.skewY,
    extra: parsed.extra
  };
  if (parsed.matrix) {
    const notice = document.createElement('div');
    notice.style.cssText = 'grid-column:1 / -1;font-size:11px;color:#b45309;background:rgba(245,158,11,.08);padding:6px 8px;border-radius:4px;line-height:1.4;word-break:break-all;';
    notice.textContent = `matrix(${parsed.matrix})`;
    items.appendChild(notice);
  }
  CONFIG.transformSpecs.forEach(spec => {
    const row = document.createElement('div');
    row.className = 'attr-row';
    const label = document.createElement('label');
    label.className = 'attr-row__label';
    label.textContent = t(spec.labelKey);
    const _id = nextRowUid();
    label.htmlFor = _id;
    if (!isReadOnly && spec.preset) {
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'attr-row__anim-add';
      addBtn.title = t('anim.addAnimFor', { field: t(spec.labelKey) });
      addBtn.textContent = '+';
      addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const markup = buildAnimFromSpecPreset(spec.preset, el);
        addFieldAnim(el, t(spec.labelKey), () => markup);
      });
      label.appendChild(addBtn);
    }
    row.appendChild(label);
    const ctrl = document.createElement('div');
    ctrl.className = 'attr-row__control';
    const input = document.createElement('input');
    input.type = 'number';
    input.id = _id;
    input.className = 'attr-row__input';
    input.value = String(values[spec.key]);
    if (spec.step != null) input.step = spec.step;
    if (spec.min != null) input.min = spec.min;
    if (isReadOnly) input.disabled = true;

    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      values[spec.key] = isFinite(v) ? v : (spec.key === 'scale' ? 1 : (spec.key === 'rotCx' || spec.key === 'rotCy' ? null : 0));
      scheduleTransformCommit(el, values, center);
    });
    ctrl.appendChild(input);
    row.appendChild(ctrl);
    items.appendChild(row);
  });

  const cssSpecs = [
    { name: 'transform-origin', type: 'text' },
    { name: 'transform-box',    type: 'select', options: ['', 'view-box', 'fill-box', 'stroke-box', 'content-box', 'border-box'] }
  ];
  cssSpecs.forEach(spec => items.appendChild(makeStyleRow(el, spec, isReadOnly)));

  if (parsed.extra) {
    const notice = document.createElement('div');
    notice.style.cssText = 'grid-column:1 / -1;font-size:11px;color:#b45309;padding:2px 0;';
    notice.textContent = 'extra: ' + parsed.extra;
    items.appendChild(notice);
  }

  if (!isReadOnly) {
    const quickWrap = document.createElement('div');
    quickWrap.style.cssText = 'grid-column:1 / -1;display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'attr-action-btn';
    resetBtn.style.cssText = 'flex:1;min-width:0;padding:5px 8px;font-size:11px;';
    resetBtn.textContent = t('btn.resetTransform');
    resetBtn.addEventListener('click', () => {
      commitTransform(el, { tx: 0, ty: 0, rot: 0, rotCx: null, rotCy: null, scale: 1, skewX: 0, skewY: 0, extra: '' }, center);
      rebuildAttrPanel();
    });
    quickWrap.appendChild(resetBtn);
    items.appendChild(quickWrap);
  }

  g.appendChild(tEl);
  g.appendChild(items);
  return g;
}
function scheduleTransformCommit(el, values, center) {
  clearTimeout(attrCommitTimer);
  attrCommitTimer = setTimeout(() => commitTransform(el, values, center), 300);
}
function commitTransform(el, values, center) {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.srcMissing')); return; }
  const newValue = buildTransform(values, center.x, center.y);
  const original = codeEl.value.slice(loc.start, loc.end);
  const patched = patchAttrInTag(original, 'transform', newValue);
  if (patched === original) return;
  codeEl.value = codeEl.value.slice(0, loc.start) + patched + codeEl.value.slice(loc.end);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { suppressAttrRebuild = false; }, 400);
}
function getPosAttrs(tag) {
  const list = (CONFIG && CONFIG.posAttrs && CONFIG.posAttrs[tag]) || [];
  if (list.length === 0) return [];
  const textareaSet = new Set(CONFIG.posAttrTextarea || []);
  const attrs = list.map(item => {
    if (typeof item === 'string') {
      return {
        name: item,
        type: textareaSet.has(item) ? 'textarea' : 'number',
        animatable: true
      };
    }
    return { animatable: true, type: 'number', ...item };
  });
  if (CONFIG.pathLengthTags && CONFIG.pathLengthTags.includes(tag)) {
    attrs.push({ name: 'pathLength', type: 'number', animatable: true });
  }
  return attrs;
}
function getAnimSpecs() {
  return (CONFIG && CONFIG.animSpecs) || [];
}
function parseAnimValueList(str) {
  if (!str) return [];
  return str.split(';').map(s => s.trim()).filter(Boolean);
}
function parseAnimValueSingle(str) {
  if (!str) return [];
  const s = String(str).trim();
  if (!s) return [];
  return s.split(/[\s,]+/).map(p => p.trim()).filter(Boolean);
}
function isNumericComponent(s) {
  if (s == null) return false;
  const str = String(s).trim();
  if (str === '') return false;
  return /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(str);
}
function isColorComponent(s) {
  if (s == null) return false;
  const str = String(s).trim().toLowerCase();
  if (!str) return false;
  if (/^#[0-9a-f]{3}$/i.test(str) || /^#[0-9a-f]{6}$/i.test(str) || /^#[0-9a-f]{8}$/i.test(str)) return true;
  if (/^rgb(a)?\(/.test(str)) return true;
  if (/^hsl(a)?\(/.test(str)) return true;
  return false;
}
function detectValuesType(items) {
  if (!items || items.length === 0) return 'mixed';
  if (items.every(isNumericComponent)) return 'number';
  if (items.every(isColorComponent)) return 'color';
  return 'mixed';
}
function computeRangeForNums(nums) {
  const finites = nums.filter(n => isFinite(n));
  if (finites.length === 0) return { min: 0, max: 1, step: 0.01 };
  const lo = Math.min(...finites);
  const hi = Math.max(...finites);
  if (lo >= 0 && hi <= 1) return { min: 0, max: 1, step: 0.01 };
  const span = hi - lo || 1;
  const pad = Math.max(span * 0.2, 1);
  return { min: Math.floor(lo - pad), max: Math.ceil(hi + pad), step: span <= 10 ? 0.1 : 1 };
}
function hexToColorPickerVal(v) {
  const s = String(v || '').trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s;
  if (/^#[0-9a-f]{3}$/i.test(s)) return '#' + s[1]+s[1]+s[2]+s[2]+s[3]+s[3];
  return '#000000';
}
function suppressRebuildForSliders() {
  suppressAttrRebuild = true;
  clearTimeout(sliderSuppressTimer);
  sliderSuppressTimer = setTimeout(() => { suppressAttrRebuild = false; }, 1500);
}
let sliderSuppressTimer = 0;

function makeValuesSliders(valuesStr, onCommit) {
  const wrap = document.createElement('div');
  wrap.className = 'attr-sliders-wrap';
  const items = parseAnimValueList(valuesStr);
  if (items.length === 0) return wrap;
  const type = detectValuesType(items);
  if (type === 'mixed') {
    const notice = document.createElement('div');
    notice.className = 'attr-sliders-notice';
    notice.textContent = t('anim.mixedValues');
    wrap.appendChild(notice);
    return wrap;
  }
  const limit = Math.min(items.length, 10);
  if (items.length > 10) {
    const notice = document.createElement('div');
    notice.className = 'attr-sliders-notice';
    notice.textContent = t('anim.tooManyValues', { count: items.length });
    wrap.appendChild(notice);
  }
  if (type === 'number') {
    const nums = items.slice(0, limit).map(Number);
    const range = computeRangeForNums(nums);
    for (let i = 0; i < limit; i++) {
      const row = document.createElement('div');
      row.className = 'attr-slider-row';
      const idx = document.createElement('span');
      idx.className = 'attr-slider-row__idx';
      idx.textContent = String(i + 1);
      const slider = document.createElement('input');
      slider.type = 'range';
      slider.className = 'attr-slider-row__range';
      slider.min = String(range.min);
      slider.max = String(range.max);
      slider.step = String(range.step);
      slider.value = String(nums[i]);
      const numInput = document.createElement('input');
      numInput.type = 'number';
      numInput.className = 'attr-slider-row__num';
      numInput.step = String(range.step);
      numInput.value = String(nums[i]);
      const commit = () => {
        suppressRebuildForSliders();
        items[i] = String(slider.value);
        onCommit(items.join(';'));
      };
      slider.addEventListener('input', () => {
        numInput.value = slider.value;
        commit();
      });
      numInput.addEventListener('input', () => {
        const v = parseFloat(numInput.value);
        if (isFinite(v)) {
          if (v < parseFloat(slider.min)) slider.min = String(v);
          if (v > parseFloat(slider.max)) slider.max = String(v);
          slider.value = String(v);
          commit();
        }
      });
      row.appendChild(idx);
      row.appendChild(slider);
      row.appendChild(numInput);
      wrap.appendChild(row);
    }
  } else if (type === 'color') {
    for (let i = 0; i < limit; i++) {
      const row = document.createElement('div');
      row.className = 'attr-slider-row';
      const idx = document.createElement('span');
      idx.className = 'attr-slider-row__idx';
      idx.textContent = String(i + 1);
      const picker = document.createElement('input');
      picker.type = 'color';
      picker.className = 'attr-slider-row__color';
      picker.value = hexToColorPickerVal(items[i]);
      const text = document.createElement('input');
      text.type = 'text';
      text.className = 'attr-slider-row__text';
      text.value = items[i];
      const commit = (val) => {
        suppressRebuildForSliders();
        items[i] = val;
        onCommit(items.join(';'));
      };
      picker.addEventListener('input', () => { text.value = picker.value; commit(picker.value); });
      text.addEventListener('input', () => {
        if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value;
        commit(text.value);
      });
      row.appendChild(idx);
      row.appendChild(picker);
      row.appendChild(text);
      wrap.appendChild(row);
    }
  }
  return wrap;
}
function makeFromToSliders(el, fieldName, onCommit) {
  const wrap = document.createElement('div');
  wrap.className = 'attr-sliders-wrap attr-sliders-wrap--fromto';
  const ownItems = parseAnimValueSingle(el.getAttribute(fieldName) || '');
  const otherName = fieldName === 'from' ? 'to' : 'from';
  const otherItems = parseAnimValueSingle(el.getAttribute(otherName) || '');
  if (ownItems.length !== 1 || otherItems.length !== 1) return null;

  if (isNumericComponent(ownItems[0]) && isNumericComponent(otherItems[0])) {
    const nums = [parseFloat(ownItems[0]), parseFloat(otherItems[0])].filter(isFinite);
    const range = computeRangeForNums(nums);
    const ownNum = parseFloat(ownItems[0]);
    const row = document.createElement('div');
    row.className = 'attr-slider-row attr-slider-row--single';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'attr-slider-row__range';
    slider.min = String(range.min);
    slider.max = String(range.max);
    slider.step = String(range.step);
    slider.value = String(isFinite(ownNum) ? ownNum : 0);
    const numInput = document.createElement('input');
    numInput.type = 'number';
    numInput.className = 'attr-slider-row__num';
    numInput.step = String(range.step);
    numInput.value = String(isFinite(ownNum) ? ownNum : 0);
    const commit = () => { suppressRebuildForSliders(); onCommit(String(slider.value)); };
    slider.addEventListener('input', () => { numInput.value = slider.value; commit(); });
    numInput.addEventListener('input', () => {
      const v = parseFloat(numInput.value);
      if (isFinite(v)) {
        if (v < parseFloat(slider.min)) slider.min = String(v);
        if (v > parseFloat(slider.max)) slider.max = String(v);
        slider.value = String(v);
        commit();
      }
    });
    row.appendChild(slider);
    row.appendChild(numInput);
    wrap.appendChild(row);
    return wrap;
  }
  if (isColorComponent(ownItems[0]) && isColorComponent(otherItems[0])) {
    const row = document.createElement('div');
    row.className = 'attr-slider-row attr-slider-row--single';
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.className = 'attr-slider-row__color';
    picker.value = hexToColorPickerVal(ownItems[0]);
    const text = document.createElement('input');
    text.type = 'text';
    text.className = 'attr-slider-row__text';
    text.value = ownItems[0];
    const commit = (val) => { suppressRebuildForSliders(); onCommit(val); };
    picker.addEventListener('input', () => { text.value = picker.value; commit(picker.value); });
    text.addEventListener('input', () => {
      if (/^#[0-9a-f]{6}$/i.test(text.value)) picker.value = text.value;
      commit(text.value);
    });
    row.appendChild(picker);
    row.appendChild(text);
    wrap.appendChild(row);
    return wrap;
  }
  return null;
}
function scheduleAttrCommit(el, name, value) {
  clearTimeout(attrCommitTimer);
  attrCommitTimer = setTimeout(() => commitAttrChange(el, name, value), 300);
}
function commitAttrChange(el, name, value) {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.srcMissing')); return; }
  const original = codeEl.value.slice(loc.start, loc.end);
  const patched = patchAttrInTag(original, name, value);
  if (patched === original) return;
  const newCode = codeEl.value.slice(0, loc.start) + patched + codeEl.value.slice(loc.end);
  codeEl.value = newCode;
  invalidateLineOffsets();
  const wasSuppressed = suppressAttrRebuild;
  suppressAttrRebuild = true;
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { if (!wasSuppressed) suppressAttrRebuild = false; }, 800);
}
function deleteElementAtPath(path) {
  if (!path || !path.length) return false;
  const loc = findTagOffsetByPath(codeEl.value, path);
  if (!loc) { showToast(t('toast.srcMissing')); return false; }
  let endOffset = loc.end;
  if (!loc.isSelfClosing) {
    const end = skipElementContent(codeEl.value, loc.start, loc.tag);
    if (end < 0) { showToast(t('toast.deleteFailed')); return false; }
    endOffset = end;
  }
  let start = loc.start;
  while (start > 0 && (codeEl.value[start-1] === ' ' || codeEl.value[start-1] === '\t')) start--;
  if (start > 0 && codeEl.value[start-1] === '\n') start--;
  while (endOffset < codeEl.value.length && (codeEl.value[endOffset] === '\r' || codeEl.value[endOffset] === '\n')) {
    endOffset++;
    break;
  }
  codeEl.value = codeEl.value.slice(0, start) + codeEl.value.slice(endOffset);
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  return true;
}
function deleteSelectedElement() {
  if (!selectedPath) return;
  if (!deleteElementAtPath(selectedPath)) return;
  selectedPath = null;
  if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  closeAttrPanel();
  showToast(t('toast.deleted'));
}
function duplicateSelectedElement() {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.srcMissing')); return; }
  let block = codeEl.value.slice(loc.start, loc.end);
  if (!loc.isSelfClosing) {
    const end = skipElementContent(codeEl.value, loc.start, loc.tag);
    if (end < 0) { showToast(t('toast.duplicateFailed')); return; }
    block = codeEl.value.slice(loc.start, end);
  }
  const m = block.match(/\sid="([^"]+)"/);
  if (m) {
    const newId = m[1] + '-copy';
    block = block.replace(/\sid="[^"]+"/, ` id="${newId}"`);
  }
  const insertPos = loc.isSelfClosing ? loc.end : skipElementContent(codeEl.value, loc.start, loc.tag);
  codeEl.value = codeEl.value.slice(0, insertPos) + '\n' + block + codeEl.value.slice(insertPos);
  invalidateLineOffsets();
  renderEditor(); schedulePreviewRender(); saveDraftDebounced(); recordSnapshot(true);
  showToast(t('toast.duplicated') || t('toast.copied'));
}

function scrollCodeToLine(lineNo) {
  const targetLine = lineNodes[lineNo - 1];
  let target;
  if (targetLine) {
    target = Math.max(0, targetLine.offsetTop - codeEl.clientHeight / 3);
  } else {
    const lineHeight = parseFloat(getComputedStyle(codeEl).lineHeight) || 21;
    const padTop = parseFloat(getComputedStyle(codeEl).paddingTop) || 0;
    target = Math.max(0, (lineNo - 2) * lineHeight - codeEl.clientHeight / 3 + padTop);
  }
  lockedScrollTop = target;
  codeEl.scrollTop = target;
  syncScroll();
}

function flashLocatedLine(lineNo) {
  if (currentLineEl) {
    currentLineEl.classList.remove('current', 'is-located');
    currentLineEl = null;
  }
  const target = lineNodes[lineNo - 1] || null;
  if (!target) return;
  target.classList.add('current', 'is-located');
  currentLineEl = target;
  setTimeout(() => target.classList.remove('is-located'), 1600);
}

function doLocate(startPos, endPos) {
  const isMobile = isMobileViewport();
  if (isMobile && mobileView === 'attr') setMobileView('code');
  const lineNo = posToLineNo(startPos);
  const run = () => {
    scrollCodeToLine(lineNo);
    lockedScrollTop = codeEl.scrollTop;
    flashLocatedLine(lineNo);
  };
  if (isMobile) {
    try { codeEl.setSelectionRange(startPos, endPos); } catch (_) {}
    requestAnimationFrame(() => requestAnimationFrame(run));
  } else {
    codeEl.focus({ preventScroll: true });
    try { codeEl.setSelectionRange(startPos, endPos); } catch (_) {}
    requestAnimationFrame(run);
  }
}

function locateSelectedInSource() {
  if (canvasRootMode) {
    const rootLoc = findRootSvgTag(codeEl.value);
    if (!rootLoc) { showToast(t('toast.noSourceLocate')); return; }
    doLocate(rootLoc.start, rootLoc.end);
    return;
  }
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }
  let end = loc.end;
  if (!loc.isSelfClosing) {
    const e = skipElementContent(codeEl.value, loc.start, loc.tag);
    if (e > 0) end = e;
  }
  doLocate(loc.start, end);
}

function rebuildCanvasAttrPanel() {
  if (!currentSvg) { clearSelection(); return; }
  closeAnimAddMenu();
  attrPanelTag.textContent = '<svg>';
  attrPanelId.hidden = true;
  const loc = findRootSvgTag(codeEl.value);
  const isReadOnly = !loc;
  attrPanelWarning.hidden = !isReadOnly;
  attrPanelBody.innerHTML = '';
  attrPanelBody.appendChild(makeViewBoxGroup(isReadOnly));
  attrPanelBody.appendChild(makeCanvasSizeGroup(isReadOnly));
  attrPanelBody.appendChild(makeCanvasBackgroundGroup(isReadOnly));
  attrPanel.dataset.readonly = isReadOnly ? '1' : '';
}
function makeViewBoxGroup(isReadOnly) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title';
  tEl.textContent = t('group.canvas');
  const items = document.createElement('div');
  items.className = 'attr-group__items';
  const vbAttr = currentSvg.getAttribute('viewBox') || '';
  const p = vbAttr.trim().split(/[\s,]+/).map(Number);
  const vbv = (p.length === 4 && p.every(n => isFinite(n))) ? p : [0, 0, 100, 100];
  const vbWrap = document.createElement('div');
  vbWrap.className = 'attr-viewbox';
  const vbLabels = (CONFIG && CONFIG.vbLabels) || ['minX', 'minY', 'width', 'height'];
  const vbInputs = [];
  vbLabels.forEach((lbl, i) => {
    const row = document.createElement('div');
    row.className = 'attr-row';
    const label = document.createElement('label');
    label.className = 'attr-row__label';
    label.textContent = lbl;
    const _id = nextRowUid();
    label.htmlFor = _id;
    row.appendChild(label);
    const ctrl = document.createElement('div');
    ctrl.className = 'attr-row__control';
    const input = document.createElement('input');
    input.type = 'number';
    input.id = _id;
    input.className = 'attr-row__input';
    input.value = String(vbv[i]);
    input.step = 1;
    if (isReadOnly) input.disabled = true;
    input.addEventListener('input', () => {
      const vals = vbInputs.map(el => {
        const v = parseFloat(el.value);
        return isFinite(v) ? v : 0;
      });
      scheduleCanvasViewBoxCommit(vals);
    });
    vbInputs.push(input);
    ctrl.appendChild(input);
    row.appendChild(ctrl);
    vbWrap.appendChild(row);
  });
  items.appendChild(vbWrap);
  items.appendChild(makeRow(currentSvg, { name: 'width', type: 'text' }, isReadOnly, true));
  items.appendChild(makeRow(currentSvg, { name: 'height', type: 'text' }, isReadOnly, true));
  const parOptions = (CONFIG && CONFIG.parOptions) || [''];
  items.appendChild(makeRow(currentSvg, {
    name: 'preserveAspectRatio', type: 'select', options: parOptions
  }, isReadOnly, true));
  if (!isReadOnly) {
    const fitBtn = document.createElement('button');
    fitBtn.type = 'button';
    fitBtn.className = 'attr-fit-btn';
    fitBtn.textContent = t('btn.autoFitViewBox');
    fitBtn.addEventListener('click', autoFitViewBox);
    items.appendChild(fitBtn);
  }
  g.appendChild(tEl);
  g.appendChild(items);
  return g;
}
function makeCanvasSizeGroup(isReadOnly) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title';
  tEl.textContent = t('group.canvasSize');
  const items = document.createElement('div');
  items.className = 'attr-group__items';
  const vbAttr = currentSvg.getAttribute('viewBox') || '';
  const p = vbAttr.trim().split(/[\s,]+/).map(Number);
  const vbv = (p.length === 4 && p.every(n => isFinite(n))) ? p : [0, 0, 100, 100];
  const wRow = document.createElement('div');
  wRow.className = 'attr-row';
  const wLabel = document.createElement('label');
  wLabel.className = 'attr-row__label';
  wLabel.textContent = t('field.sizeW');
  const _wid = nextRowUid();
  wLabel.htmlFor = _wid;
  wRow.appendChild(wLabel);
  const wCtrl = document.createElement('div');
  wCtrl.className = 'attr-row__control';
  const wInput = document.createElement('input');
  wInput.type = 'number';
  wInput.id = _wid;
  wInput.className = 'attr-row__input';
  wInput.value = String(vbv[2]);
  wInput.min = '1';
  wInput.step = '1';
  wInput.inputMode = 'numeric';
  if (isReadOnly) wInput.disabled = true;
  wCtrl.appendChild(wInput);
  wRow.appendChild(wCtrl);
  items.appendChild(wRow);
  const hRow = document.createElement('div');
  hRow.className = 'attr-row';
  const hLabel = document.createElement('label');
  hLabel.className = 'attr-row__label';
  hLabel.textContent = t('field.sizeH');
  const _hid = nextRowUid();
  hLabel.htmlFor = _hid;
  hRow.appendChild(hLabel);
  const hCtrl = document.createElement('div');
  hCtrl.className = 'attr-row__control';
  const hInput = document.createElement('input');
  hInput.type = 'number';
  hInput.id = _hid;
  hInput.className = 'attr-row__input';
  hInput.value = String(vbv[3]);
  hInput.min = '1';
  hInput.step = '1';
  hInput.inputMode = 'numeric';
  if (isReadOnly) hInput.disabled = true;
  hCtrl.appendChild(hInput);
  hRow.appendChild(hCtrl);
  items.appendChild(hRow);
  if (!isReadOnly) {
    const presetsWrap = document.createElement('div');
    presetsWrap.className = 'attr-group__presets';
    presetsWrap.style.gridColumn = '1 / -1';
    (CONFIG.canvasPresets || []).forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'attr-preset-btn';
      btn.textContent = t('canvasPreset.' + preset.key);
      btn.title = t('canvasPreset.' + preset.key);
      btn.addEventListener('click', () => {
        const dims = computePresetSize(preset, vbv[2], vbv[3]);
        if (!dims) return;
        if (dims.w > 10000 || dims.h > 10000) {
          showToast(t('toast.canvasTooLarge'));
          return;
        }
        commitCanvasSize(vbv[0], vbv[1], dims.w, dims.h);
      });
      presetsWrap.appendChild(btn);
    });
    items.appendChild(presetsWrap);

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'attr-fit-btn';
    applyBtn.textContent = t('btn.applyCanvasSize');
    applyBtn.addEventListener('click', () => {
      const newW = parseFloat(wInput.value);
      const newH = parseFloat(hInput.value);
      if (!isFinite(newW) || newW <= 0 || !isFinite(newH) || newH <= 0) {
        showToast(t('toast.invalidCanvasSize'));
        return;
      }
      if (newW > 10000 || newH > 10000) {
        showToast(t('toast.canvasTooLarge'));
        return;
      }
      commitCanvasSize(vbv[0], vbv[1], newW, newH);
    });
    items.appendChild(applyBtn);
  }
  g.appendChild(tEl);
  g.appendChild(items);
  return g;
}
function commitCanvasSize(minX, minY, newW, newH) {
  const loc = findRootSvgTag(codeEl.value);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }
  const vbAttr = currentSvg.getAttribute('viewBox') || '';
  const p = vbAttr.trim().split(/[\s,]+/).map(Number);
  const oldW = (p.length === 4 && isFinite(p[2]) && p[2] > 0) ? p[2] : newW;
  const oldH = (p.length === 4 && isFinite(p[3]) && p[3] > 0) ? p[3] : newH;
  const centerX = minX + oldW / 2;
  const centerY = minY + oldH / 2;
  const newMinX = centerX - newW / 2;
  const newMinY = centerY - newH / 2;
  const fmt = (n) => String(Math.round(n * 100) / 100);
  const oldOpenTag = codeEl.value.slice(loc.openStart, loc.openEnd);
  let newOpenTag = oldOpenTag;
  newOpenTag = patchAttrInTag(newOpenTag, 'viewBox', `${fmt(newMinX)} ${fmt(newMinY)} ${fmt(newW)} ${fmt(newH)}`);
  newOpenTag = patchAttrInTag(newOpenTag, 'width', String(newW));
  newOpenTag = patchAttrInTag(newOpenTag, 'height', String(newH));
  if (newOpenTag === oldOpenTag) return;
  codeEl.value = codeEl.value.slice(0, loc.openStart) + newOpenTag + codeEl.value.slice(loc.openEnd);
  syncBackgroundRectTo(newMinX, newMinY, newW, newH);
  isFitMode = false;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot();
  showToast(t('toast.canvasSet', { w: newW, h: newH }));
  setTimeout(() => { if (canvasRootMode) rebuildCanvasAttrPanel(); }, 300);
}
function autoFitViewBox() {
  const svgRoot = canvasEl.firstElementChild;
  if (!svgRoot) { showToast(t('toast.renderFailed', { msg: '' })); return; }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let hasAny = false;
  const skipTags = new Set([
    'defs', 'clippath', 'mask', 'filter', 'lineargradient', 'radialgradient',
    'pattern', 'symbol', 'marker', 'title', 'desc', 'metadata',
    'animate', 'animatetransform', 'animatemotion', 'animatecolor', 'set'
  ]);
  const walk = (el) => {
    const tag = (el.localName || '').toLowerCase();
    if (skipTags.has(tag)) return;
    try {
      if (typeof el.getBBox === 'function') {
        const b = el.getBBox();
        if (b && (b.width > 0 || b.height > 0) &&
            isFinite(b.x) && isFinite(b.y) && isFinite(b.width) && isFinite(b.height)) {
          if (b.x < minX) minX = b.x;
          if (b.y < minY) minY = b.y;
          if (b.x + b.width > maxX) maxX = b.x + b.width;
          if (b.y + b.height > maxY) maxY = b.y + b.height;
          hasAny = true;
        }
      }
    } catch (_) {}
    Array.from(el.children || []).forEach(walk);
  };
  Array.from(svgRoot.children).forEach(walk);
  if (!hasAny || !isFinite(minX) || !isFinite(maxX)) {
    showToast(t('toast.noContentToFit'));
    return;
  }
  const w = maxX - minX;
  const h = maxY - minY;
  if (w <= 0 || h <= 0) { showToast(t('toast.contentSizeError')); return; }
  const pad = Math.max(w, h) * 0.05;
  const vx = Math.round((minX - pad) * 100) / 100;
  const vy = Math.round((minY - pad) * 100) / 100;
  const vw = Math.round((w + pad * 2) * 100) / 100;
  const vh = Math.round((h + pad * 2) * 100) / 100;
  commitCanvasAttr('viewBox', `${vx} ${vy} ${vw} ${vh}`);
  showToast(t('toast.viewBoxFitted', { v: `${vx} ${vy} ${vw} ${vh}` }));
  setTimeout(() => { if (canvasRootMode) rebuildCanvasAttrPanel(); }, 300);
}
function scheduleCanvasAttrCommit(name, value) {
  clearTimeout(canvasAttrTimer);
  canvasAttrTimer = setTimeout(() => commitCanvasAttr(name, value), 300);
}
function scheduleCanvasViewBoxCommit(vals) {
  clearTimeout(canvasViewBoxTimer);
  canvasViewBoxTimer = setTimeout(() => {
    commitCanvasAttr('viewBox', vals.join(' '));
  }, 120);
}
let canvasAttrTimer = 0;
let canvasViewBoxTimer = 0;
function commitCanvasAttr(name, value) {
  const loc = findRootSvgTag(codeEl.value);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }
  const openTag = codeEl.value.slice(loc.openStart, loc.openEnd);
  const patched = patchAttrInTag(openTag, name, value);
  if (patched === openTag) return;
  codeEl.value = codeEl.value.slice(0, loc.openStart) + patched + codeEl.value.slice(loc.openEnd);
  if (name === 'viewBox' || name === 'width' || name === 'height') {
    isFitMode = false;
  }
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
}
function computePresetSize(preset, curW, curH) {
  if (preset.mode === 'fixed') {
    return { w: preset.width, h: preset.height };
  }
  if (preset.mode === 'square') {
    return { w: preset.size, h: preset.size };
  }
  if (preset.mode === 'ratio') {
    const base = Math.max(curW, curH);
    if (preset.ratio >= 1) {
      return { w: base, h: base / preset.ratio };
    }
    return { w: base * preset.ratio, h: base };
  }
  return null;
}
function getCurrentBackgroundRect(svg) {
  if (!svg) return null;
  for (const child of svg.children) {
    if (child.localName === 'rect' && child.getAttribute('data-editor-bg') === '1') {
      return child;
    }
  }
  return null;
}
function getCanvasViewBoxSize(svg) {
  const vbAttr = svg.getAttribute('viewBox') || '';
  const p = vbAttr.trim().split(/[\s,]+/).map(Number);
  if (p.length === 4 && p[2] > 0 && p[3] > 0) {
    return { x: p[0], y: p[1], w: p[2], h: p[3] };
  }
  const w = parseLength(svg.getAttribute('width')) || 800;
  const h = parseLength(svg.getAttribute('height')) || 600;
  return { x: 0, y: 0, w, h };
}
function syncBackgroundRectTo(x, y, w, h) {
  const rectRegex = /<rect\b[^>]*\bdata-editor-bg\s*=\s*["']1["'][^>]*>/i;
  const m = codeEl.value.match(rectRegex);
  if (!m) return;
  const fmt = n => String(Math.round(n * 100) / 100);
  let patched = m[0];
  patched = patchAttrInTag(patched, 'x', fmt(x));
  patched = patchAttrInTag(patched, 'y', fmt(y));
  patched = patchAttrInTag(patched, 'width', fmt(w));
  patched = patchAttrInTag(patched, 'height', fmt(h));
  if (patched !== m[0]) {
    codeEl.value = codeEl.value.replace(rectRegex, patched);
  }
}
function commitCanvasBackground(color) {
  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }

  const vb = getCanvasViewBoxSize(svgRoot);
  let bgRect = getCurrentBackgroundRect(svgRoot);

  if (!color) {
    if (bgRect) bgRect.remove();
    else return;
  } else if (bgRect) {
    bgRect.setAttribute('fill', color);
  } else {
    bgRect = document.createElementNS(SVG_NS, 'rect');
    bgRect.setAttribute('data-editor-bg', '1');
    bgRect.setAttribute('x', String(vb.x));
    bgRect.setAttribute('y', String(vb.y));
    bgRect.setAttribute('width', String(vb.w));
    bgRect.setAttribute('height', String(vb.h));
    bgRect.setAttribute('fill', color);
    svgRoot.insertBefore(bgRect, svgRoot.firstChild);
  }

  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (canvasRootMode && attrPanelOpen) rebuildCanvasAttrPanel();
  }, 120);

  showToast(color ? t('toast.bgSet') : t('toast.bgCleared'));
}

function makeCanvasBackgroundGroup(isReadOnly) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title';
  tEl.textContent = t('group.background');
  const items = document.createElement('div');
  items.className = 'attr-group__items';

  const bgRect = getCurrentBackgroundRect(currentSvg);
  const currentFill = bgRect ? (bgRect.getAttribute('fill') || '') : '';

  const colorRow = document.createElement('div');
  colorRow.className = 'attr-row attr-row--full';
  const colorLabel = document.createElement('label');
  colorLabel.className = 'attr-row__label';
  colorLabel.textContent = t('field.color');
  const _cid = nextRowUid();
  colorLabel.htmlFor = _cid;
  colorRow.appendChild(colorLabel);

  const colorCtrl = document.createElement('div');
  colorCtrl.className = 'attr-row__control';
  const colorWrap = document.createElement('div');
  colorWrap.className = 'attr-color';

  const picker = document.createElement('input');
  picker.type = 'color';
  picker.className = 'attr-color__picker';
  picker.value = /^#[0-9a-f]{6}$/i.test(currentFill) ? currentFill
               : /^#[0-9a-f]{3}$/i.test(currentFill) ? '#' + currentFill[1]+currentFill[1]+currentFill[2]+currentFill[2]+currentFill[3]+currentFill[3]
               : '#ffffff';

  const text = document.createElement('input');
  text.type = 'text';
  text.className = 'attr-row__input attr-color__text';
  text.id = _cid;
  text.value = currentFill;
  text.placeholder = '#ffffff';

  picker.addEventListener('input', () => {
    text.value = picker.value;
    commitCanvasBackground(picker.value);
  });
  text.addEventListener('change', () => {
    const v = text.value.trim();
    commitCanvasBackground(v);
  });

  colorWrap.appendChild(picker);
  colorWrap.appendChild(text);
  colorCtrl.appendChild(colorWrap);
  colorRow.appendChild(colorCtrl);
  items.appendChild(colorRow);

  if (!isReadOnly && bgRect) {
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'attr-action-btn attr-action-btn--danger';
    clearBtn.style.gridColumn = '1 / -1';
    clearBtn.textContent = t('btn.clearBackground');
    clearBtn.addEventListener('click', () => commitCanvasBackground(''));
    items.appendChild(clearBtn);
  }

  if (isReadOnly) { picker.disabled = true; text.disabled = true; }

  g.appendChild(tEl);
  g.appendChild(items);
  return g;
}

function findTagOffsetByPath(code, path) {
  if (!path || path.length === 0) return null;
  const len = code.length;
  let i = 0;
  let svgEnd = -1;
  while (i < len) {
    if (code[i] !== '<') { i++; continue; }
    if (code.startsWith('<!--', i)) { const e = code.indexOf('-->', i + 4); if (e < 0) return null; i = e + 3; continue; }
    if (code.startsWith('<![CDATA[', i)) { const e = code.indexOf(']]>', i + 9); if (e < 0) return null; i = e + 3; continue; }
    if (code.startsWith('<?', i)) { const e = code.indexOf('?>', i + 2); if (e < 0) return null; i = e + 2; continue; }
    if (code[i + 1] === '!') { const e = code.indexOf('>', i + 2); if (e < 0) return null; i = e + 1; continue; }
    const e = findTagEnd(code, i + 1);
    if (e < 0) return null;
    const t = code.slice(i, e + 1);
    if (/^<svg[\s>\/]/i.test(t)) { svgEnd = e; i = e + 1; break; }
    i = e + 1;
  }
  if (svgEnd < 0) return null;
  const stack = [{ count: 0 }];
  let pos = svgEnd + 1;
  while (pos < len) {
    if (code[pos] !== '<') { pos++; continue; }
    if (code.startsWith('<!--', pos)) { const e = code.indexOf('-->', pos + 4); if (e < 0) return null; pos = e + 3; continue; }
    if (code.startsWith('<![CDATA[', pos)) { const e = code.indexOf(']]>', pos + 9); if (e < 0) return null; pos = e + 3; continue; }
    if (code.startsWith('<?', pos)) { const e = code.indexOf('?>', pos + 2); if (e < 0) return null; pos = e + 2; continue; }
    if (code[pos + 1] === '!') { const e = code.indexOf('>', pos + 2); if (e < 0) return null; pos = e + 1; continue; }
    if (code[pos + 1] === '/') {
      const e = findTagEnd(code, pos + 1);
      if (e < 0) return null;
      stack.pop();
      if (stack.length === 0) return null;
      pos = e + 1;
      continue;
    }
    const e = findTagEnd(code, pos + 1);
    if (e < 0) return null;
    const tag = code.slice(pos, e + 1);
    const isSelf = /\/>\s*$/.test(tag);
    const myDepth = stack.length;
    const parent = stack[myDepth - 1];
    const idx = parent.count;
    parent.count++;
    if (myDepth <= path.length && path[myDepth - 1] === idx) {
      if (myDepth === path.length) {
        return { start: pos, end: e + 1, isSelfClosing: isSelf, tag };
      }
      if (isSelf) return null;
      stack.push({ count: 0 });
      pos = e + 1;
      continue;
    } else {
      if (isSelf) { pos = e + 1; continue; }
      const skipEnd = skipElementContent(code, pos, tag);
      if (skipEnd < 0) return null;
      pos = skipEnd;
      continue;
    }
  }
  return null;
}
function skipElementContent(code, startPos, openTag) {
  const m = openTag.match(/^<([^\s>\/]+)/);
  if (!m) return -1;
  const name = m[1].toLowerCase();
  let depth = 1;
  let i = startPos + openTag.length;
  const len = code.length;
  while (i < len && depth > 0) {
    if (code[i] !== '<') { i++; continue; }
    if (code.startsWith('<!--', i)) { const e = code.indexOf('-->', i + 4); if (e < 0) return -1; i = e + 3; continue; }
    if (code.startsWith('<![CDATA[', i)) { const e = code.indexOf(']]>', i + 9); if (e < 0) return -1; i = e + 3; continue; }
    if (code.startsWith('<?', i)) { const e = code.indexOf('?>', i + 2); if (e < 0) return -1; i = e + 2; continue; }
    if (code[i + 1] === '!') { const e = code.indexOf('>', i + 2); if (e < 0) return -1; i = e + 1; continue; }
    const e = findTagEnd(code, i + 1);
    if (e < 0) return -1;
    const t = code.slice(i, e + 1);
    if (t.startsWith('</')) {
      const cm = t.match(/^<\/\s*([^\s>]+)/);
      if (cm && cm[1].toLowerCase() === name) depth--;
      i = e + 1;
    } else if (/\/>\s*$/.test(t)) {
      i = e + 1;
    } else {
      const om = t.match(/^<([^\s>\/]+)/);
      if (om && om[1].toLowerCase() === name) depth++;
      i = e + 1;
    }
  }
  return depth === 0 ? i : -1;
}
function findRootSvgTag(code) {
  const len = code.length;
  let i = 0;
  while (i < len) {
    if (code[i] !== '<') { i++; continue; }
    if (code.startsWith('<!--', i)) { const e = code.indexOf('-->', i + 4); if (e < 0) return null; i = e + 3; continue; }
    if (code.startsWith('<![CDATA[', i)) { const e = code.indexOf(']]>', i + 9); if (e < 0) return null; i = e + 3; continue; }
    if (code.startsWith('<?', i)) { const e = code.indexOf('?>', i + 2); if (e < 0) return null; i = e + 2; continue; }
    if (code[i + 1] === '!') { const e = code.indexOf('>', i + 2); if (e < 0) return null; i = e + 1; continue; }
    const e = findTagEnd(code, i + 1);
    if (e < 0) return null;
    const t = code.slice(i, e + 1);
    if (/^<svg[\s>\/]/i.test(t)) {
      const isSelf = /\/>\s*$/.test(t);
      let end = e + 1;
      if (!isSelf) {
        const closeEnd = skipElementContent(code, i, t);
        if (closeEnd > 0) end = closeEnd;
      }
      return { start: i, end, openStart: i, openEnd: e + 1, isSelfClosing: isSelf, tag: t };
    }
    i = e + 1;
  }
  return null;
}
function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function escapeAttr(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function patchAttrInTag(tag, name, value) {
  if (value == null || value === '') return removeAttrInTag(tag, name);
  const lower = name.toLowerCase();
  const re = new RegExp('(\\s)' + escapeReg(lower) + '\\s*=\\s*("[^"]*"|\'[^\']*\')', 'i');
  if (re.test(tag)) return tag.replace(re, `$1${name}="${escapeAttr(value)}"`);
  const closeMatch = tag.match(/(\s*\/?>)$/);
  if (!closeMatch) return tag;
  const insertAt = tag.length - closeMatch[1].length;
  return tag.slice(0, insertAt) + ` ${name}="${escapeAttr(value)}"` + tag.slice(insertAt);
}
function removeAttrInTag(tag, name) {
  const lower = name.toLowerCase();
  const re = new RegExp('\\s' + escapeReg(lower) + '\\s*=\\s*("[^"]*"|\'[^\']*\')', 'i');
  return tag.replace(re, '');
}
function setCSSProp(styleStr, name, value) {
  const parts = styleStr.split(';').map(s => s.trim()).filter(Boolean);
  const map = {};
  const order = [];
  parts.forEach(p => {
    const idx = p.indexOf(':');
    if (idx < 0) return;
    const k = p.slice(0, idx).trim().toLowerCase();
    const v = p.slice(idx + 1).trim();
    if (k) {
      if (!(k in map)) order.push(k);
      map[k] = v;
    }
  });
  if (value) {
    if (!(name in map)) order.push(name);
    map[name] = String(value);
  } else {
    delete map[name];
    const i = order.indexOf(name);
    if (i >= 0) order.splice(i, 1);
  }
  return order.map(k => `${k}: ${map[k]}`).join('; ');
}
function patchStyleInTag(tag, name, value) {
  const cssName = name.toLowerCase();
  const styleRe = /\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i;
  const m = tag.match(styleRe);

  if (m) {
    const quote = m[0].indexOf('"') >= 0 ? '"' : "'";
    const originalStyle = m[2] != null ? m[2] : m[3];
    const newStyle = setCSSProp(originalStyle, cssName, value);
    if (newStyle.trim() === '') return tag.replace(styleRe, '');
    return tag.replace(styleRe, ` style=${quote}${newStyle}${quote}`);
  }
  if (!value) return tag;
  const closeMatch = tag.match(/(\s*\/?>)$/);
  if (!closeMatch) return tag;
  const insertAt = tag.length - closeMatch[1].length;
  return tag.slice(0, insertAt) + ` style="${cssName}: ${escapeAttr(value)}"` + tag.slice(insertAt);
}

function getElementPath(el) {
  const svgRoot = canvasEl.firstElementChild;
  if (!svgRoot || el === svgRoot || !svgRoot.contains(el)) return null;
  const path = [];
  let cur = el;
  while (cur && cur !== svgRoot) {
    const parent = cur.parentElement;
    if (!parent) return null;
    let idx = -1;
    for (let i = 0; i < parent.children.length; i++) {
      if (parent.children[i] === cur) { idx = i; break; }
    }
    if (idx < 0) return null;
    path.unshift(idx);
    cur = parent;
  }
  return cur === svgRoot ? path : null;
}

function resolvePath(root, path) {
  if (!root || !Array.isArray(path)) return null;
  let cur = root;
  for (const idx of path) {
    if (!cur || !cur.children || idx >= cur.children.length) return null;
    cur = cur.children[idx];
  }
  return cur;
}

const ANIM_TAGS = new Set(['animate', 'animatetransform', 'animatemotion', 'animatecolor', 'set']);
let animAddMenuEl = null;
let overlayRafId = 0;
function applySelectionOutline(el) {
  if (!selectionOverlayEl) return;
  selectionOverlayEl.innerHTML = '';
  if (!el) return;

  let targetEl = el;
  if (ANIM_TAGS.has(el.localName.toLowerCase())) {
    targetEl = el.parentElement;
    if (!targetEl || targetEl === canvasEl.firstElementChild) return;
  } else if (el === canvasEl.firstElementChild) {
    return;
  }
  let bbox;
  try { bbox = targetEl.getBoundingClientRect(); } catch (_) { return; }
  if (!bbox || bbox.width === 0 || bbox.height === 0) return;
  const stageRect = stageEl.getBoundingClientRect();
  const pad = 3;
  const box = document.createElement('div');
  box.className = 'selection-box';
  box.style.left   = (bbox.left - stageRect.left - pad) + 'px';
  box.style.top    = (bbox.top  - stageRect.top  - pad) + 'px';
  box.style.width  = (bbox.width  + pad * 2) + 'px';
  box.style.height = (bbox.height + pad * 2) + 'px';
  selectionOverlayEl.appendChild(box);
}
function refreshSelectionOverlay() {
  if (!selectionOverlayEl) return;
  if (!selectedPath || !currentSvg) { selectionOverlayEl.innerHTML = ''; return; }
  const svgVisible = canvasEl.firstElementChild;
  const el = svgVisible ? resolvePath(svgVisible, selectedPath) : null;
  if (el) applySelectionOutline(el);
  else selectionOverlayEl.innerHTML = '';
}
function scheduleRefreshSelectionOverlay() {
  if (!selectionOverlayEl) return;
  if (overlayRafId) return;
  overlayRafId = requestAnimationFrame(() => {
    overlayRafId = 0;
    refreshSelectionOverlay();
  });
}
let _selectedElementTag = null;
let _selectedElementId  = null;
function selectElement(el) {
  if (!el || el === canvasEl.firstElementChild) return;
  const path = getElementPath(el);
  if (!path) return;
  selectedPath = path;
  _selectedElementTag = el.localName;
  _selectedElementId  = el.getAttribute('id') || null;
  canvasRootMode = false;
  canvasBackPath = null;
  if (treeMode) {
    treeMode = false;
    treeSelectedPaths = [];
    treeBackPath = null;
    if (attrPanelTreeBtn) attrPanelTreeBtn.classList.remove('is-active');
    updateTreeBtnLabel();
  }
  openAttrPanel();
  applySelectionOutline(el);
}
function clearSelection() {
  selectedPath = null;
  _selectedElementTag = null;
  _selectedElementId  = null;
  canvasRootMode = false;
  canvasBackPath = null;
  treeMode = false;
  treeSelectedPaths = [];
  treeBackPath = null;
  if (attrPanelTreeBtn) attrPanelTreeBtn.classList.remove('is-active');
  updateTreeBtnLabel();
  if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  closeAttrPanel();
}

function buildValuePulseAnim(attrName, currentVal, delta) {
  const v = parseFloat(currentVal);
  const base = isFinite(v) ? v : 0;
  const to = base + delta;
  return `<animate attributeName="${attrName}" values="${base};${to};${base}" dur="2s" repeatCount="indefinite"/>`;
}
function buildScalePulseAnim(attrName, currentVal, factor) {
  const v = parseFloat(currentVal);
  const base = isFinite(v) ? v : 1;
  const to = base * factor;
  return `<animate attributeName="${attrName}" values="${base};${to};${base}" dur="2s" repeatCount="indefinite"/>`;
}
function buildColorLoopAnim(attrName) {
  return `<animate attributeName="${attrName}" values="#ff0000;#00ff00;#0000ff;#ff0000" dur="3s" repeatCount="indefinite"/>`;
}
function buildOpacityPulseAnim(attrName) {
  return `<animate attributeName="${attrName}" values="1;0.3;1" dur="2s" repeatCount="indefinite"/>`;
}
const FIELD_ANIM_KIND_BUILDERS = {
  valuePulse:   (el, name, spec) => buildValuePulseAnim(name, el.getAttribute(name) || 0, spec.delta || 20),
  scalePulse:   (el, name, spec) => buildScalePulseAnim(name, el.getAttribute(name) || 100, spec.factor || 1.3),
  colorLoop:    (el, name) => buildColorLoopAnim(name),
  opacityPulse: (el, name) => buildOpacityPulseAnim(name),
  dashoffset:   (el, name) => `<animate attributeName="stroke-dashoffset" from="100" to="0" dur="2s" repeatCount="indefinite"/>`,
  template:     (el, name, spec) => {
    const cur = el.getAttribute(name) || '';
    const vars = { name, value: cur, ...(spec.params || {}) };
    return String(spec.template).replace(/\{\{(\w+)\}\}/g,
      (_, k) => vars[k] != null ? vars[k] : '');
  }
};

function getFieldAnimBuilder(fieldName) {
  const fa = (CONFIG && CONFIG.fieldAnims) || {};
  const spec = fa[fieldName];
  if (!spec) return null;
  const kindBuilder = FIELD_ANIM_KIND_BUILDERS[spec.kind];
  if (!kindBuilder) return null;
  return (el) => kindBuilder(el, fieldName, spec);
}
const FIELD_ANIM_MAP = new Proxy({}, {
  get(_, name) {
    return getFieldAnimBuilder(name) || undefined;
  },
  has(_, name) {
    return !!(CONFIG && CONFIG.fieldAnims && CONFIG.fieldAnims[name]);
  }
});
function buildAnimTag(kind, attrs) {
  const esc = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const attrStr = Object.entries(attrs || {})
    .filter(([k, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
  return attrStr ? `<${kind} ${attrStr}/>` : `<${kind}/>`;
}

function buildAnimFromSpec(templateId, el) {
  const templates = CONFIG && CONFIG.animTemplates;
  if (!templates || !templates.builders) return null;
  const spec = templates.builders[templateId];
  if (!spec) return null;
  const attrs = { ...(spec.attrs || {}) };
  if (spec.dynamic === 'rotateCenter') {
    const c = getElementCenter(el);
    attrs.attributeName = attrs.attributeName || 'transform';
    attrs.from = `0 ${c.x} ${c.y}`;
    attrs.to   = `360 ${c.x} ${c.y}`;
  }
  return buildAnimTag(spec.kind, attrs);
}

function getAnimTemplateIds() {
  return (CONFIG && CONFIG.animTemplates && CONFIG.animTemplates.order) || [];
}
function isCustomAnimTemplate(id) {
  const templates = CONFIG && CONFIG.animTemplates;
  if (!templates || !templates.builders) return false;
  const spec = templates.builders[id];
  return !!(spec && spec.isCustom);
}
function getElementCenter(el) {
  if (!el) return { x: 50, y: 50 };
  const tag = el.localName;
  const num = (a, d) => { const v = parseFloat(el.getAttribute(a)); return isFinite(v) ? v : d; };
  if (tag === 'circle' || tag === 'ellipse') return { x: num('cx', 50), y: num('cy', 50) };
  if (tag === 'rect' || tag === 'image' || tag === 'use') {
    const x = num('x', 0), y = num('y', 0);
    const w = num('width', 100), h = num('height', 100);
    return { x: x + w / 2, y: y + h / 2 };
  }
  if (tag === 'line') {
    return { x: (num('x1', 0) + num('x2', 0)) / 2, y: (num('y1', 0) + num('y2', 0)) / 2 };
  }
  if (currentSvg) {
    const vb = currentSvg.getAttribute('viewBox');
    if (vb) {
      const q = vb.trim().split(/[\s,]+/).map(Number);
      if (q.length === 4 && q[2] > 0 && q[3] > 0) {
        return { x: q[0] + q[2] / 2, y: q[1] + q[3] / 2 };
      }
    }
  }
  return { x: 50, y: 50 };
}
function hasFieldAnim(el, fieldName) {
  if (!el || !fieldName) return false;
  const anims = el.querySelectorAll('animate, animateTransform, animateColor, set');
  for (const a of anims) {
    if (a.getAttribute('attributeName') === fieldName) return true;
  }
  return false;
}
function hasTransformAnim(el, type) {
  if (!el) return false;
  const anims = el.querySelectorAll('animateTransform');
  for (const a of anims) {
    if (a.getAttribute('attributeName') === 'transform' && a.getAttribute('type') === type) return true;
  }
  return false;
}
function hasAnyAnim(el) {
  if (!el) return false;
  return el.querySelector('animate, animateTransform, animateMotion, animateColor, set') !== null;
}
function removeFieldAnims(el, fieldName) {
  if (!selectedPath || !el) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }
  if (loc.isSelfClosing || skipElementContent(codeEl.value, loc.start, loc.tag) < 0) {
    showToast(t('anim.noAnim')); return;
  }
  const svgRoot = parseSVG(codeEl.value);
  const target = resolvePath(svgRoot, selectedPath);
  if (!target) return;
  const toRemove = [];
  Array.from(target.children).forEach(child => {
    if (!ANIM_TAGS.has(child.localName.toLowerCase())) return;
    if (child.getAttribute('attributeName') === fieldName) toRemove.push(child);
  });
  if (toRemove.length === 0) return;
  toRemove.forEach(c => c.remove());
  codeEl.value = formatXML(serializeSVG(svgRoot));
  currentSvg = svgRoot;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  rebuildAttrPanel();
  showToast(t('anim.deleteFieldAnim', { field: fieldName }));
}
function removeTransformAnims(el, type) {
  if (!selectedPath || !el) return;
  const svgRoot = parseSVG(codeEl.value);
  const target = resolvePath(svgRoot, selectedPath);
  if (!target) return;
  const toRemove = [];
  Array.from(target.children).forEach(child => {
    if (child.localName.toLowerCase() !== 'animatetransform') return;
    if (child.getAttribute('attributeName') === 'transform' &&
        child.getAttribute('type') === type) {
      toRemove.push(child);
    }
  });
  if (toRemove.length === 0) return;
  toRemove.forEach(c => c.remove());
  codeEl.value = formatXML(serializeSVG(svgRoot));
  currentSvg = svgRoot;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  rebuildAttrPanel();
  showToast(t('anim.deleteTransformAnim', { type }));
}
function removeAllAnimsOfElement(el) {
  if (!selectedPath || !el) return;
  if (!confirm(t('anim.deleteAllConfirm'))) return;
  const svgRoot = parseSVG(codeEl.value);
  const target = resolvePath(svgRoot, selectedPath);
  if (!target) return;
  const toRemove = [];
  Array.from(target.children).forEach(child => {
    if (ANIM_TAGS.has(child.localName.toLowerCase())) toRemove.push(child);
  });
  if (toRemove.length === 0) return;
  toRemove.forEach(c => c.remove());
  codeEl.value = formatXML(serializeSVG(svgRoot));
  currentSvg = svgRoot;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  rebuildAttrPanel();
  showToast(t('anim.deleteAllAnims'));
}
function parseTransform(str) {
  const result = { tx: 0, ty: 0, rot: 0, rotCx: null, rotCy: null, scale: 1, skewX: 0, skewY: 0, matrix: null, extra: '' };
  if (!str) return result;
  let remain = String(str);

  const matrixMatch = remain.match(/matrix\s*\(\s*([^)]+)\s*\)/i);
  if (matrixMatch) {
    result.matrix = matrixMatch[1].trim();
    remain = remain.replace(matrixMatch[0], '');
  }

  remain = remain.replace(/translate\s*\(\s*([-\d.]+)(?:\s*[, ]\s*([-\d.]+))?\s*\)/gi,
    (_, x, y) => { result.tx += parseFloat(x) || 0; result.ty += parseFloat(y) || 0; return ''; });

  remain = remain.replace(/rotate\s*\(\s*([-\d.]+)(?:\s*[, ]\s*([-\d.]+)\s*[, ]\s*([-\d.]+))?\s*\)/gi,
    (_, a, cx, cy) => {
      result.rot += parseFloat(a) || 0;
      if (cx != null && cy != null) {
        result.rotCx = parseFloat(cx);
        result.rotCy = parseFloat(cy);
      }
      return '';
    });

  remain = remain.replace(/scale\s*\(\s*([-\d.]+)(?:\s*[, ]\s*([-\d.]+))?\s*\)/gi,
    (match, sx, sy) => {
      const vx = parseFloat(sx);
      const vy = (sy != null) ? parseFloat(sy) : vx;
      if (isFinite(vx) && isFinite(vy) && Math.abs(vx - vy) < 1e-6) {
        result.scale *= vx;
        return '';
      }
      return match;
    });

  remain = remain.replace(/skewX\s*\(\s*([-\d.]+)\s*\)/gi,
    (_, a) => { result.skewX += parseFloat(a) || 0; return ''; });
  remain = remain.replace(/skewY\s*\(\s*([-\d.]+)\s*\)/gi,
    (_, a) => { result.skewY += parseFloat(a) || 0; return ''; });

  result.extra = remain.replace(/\s+/g, ' ').trim();
  return result;
}
function buildTransform(v, defaultCx, defaultCy) {
  const parts = [];
  if (v.tx !== 0 || v.ty !== 0) parts.push(`translate(${v.tx}, ${v.ty})`);
  if (v.rot !== 0) {
    const cx = (v.rotCx != null && isFinite(v.rotCx)) ? v.rotCx : defaultCx;
    const cy = (v.rotCy != null && isFinite(v.rotCy)) ? v.rotCy : defaultCy;
    parts.push(`rotate(${v.rot}, ${cx}, ${cy})`);
  }
  if (v.scale !== 1) parts.push(`scale(${v.scale})`);
  if (v.skewX !== 0) parts.push(`skewX(${v.skewX})`);
  if (v.skewY !== 0) parts.push(`skewY(${v.skewY})`);
  if (v.extra) parts.push(v.extra);
  return parts.join(' ');
}
function insertAnimChild(parentPath, animMarkup) {
  const loc = findTagOffsetByPath(codeEl.value, parentPath);
  if (!loc) return false;
  const code = codeEl.value;
  const animTag = animMarkup.trim();
  if (loc.isSelfClosing) {
    const m = loc.tag.match(/^<([^\s>\/]+)/);
    const tagName = m ? m[1] : 'g';
    const openTag = loc.tag.replace(/\/>\s*$/, '>');
    const lineStart = code.lastIndexOf('\n', loc.start) + 1;
    const parentIndent = (code.slice(lineStart, loc.start).match(/^[ \t]*/) || [''])[0];
    const childIndent = parentIndent + '  ';
    const indentAnim = animTag.split('\n').map(l => childIndent + l).join('\n');
    const newBlock = `${openTag}\n${indentAnim}\n${parentIndent}</${tagName}>`;
    codeEl.value = code.slice(0, loc.start) + newBlock + code.slice(loc.end);
    return true;
  }
  const closeEnd = skipElementContent(code, loc.start, loc.tag);
  if (closeEnd < 0) return false;
  const closeStart = code.lastIndexOf('</', closeEnd - 1);
  if (closeStart < 0) return false;

  const lineStartBefore = code.lastIndexOf('\n', closeStart - 1) + 1;
  const beforeClose = code.slice(lineStartBefore, closeStart);
  const hasIndentBefore = /^[ \t]*$/.test(beforeClose);
  let parentIndent;
  if (hasIndentBefore) {
    parentIndent = beforeClose;
  } else {
    const openLineStart = code.lastIndexOf('\n', loc.start) + 1;
    parentIndent = (code.slice(openLineStart, loc.start).match(/^[ \t]*/) || [''])[0];
  }
  const childIndent = parentIndent + '  ';
  const indentAnim = animTag.split('\n').map(l => childIndent + l).join('\n');
  if (hasIndentBefore) {
    codeEl.value = code.slice(0, lineStartBefore) + indentAnim + '\n' + code.slice(lineStartBefore);
  } else {
    codeEl.value = code.slice(0, closeStart) + '\n' + indentAnim + '\n' + parentIndent + code.slice(closeStart);
  }
  return true;
}
function addAnimTemplate(templateId) {
  if (!selectedPath || !currentSvg) return;
  const el = resolvePath(currentSvg, selectedPath);
  if (!el) return;
  const animMarkup = buildAnimFromSpec(templateId, el);
  if (!animMarkup) { showToast(t('anim.insertFailed')); return; }
  const parentPath = [...selectedPath];
  if (!insertAnimChild(parentPath, animMarkup)) {
    showToast(t('anim.insertFailed'));
    return;
  }
  invalidateLineOffsets();
  renderEditor();
  saveDraftDebounced();
  recordSnapshot(true);
  let newSvg;
  try { newSvg = parseSVG(codeEl.value); }
  catch (err) {
    showToast(t('anim.parseAfterInsert', { msg: err.message || '' }));
    return;
  }
  const newParent = resolvePath(newSvg, parentPath);
  if (!newParent || newParent.children.length === 0) {
    showToast(t('anim.notFoundAfterInsert'));
    return;
  }
  const newIdx = newParent.children.length - 1;
  currentSvg = newSvg;
  selectedPath = [...parentPath, newIdx];
  const newAnimEl = resolvePath(newSvg, selectedPath);
  _selectedElementTag = newAnimEl ? newAnimEl.localName : null;
  _selectedElementId  = newAnimEl ? (newAnimEl.getAttribute('id') || null) : null;
  renderPreview();
  rebuildAttrPanel();
  showToast(isCustomAnimTemplate(templateId) ? t('anim.customHint') : t('anim.added', { label: t('anim.' + templateId) }));
  closeAnimAddMenu();
}

function addFieldAnim(el, fieldName, animBuilder) {
  if (!selectedPath || !currentSvg) return;
  if (!el) return;
  const markup = animBuilder(el);
  if (!markup) { showToast(t('anim.insertFailed')); return; }
  const parentPath = [...selectedPath];
  if (!insertAnimChild(parentPath, markup)) {
    showToast(t('anim.insertFailed'));
    return;
  }
  invalidateLineOffsets();
  renderEditor();
  saveDraftDebounced();
  recordSnapshot(true);
  let newSvg;
  try { newSvg = parseSVG(codeEl.value); }
  catch (err) {
    showToast(t('anim.parseAfterInsert', { msg: err.message || '' }));
    return;
  }
  const newParent = resolvePath(newSvg, parentPath);
  if (!newParent || newParent.children.length === 0) {
    showToast(t('anim.notFoundAfterInsert'));
    return;
  }
  const newIdx = newParent.children.length - 1;
  currentSvg = newSvg;
  selectedPath = [...parentPath, newIdx];
  const newAnimEl = resolvePath(newSvg, selectedPath);
  _selectedElementTag = newAnimEl ? newAnimEl.localName : null;
  _selectedElementId  = newAnimEl ? (newAnimEl.getAttribute('id') || null) : null;
  renderPreview();
  rebuildAttrPanel();
  showToast(t('anim.addedToField', { field: fieldName }));
}
function showAnimAddMenu(anchorEl) {
  closeAnimAddMenu();
  const menu = document.createElement('div');
  menu.className = 'attr-anim-menu';
  getAnimTemplateIds().forEach(id => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t('anim.' + id);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      addAnimTemplate(id);
    });
    menu.appendChild(btn);
  });
  document.body.appendChild(menu);

  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const gap = 4;
  let left = rect.left;
  if (left + menuRect.width > vw - 8) left = vw - menuRect.width - 8;
  if (left < 8) left = 8;
  let top = rect.bottom + gap;
  if (top + menuRect.height > vh - 8) {
    top = rect.top - menuRect.height - gap;
    if (top < 8) top = 8;
  }
  menu.style.position = 'fixed';
  menu.style.top = top + 'px';
  menu.style.left = left + 'px';
  menu.style.right = 'auto';
  menu.style.bottom = 'auto';
  menu.style.zIndex = '200';
  menu.style.maxHeight = Math.min(280, vh - 16) + 'px';
  animAddMenuEl = menu;
}
function closeAnimAddMenu() {
  if (animAddMenuEl && animAddMenuEl.parentNode) {
    animAddMenuEl.parentNode.removeChild(animAddMenuEl);
  }
  animAddMenuEl = null;
}

function updateAttrPanelTop() {
  if (!attrPanelOpen) return;
  if (isMobileViewport()) {
    attrPanel.style.removeProperty('--attr-panel-top');
    return;
  }
  const rect = splitterEl.getBoundingClientRect();
  attrPanel.style.setProperty('--attr-panel-top', rect.bottom + 'px');
}

function hookAnimPanel(ctx) {
  const { el, isReadOnly } = ctx;
  const nodes = [];
  const animGroup = makeGroup(t('group.animation'), getAnimSpecs().map(a => makeRow(el, a, isReadOnly, false)));
  if (selectedPath && selectedPath.length > 0) {
    const animTitle = animGroup.querySelector('.attr-group__title');
    if (animTitle) {
      animTitle.classList.add('attr-group__title--with-action');
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'attr-back-btn';
      backBtn.textContent = t('attrPanel.backToParent');
      backBtn.addEventListener('click', () => {
        const parentPath = selectedPath.slice(0, -1);
        const svgVisible = canvasEl.firstElementChild;
        const parentEl = svgVisible ? resolvePath(svgVisible, parentPath) : null;
        if (parentEl) {
          selectedPath = parentPath;
          _selectedElementTag = parentEl.localName;
          _selectedElementId  = parentEl.getAttribute('id') || null;
          applySelectionOutline(parentEl);
          rebuildAttrPanel();
        }
      });
      animTitle.appendChild(backBtn);
    }
  }
  nodes.push(animGroup);
  if (!isReadOnly) nodes.push(makeStructureGroup(el, isReadOnly));
  return nodes;
}

function hookImagePreview(ctx) {
  const { el, isReadOnly } = ctx;
  const nodes = [];
  const href = el.getAttribute('href') || el.getAttribute('xlink:href');
  const clipAttr = el.getAttribute('clip-path') || '';

  if (href) {
    const wrap = document.createElement('div');
    wrap.className = 'attr-image-preview';
    const img = document.createElement('img');
    img.src = href; img.alt = '';
    wrap.appendChild(img);

    if (!isReadOnly && clipAttr && /^url\(#clip-/.test(clipAttr)) {
      const reconfigBtn = document.createElement('button');
      reconfigBtn.type = 'button';
      reconfigBtn.className = 'attr-image-reconfig';
      reconfigBtn.title = t('attrPanel.reconfigImage');
      reconfigBtn.setAttribute('aria-label', t('attrPanel.reconfigImage'));
      reconfigBtn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"' +
        ' fill="none" stroke="currentColor" stroke-width="2"' +
        ' stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 20h9"/>' +
        '<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>' +
        '</svg>';
      reconfigBtn.addEventListener('click', () => {
        const href2 = el.getAttribute('href') || el.getAttribute('xlink:href');
        if (!href2) { showToast(t('attrPanel.imageMissing')); return; }
        try {
          const arr = href2.split(',');
          const mime = arr[0].match(/:(.*?);/)[1];
          const bstr = atob(arr[1]);
          let n = bstr.length;
          const u8 = new Uint8Array(n);
          while (n--) u8[n] = bstr.charCodeAt(n);
          const blob = new Blob([u8], { type: mime });
          const file = new File([blob], 'reconfig.' + (mime === 'image/png' ? 'png' : 'jpg'), { type: mime });
          loadImageForConfig(file);
        } catch (err) {
          showToast(t('toast.imageInsertFailed', { msg: err.message || '' }));
        }
      });
      wrap.appendChild(reconfigBtn);
    }
    nodes.push(wrap);
  }
  if (/url\(#clip-/.test(clipAttr)) {
    nodes.push(makeImageClipShapeGroup(el, isReadOnly));
  }
  return nodes;
}

function hookGradientEdit(ctx) {
  const { el, isReadOnly } = ctx;
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'attr-fit-btn';
  editBtn.textContent = t('attrPanel.editGradient');
  editBtn.style.marginBottom = '10px';
  editBtn.disabled = isReadOnly;
  editBtn.addEventListener('click', () => {
    const id = el.getAttribute('id');
    if (!id) { showToast(t('attrPanel.gradientNoId')); return; }
    openGradientEditor({ mode: 'edit', existingId: id, existingPath: [...selectedPath] });
  });
  return [editBtn];
}

function hookFilterEdit(ctx) {
  const { el, isReadOnly } = ctx;
  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'attr-fit-btn';
  editBtn.textContent = t('attrPanel.editFilter');
  editBtn.style.marginBottom = '10px';
  editBtn.disabled = isReadOnly;
  editBtn.addEventListener('click', () => {
    const id = el.getAttribute('id');
    if (!id) { showToast(t('attrPanel.filterNoId')); return; }
    openFilterEditor({ mode: 'edit', existingId: id, existingPath: [...selectedPath] });
  });
  return [editBtn];
}

function hookTextContent(ctx) {
  const { el, isReadOnly } = ctx;
  const hasChildElement = Array.from(el.childNodes).some(n => n.nodeType === 1);

  const row = document.createElement('div');
  row.className = 'attr-row attr-row--full';
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = t('attr.textContent') || '文本内容';
  const _id = nextRowUid();
  label.htmlFor = _id;
  row.appendChild(label);

  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';

  if (hasChildElement) {
    const notice = document.createElement('div');
    notice.style.cssText = 'padding:6px 8px;font-size:11px;color:var(--text-muted);background:var(--bg-muted);border:1px solid var(--border);border-radius:6px;line-height:1.4;';
    notice.textContent = t('attr.textContentMixed') || '含子元素，请选中子元素或使用源码编辑';
    ctrl.appendChild(notice);
  } else {
    let currentText = '';
    for (const node of el.childNodes) {
      if (node.nodeType === 3) currentText += node.textContent;
    }
    const input = document.createElement('textarea');
    input.className = 'attr-row__textarea';
    input.rows = 2;
    input.id = _id;
    input.value = currentText;
    input.placeholder = t('attr.textContentPlaceholder') || '输入文本';
    if (isReadOnly) input.disabled = true;
    input.addEventListener('input', () => {
      scheduleTextContentCommit(input.value);
    });
    ctrl.appendChild(input);
  }

  row.appendChild(ctrl);
  return [row];
}

let textContentCommitTimer = 0;
function scheduleTextContentCommit(text) {
  clearTimeout(textContentCommitTimer);
  textContentCommitTimer = setTimeout(() => commitTextContent(text), 400);
}

function commitTextContent(text) {
  if (!selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.srcMissing')); return; }
  const code = codeEl.value;
  const escaped = esc(text);
  if (loc.isSelfClosing) {
    if (!text.trim()) return;
    const m = loc.tag.match(/^<([^\s>\/]+)/);
    const tagName = m ? m[1] : '';
    const openTag = loc.tag.replace(/\/>\s*$/, '>');
    const newBlock = `${openTag}${escaped}</${tagName}>`;
    codeEl.value = code.slice(0, loc.start) + newBlock + code.slice(loc.end);
  } else {
    const closeEnd = skipElementContent(code, loc.start, loc.tag);
    if (closeEnd < 0) { showToast(t('toast.structError')); return; }
    const closeStart = code.lastIndexOf('</', closeEnd - 1);
    if (closeStart < 0) return;
    const openEnd = loc.start + loc.tag.length;
    const innerCode = code.slice(openEnd, closeStart);
    if (/<[a-zA-Z]/.test(innerCode)) {
      showToast(t('attr.textContentMixed') || '含子元素，无法编辑');
      return;
    }
    codeEl.value = code.slice(0, openEnd) + escaped + code.slice(closeStart);
  }
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
}

const PANEL_SPECIAL_HOOKS = {
  animPanel:    hookAnimPanel,
  imagePreview: hookImagePreview,
  gradientEdit: hookGradientEdit,
  filterEdit:   hookFilterEdit,
  textContent:  hookTextContent
};

function openAttrPanel() {
  if (isMobileViewport() && document.activeElement === codeEl) {
    try { codeEl.blur(); } catch (_) {}
  }
  closeAllMenus();
  closeAnimAddMenu();
  attrPanelOpen = true;
  updateAttrPanelTop();
  rebuildAttrPanel();
  if (isMobileViewport()) setMobileView('attr');
  else attrPanel.hidden = false;
}
function closeAttrPanel() {
  if (isMobileViewport()) {
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) {
      try { a.blur(); } catch (_) {}
    }
  }
  closeAnimAddMenu();
  treeMode = false;
  treeSelectedPaths = [];
  treeBackPath = null;
  if (attrPanelTreeBtn) attrPanelTreeBtn.classList.remove('is-active');
  updateTreeBtnLabel();
  treeHideContextMenu();
  if (!attrPanelOpen) return;
  attrPanelOpen = false;
  attrPanel.hidden = true;
  attrPanelBody.innerHTML = '';
  canvasRootMode = false;
  canvasBackPath = null;
  if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  if (isMobileViewport()) {
    editorEl.hidden = false;
    mobileView = 'code';
    setTimeout(() => {
      if (document.activeElement === codeEl) {
        try { codeEl.blur(); } catch (_) {}
      }
    }, 0);
  }
}

function samePathSimple(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

function buildTreeData(rootEl, basePath) {
  const nodes = [];
  Array.from(rootEl.children || []).forEach((child, idx) => {
    const path = [...basePath, idx];
    const isHidden = child.getAttribute('display') === 'none';
    nodes.push({
      el: child,
      path,
      tag: child.localName,
      id: child.getAttribute('id') || '',
      cls: child.getAttribute('class') || '',
      hidden: isHidden,
      children: buildTreeData(child, path)
    });
  });
  return nodes;
}

function toggleTreeNode(path) {
  const key = JSON.stringify(path);
  if (_treeCollapsed.has(key)) _treeCollapsed.delete(key);
  else _treeCollapsed.add(key);
}

function expandOrCollapseAll(collapse) {
  const walk = (nodes) => {
    nodes.forEach(n => {
      const key = JSON.stringify(n.path);
      if (collapse) _treeCollapsed.add(key);
      else _treeCollapsed.delete(key);
      if (n.children.length > 0) walk(n.children);
    });
  };
  walk(buildTreeData(currentSvg, []));
  rebuildTreePanel();
}

function isTreeSelected(path) {
  return treeSelectedPaths.some(p => samePathSimple(p, path));
}

function renderTreeRow(node, depth, container) {
  const row = document.createElement('div');
  row.className = 'tree-row';
  row.style.paddingLeft = (6 + depth * 14) + 'px';

  const multiMode = treeSelectedPaths.length > 1;
  const isPrimary = !multiMode && selectedPath && samePathSimple(selectedPath, node.path);
  const isMulti = isTreeSelected(node.path) && !isPrimary;
  if (isPrimary) row.classList.add('is-selected');
  else if (isMulti) row.classList.add('is-multi-selected');
  if (node.hidden) row.classList.add('is-hidden');

  const key = JSON.stringify(node.path);
  const isCollapsed = _treeCollapsed.has(key);
  const hasChildren = node.children.length > 0;
  if (hasChildren && depth === 0 && node.tag === 'defs' && !_treeCollapsed.has(key) && !node._defsInited) {
    _treeCollapsed.add(key);
    node._defsInited = true;
  }
  const effCollapsed = _treeCollapsed.has(key);

  const toggle = document.createElement('span');
  toggle.className = 'tree-toggle' + (hasChildren ? '' : ' tree-toggle--empty');
  toggle.textContent = hasChildren ? (effCollapsed ? '▸' : '▾') : '·';
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!hasChildren) return;
    toggleTreeNode(node.path);
    rebuildTreePanel();
  });
  row.appendChild(toggle);

  const label = document.createElement('span');
  label.className = 'tree-label';
  const tagSpan = document.createElement('span');
  tagSpan.className = 'tree-tag';
  tagSpan.textContent = '<' + node.tag + '>';
  label.appendChild(tagSpan);
  if (node.id) {
    const idSpan = document.createElement('span');
    idSpan.className = 'tree-id';
    idSpan.textContent = '#' + node.id;
    idSpan.title = '双击重命名 id';
    idSpan.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      treeRenameId(node.path);
    });
    label.appendChild(idSpan);
  }
  if (node.cls) {
    const clsSpan = document.createElement('span');
    clsSpan.className = 'tree-cls';
    clsSpan.textContent = '.' + node.cls.split(/\s+/).filter(Boolean).slice(0, 2).join('.');
    label.appendChild(clsSpan);
  }
  row.appendChild(label);

  const actions = document.createElement('div');
  actions.className = 'tree-actions';

  const upBtn = document.createElement('button');
  upBtn.type = 'button';
  upBtn.className = 'tree-btn';
  upBtn.textContent = '↑';
  upBtn.title = '上移';
  upBtn.addEventListener('click', (e) => { e.stopPropagation(); treeMoveUp(node.path); });
  actions.appendChild(upBtn);

  const downBtn = document.createElement('button');
  downBtn.type = 'button';
  downBtn.className = 'tree-btn';
  downBtn.textContent = '↓';
  downBtn.title = '下移';
  downBtn.addEventListener('click', (e) => { e.stopPropagation(); treeMoveDown(node.path); });
  actions.appendChild(downBtn);

  const eyeBtn = document.createElement('button');
  eyeBtn.type = 'button';
  eyeBtn.className = 'tree-btn' + (node.hidden ? ' tree-btn--eye-off' : '');
  eyeBtn.textContent = node.hidden ? '🚫' : '👁';
  eyeBtn.title = node.hidden ? '显示' : '隐藏';
  eyeBtn.addEventListener('click', (e) => { e.stopPropagation(); treeToggleHide(node.path); });
  actions.appendChild(eyeBtn);

  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'tree-btn';
  moreBtn.textContent = '⋯';
  moreBtn.title = '更多';
  moreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    treeShowMoreMenu(moreBtn, node.path);
  });
  actions.appendChild(moreBtn);

  row.appendChild(actions);

  row.addEventListener('click', (e) => {
    if (treeSuppressClick) { treeSuppressClick = false; return; }
    if (e.target.closest('.tree-btn') || e.target.closest('.tree-toggle') || e.target.closest('.tree-id')) return;
    const additive = e.ctrlKey || e.metaKey || e.shiftKey;
    selectTreeNode(node.path, additive);
  });

  const LONG_PRESS_MS = 500;
  let lpTimer = 0, lpStartX = 0, lpStartY = 0, lpFired = false;
  row.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('.tree-btn') || e.target.closest('.tree-toggle') || e.target.closest('.tree-id')) return;
    lpFired = false;
    lpStartX = e.clientX;
    lpStartY = e.clientY;
    clearTimeout(lpTimer);
    lpTimer = setTimeout(() => {
      lpFired = true;
      treeSuppressClick = true;
      const wasSelected = isTreeSelected(node.path);
      if (!wasSelected) {
        selectTreeNode(node.path, true);
        if (navigator.vibrate) { try { navigator.vibrate(30); } catch (_) {} }
      }
    }, LONG_PRESS_MS);
  });
  row.addEventListener('pointermove', (e) => {
    if (!lpTimer) return;
    if (Math.abs(e.clientX - lpStartX) > 10 || Math.abs(e.clientY - lpStartY) > 10) {
      clearTimeout(lpTimer);
      lpTimer = 0;
    }
  });
  row.addEventListener('pointerup', () => { clearTimeout(lpTimer); lpTimer = 0; });
  row.addEventListener('pointercancel', () => { clearTimeout(lpTimer); lpTimer = 0; });

  row.addEventListener('contextmenu', (e) => treeShowContextMenu(e, node.path));

  container.appendChild(row);

  if (hasChildren && !effCollapsed) {
    node.children.forEach(child => renderTreeRow(child, depth + 1, container));
  }
}

function selectTreeNode(path, additive) {
  if (additive) {
    if (isTreeSelected(path)) {
      treeSelectedPaths = treeSelectedPaths.filter(p => !samePathSimple(p, path));
    } else {
      treeSelectedPaths.push(path);
    }
    if (treeSelectedPaths.length === 0) {
      treeSelectedPaths = [path];
    }
    selectedPath = treeSelectedPaths[treeSelectedPaths.length - 1];
  } else {
    treeSelectedPaths = [path];
    selectedPath = path;
  }
  _selectedElementTag = null;
  _selectedElementId = null;
  const svgVisible = canvasEl.firstElementChild;
  if (svgVisible) {
    const el = resolvePath(svgVisible, selectedPath);
    if (el && el !== svgVisible) {
      _selectedElementTag = el.localName;
      _selectedElementId = el.getAttribute('id') || null;
      applySelectionOutline(el);
    }
  }
  rebuildTreePanel();
}

function treeSelectAll() {
  const all = [];
  const walk = (nodes) => {
    nodes.forEach(n => {
      if (n.tag !== 'defs') all.push(n.path);
      if (n.children.length > 0) walk(n.children);
    });
  };
  walk(buildTreeData(currentSvg, []));
  treeSelectedPaths = all;
  rebuildTreePanel();
  treeSuppressClick = false;
}

function treeInvertSelection() {
  const all = [];
  const walk = (nodes) => {
    nodes.forEach(n => {
      if (n.tag !== 'defs') all.push(n.path);
      if (n.children.length > 0) walk(n.children);
    });
  };
  walk(buildTreeData(currentSvg, []));
  treeSelectedPaths = all.filter(p => !isTreeSelected(p));
  rebuildTreePanel();
  treeSuppressClick = false;
}

function treeClearSelection() {
  treeSelectedPaths = [];
  rebuildTreePanel();
  treeSuppressClick = false;
}

function getBlockRange(path) {
  const loc = findTagOffsetByPath(codeEl.value, path);
  if (!loc) return null;
  if (loc.isSelfClosing) {
    return { start: loc.start, end: loc.end, block: codeEl.value.slice(loc.start, loc.end) };
  }
  const end = skipElementContent(codeEl.value, loc.start, loc.tag);
  if (end < 0) return null;
  return { start: loc.start, end, block: codeEl.value.slice(loc.start, end) };
}

function swapTreeBlocks(pathA, pathB) {
  const a = getBlockRange(pathA);
  const b = getBlockRange(pathB);
  if (!a || !b) return false;
  let first = a, second = b;
  if (a.start > b.start) { first = b; second = a; }
  const code = codeEl.value;
  codeEl.value = code.slice(0, first.start) + second.block + code.slice(first.end, second.start) + first.block + code.slice(second.end);
  return true;
}

function afterTreeMove(newPath) {
  treeSelectedPaths = [newPath];
  selectedPath = newPath;
  try {
    const newSvgRoot = parseSVG(codeEl.value);
    const newEl = resolvePath(newSvgRoot, newPath);
    if (newEl && newEl !== newSvgRoot) {
      _selectedElementTag = newEl.localName;
      _selectedElementId = newEl.getAttribute('id') || null;
    }
  } catch (_) {}
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
}

function treeMoveUp(path) {
  const idx = path[path.length - 1];
  if (idx === 0) { showToast('已经是第一个'); return; }
  const parentPath = path.slice(0, -1);
  const prevPath = [...parentPath, idx - 1];
  if (!swapTreeBlocks(path, prevPath)) return;
  afterTreeMove([...parentPath, idx - 1]);
}

function treeMoveDown(path) {
  const idx = path[path.length - 1];
  const parentEl = currentSvg ? resolvePath(currentSvg, path.slice(0, -1)) : null;
  if (!parentEl) return;
  if (idx >= parentEl.children.length - 1) { showToast('已经是最后一个'); return; }
  const parentPath = path.slice(0, -1);
  const nextPath = [...parentPath, idx + 1];
  if (!swapTreeBlocks(path, nextPath)) return;
  afterTreeMove([...parentPath, idx + 1]);
}

function treeMoveTop(path) {
  const idx = path[path.length - 1];
  if (idx === 0) { showToast('已经是第一个'); return; }
  const parentPath = path.slice(0, -1);
  let cur = idx;
  while (cur > 0) {
    if (!swapTreeBlocks([...parentPath, cur], [...parentPath, cur - 1])) break;
    cur--;
  }
  afterTreeMove([...parentPath, 0]);
  showToast('已置顶');
}

function treeMoveBottom(path) {
  const parentEl = currentSvg ? resolvePath(currentSvg, path.slice(0, -1)) : null;
  if (!parentEl) return;
  const last = parentEl.children.length - 1;
  const idx = path[path.length - 1];
  if (idx >= last) { showToast('已经是最后一个'); return; }
  const parentPath = path.slice(0, -1);
  let cur = idx;
  while (cur < last) {
    if (!swapTreeBlocks([...parentPath, cur], [...parentPath, cur + 1])) break;
    cur++;
  }
  afterTreeMove([...parentPath, last]);
  showToast('已置底');
}

function treeToggleHide(path) {
  const curSvgEl = currentSvg ? resolvePath(currentSvg, path) : null;
  if (!curSvgEl) return;
  const isHidden = curSvgEl.getAttribute('display') === 'none';
  const loc = findTagOffsetByPath(codeEl.value, path);
  if (!loc) return;
  const code = codeEl.value;
  const original = code.slice(loc.start, loc.end);
  let patched;
  if (isHidden) {
    patched = removeAttrInTag(original, 'display');
  } else {
    patched = patchAttrInTag(original, 'display', 'none');
  }
  if (patched === original) return;
  codeEl.value = code.slice(0, loc.start) + patched + code.slice(loc.end);
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
}

function treeToggleHideSelected() {
  if (treeSelectedPaths.length === 0) return;
  const curSvgEls = treeSelectedPaths.map(p => currentSvg ? resolvePath(currentSvg, p) : null);
  const allHidden = curSvgEls.every(el => el && el.getAttribute('display') === 'none');
  const code = codeEl.value;
  let newCode = code;
  const edits = treeSelectedPaths.map(path => {
    const loc = findTagOffsetByPath(code, path);
    if (!loc) return null;
    return { start: loc.start, end: loc.end, original: code.slice(loc.start, loc.end) };
  }).filter(Boolean);
  edits.sort((a, b) => b.start - a.start);
  edits.forEach(ed => {
    let patched;
    if (allHidden) patched = removeAttrInTag(ed.original, 'display');
    else patched = patchAttrInTag(ed.original, 'display', 'none');
    newCode = newCode.slice(0, ed.start) + patched + newCode.slice(ed.end);
  });
  if (newCode === code) return;
  codeEl.value = newCode;
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
  showToast(allHidden ? '已显示选中元素' : '已隐藏选中元素');
}

function treeShowAll() {
  const regex = /<([a-zA-Z][\w-]*)\b([^>]*\sdisplay\s*=\s*["']none["'][^>]*)>/g;
  const code = codeEl.value;
  const newCode = code.replace(regex, (match, tag, attrs) => {
    const cleaned = attrs.replace(/\sdisplay\s*=\s*["']none["']/i, '');
    return '<' + tag + cleaned + '>';
  });
  if (newCode === code) { showToast('没有隐藏元素'); return; }
  codeEl.value = newCode;
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
  showToast('已显示所有元素');
}

function treeDelete(path) {
  const el = canvasEl.firstElementChild ? resolvePath(canvasEl.firstElementChild, path) : null;
  const hasChildren = el && el.children && el.children.length > 0;
  if (hasChildren && !confirm('该元素包含子元素，确定删除？')) return;
  if (!deleteElementAtPath(path)) return;
  treeSelectedPaths = treeSelectedPaths.filter(p => !samePathSimple(p, path));
  if (selectedPath && samePathSimple(selectedPath, path)) {
    selectedPath = treeSelectedPaths[0] || null;
    if (!selectedPath && selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  }
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
  showToast('已删除');
}

function treeDeleteSelected() {
  if (treeSelectedPaths.length === 0) return;
  if (!confirm('删除选中的 ' + treeSelectedPaths.length + ' 个元素？')) return;
  const sorted = treeSelectedPaths.slice().sort((a, b) => b.length - a.length);
  let count = 0;
  sorted.forEach(p => {
    if (deleteElementAtPath(p)) count++;
  });
  treeSelectedPaths = [];
  selectedPath = null;
  if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 120);
  showToast('已删除 ' + count + ' 个元素');
}

function treeLocate(path) {
  const loc = findTagOffsetByPath(codeEl.value, path);
  if (!loc) { showToast('无法定位'); return; }
  let end = loc.end;
  if (!loc.isSelfClosing) {
    const e = skipElementContent(codeEl.value, loc.start, loc.tag);
    if (e > 0) end = e;
  }
  if (isMobileViewport() && mobileView === 'attr') setMobileView('code');
  try {
    codeEl.focus({ preventScroll: true });
    codeEl.setSelectionRange(loc.start, end);
  } catch (_) {}
  const lineNo = posToLineNo(loc.start);
  const lineHeight = parseFloat(getComputedStyle(codeEl).lineHeight) || 21;
  const padTop = parseFloat(getComputedStyle(codeEl).paddingTop) || 0;
  const targetTop = Math.max(0, (lineNo - 2) * lineHeight - codeEl.clientHeight / 3 + padTop);
  codeEl.scrollTop = targetTop;
  lockedScrollTop = targetTop;
  syncScroll();
  updateCurrentLineHighlight();
}

function treeDuplicate(path) {
  const saved = selectedPath;
  selectedPath = path;
  try { duplicateSelectedElement(); } finally {
    if (saved) selectedPath = saved;
  }
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 150);
}

function treeCopyId(path) {
  const el = canvasEl.firstElementChild ? resolvePath(canvasEl.firstElementChild, path) : null;
  if (!el) return;
  const id = el.getAttribute('id') || '';
  if (!id) { showToast('该元素无 id'); return; }
  if (!navigator.clipboard || !navigator.clipboard.writeText) { showToast('不支持剪贴板'); return; }
  navigator.clipboard.writeText(id).then(() => showToast('id 已复制'), () => showToast('复制失败'));
}

function treeCopyCode(path) {
  const block = getBlockRange(path);
  if (!block) return;
  if (!navigator.clipboard || !navigator.clipboard.writeText) { showToast('不支持剪贴板'); return; }
  navigator.clipboard.writeText(block.block).then(() => showToast('元素代码已复制'), () => showToast('复制失败'));
}

function treeRenameId(path) {
  const el = canvasEl.firstElementChild ? resolvePath(canvasEl.firstElementChild, path) : null;
  if (!el) return;
  const oldId = el.getAttribute('id') || '';
  const newId = prompt('输入新的 id：', oldId);
  if (newId === null) return;
  const trimmed = newId.trim();
  if (trimmed === oldId) return;
  if (trimmed && hasDuplicateId(trimmed, el)) {
    showToast('id「' + trimmed + '」已被占用');
    return;
  }
  const loc = findTagOffsetByPath(codeEl.value, path);
  if (!loc) return;
  const code = codeEl.value;
  const original = code.slice(loc.start, loc.end);
  let patched;
  if (trimmed) patched = patchAttrInTag(original, 'id', trimmed);
  else patched = removeAttrInTag(original, 'id');
  if (patched === original) return;
  codeEl.value = code.slice(0, loc.start) + patched + code.slice(loc.end);
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();
  setTimeout(() => { if (treeMode) rebuildTreePanel(); }, 80);
  showToast('id 已更新');
}

function openTreeMenuAt(clientX, clientY, path) {
  treeHideContextMenu();
  treeContextPath = path;

  const menu = document.createElement('div');
  menu.className = 'tree-context-menu';

  const items = [
    { label: '定位到源码', action: () => treeLocate(path) },
    { label: '复制元素', action: () => treeDuplicate(path) },
    { label: '复制 id', action: () => treeCopyId(path) },
    { label: '复制元素代码', action: () => treeCopyCode(path) },
    { label: '重命名 id', action: () => treeRenameId(path) },
    { sep: true },
    { label: '置顶', action: () => treeMoveTop(path) },
    { label: '置底', action: () => treeMoveBottom(path) },
    { sep: true },
    { label: '删除', danger: true, action: () => treeDelete(path) }
  ];

  items.forEach(it => {
    if (it.sep) {
      const sep = document.createElement('div');
      sep.className = 'tree-context-menu__sep';
      menu.appendChild(sep);
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tree-context-menu__item' + (it.danger ? ' tree-context-menu__item--danger' : '');
    btn.textContent = it.label;
    btn.addEventListener('click', () => {
      treeHideContextMenu();
      it.action();
    });
    menu.appendChild(btn);
  });

  menu.style.left = '0px';
  menu.style.top = '0px';
  document.body.appendChild(menu);
  const rect = menu.getBoundingClientRect();
  let left = clientX;
  let top = clientY;
  if (left + rect.width > window.innerWidth - 8) left = window.innerWidth - rect.width - 8;
  if (top + rect.height > window.innerHeight - 8) top = window.innerHeight - rect.height - 8;
  if (left < 8) left = 8;
  if (top < 8) top = 8;
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';

  treeContextMenuEl = menu;

  const outside = (ev) => {
    if (!menu.contains(ev.target)) {
      treeHideContextMenu();
      document.removeEventListener('mousedown', outside, true);
    }
  };
  setTimeout(() => document.addEventListener('mousedown', outside, true), 0);
}

function treeShowContextMenu(e, path) {
  e.preventDefault();
  e.stopPropagation();
  openTreeMenuAt(e.clientX, e.clientY, path);
}

function treeShowMoreMenu(anchorEl, path) {
  const r = anchorEl.getBoundingClientRect();
  openTreeMenuAt(r.left, r.bottom + 4, path);
}

function treeHideContextMenu() {
  if (treeContextMenuEl && treeContextMenuEl.parentNode) {
    treeContextMenuEl.parentNode.removeChild(treeContextMenuEl);
  }
  treeContextMenuEl = null;
  treeContextPath = null;
}

function rebuildTreePanel() {
  if (!currentSvg) { exitTreeMode(); return; }
  attrPanelTag.textContent = '<svg>';
  attrPanelId.hidden = true;
  attrPanelWarning.hidden = true;
  attrPanelBody.innerHTML = '';

  const toolbar = document.createElement('div');
  toolbar.className = 'tree-toolbar';
  const makeBtn = (label, handler, title) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tree-toolbar__btn';
    btn.textContent = label;
    btn.title = title || label;
    btn.addEventListener('click', handler);
    return btn;
  };
  toolbar.appendChild(makeBtn('全选', treeSelectAll));
  toolbar.appendChild(makeBtn('反选', treeInvertSelection));
  toolbar.appendChild(makeBtn('清空', treeClearSelection));
  toolbar.appendChild(makeBtn('显示全部', treeShowAll));
  toolbar.appendChild(makeBtn('全折叠', () => expandOrCollapseAll(true)));
  toolbar.appendChild(makeBtn('全展开', () => expandOrCollapseAll(false)));
  attrPanelBody.appendChild(toolbar);

  if (treeSelectedPaths.length > 1) {
    const batch = document.createElement('div');
    batch.className = 'tree-batch';
    batch.appendChild(makeBtn('批量删除 (' + treeSelectedPaths.length + ')', treeDeleteSelected));
    batch.appendChild(makeBtn('批量隐藏/显示', treeToggleHideSelected));
    attrPanelBody.appendChild(batch);
  }

  const list = document.createElement('div');
  list.className = 'tree-list';
  const data = buildTreeData(currentSvg, []);
  if (data.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'tree-empty';
    empty.textContent = '无元素';
    list.appendChild(empty);
  } else {
    data.forEach(node => renderTreeRow(node, 0, list));
  }
  attrPanelBody.appendChild(list);

  attrPanel.dataset.readonly = '';
}

function updateTreeBtnLabel() {
  if (!attrPanelTreeBtn) return;
  attrPanelTreeBtn.textContent = treeMode ? '返回' : '图层';
  attrPanelTreeBtn.title = treeMode ? '返回元素属性' : '图层树';
}

function enterTreeMode() {
  if (!currentSvg) { showToast('无内容'); return; }
  if (!treeMode) {
    treeBackPath = selectedPath;
    treeMode = true;
    attrPanelOpen = true;
    attrPanel.hidden = false;
    treeSelectedPaths = selectedPath ? [selectedPath] : [];
  }
  if (attrPanelTreeBtn) attrPanelTreeBtn.classList.add('is-active');
  updateTreeBtnLabel();
  rebuildTreePanel();
  if (isMobileViewport()) setMobileView('attr');
}

function exitTreeMode() {
  const lastPath = selectedPath;
  treeMode = false;
  treeSelectedPaths = [];
  if (attrPanelTreeBtn) attrPanelTreeBtn.classList.remove('is-active');
  updateTreeBtnLabel();
  treeBackPath = null;
  if (lastPath) {
    selectedPath = lastPath;
    const el = canvasEl.firstElementChild ? resolvePath(canvasEl.firstElementChild, lastPath) : null;
    if (el && el !== canvasEl.firstElementChild) {
      _selectedElementTag = el.localName;
      _selectedElementId = el.getAttribute('id') || null;
      applySelectionOutline(el);
      rebuildAttrPanel();
      return;
    }
  }
  clearSelection();
}

function rebuildAttrPanel() {
  if (!attrPanelOpen) return;
  if (treeMode) { rebuildTreePanel(); return; }
  const activeEl = document.activeElement;
  if (activeEl && attrPanelBody.contains(activeEl) &&
      (activeEl.tagName === 'INPUT' ||
       activeEl.tagName === 'TEXTAREA' ||
       activeEl.tagName === 'SELECT')) {
    return;
  }
  if (canvasRootMode) {
    rebuildCanvasAttrPanel();
    return;
  }
  if (!selectedPath || !currentSvg) return;
  closeAnimAddMenu();
  const el = resolvePath(currentSvg, selectedPath);
  if (!el) { clearSelection(); return; }
  const tagName = el.localName;
  const isAnim = ANIM_TAGS.has(tagName.toLowerCase());

  attrPanelTag.textContent = '<' + tagName + '>';

  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  const isReadOnly = !loc;
  renderHeaderId(el, isReadOnly);
  ensureHeaderAddBtn(isAnim);
  attrPanelWarning.hidden = !isReadOnly;
  attrPanelBody.innerHTML = '';

  const ctx = { el, tagName, isAnim, isReadOnly };
  const layout = (CONFIG && CONFIG.panelLayout) || [];

  for (const item of layout) {
    if (!evalPanelWhen(item, ctx)) continue;
    if (item.type === 'special') {
      const hook = PANEL_SPECIAL_HOOKS[item.hook];
      if (hook) {
        const nodes = hook(ctx);
        if (nodes) nodes.forEach(n => n && attrPanelBody.appendChild(n));
      }
      if (item.exclusive) {
        attrPanel.dataset.readonly = isReadOnly ? '1' : '';
        return;
      }
      continue;
    }
    const node = renderPanelItem(item, ctx);
    if (node) attrPanelBody.appendChild(node);
  }

  attrPanel.dataset.readonly = isReadOnly ? '1' : '';
}

function ensureHeaderAddBtn(isAnim) {
  const titleNode = attrPanelTag.parentNode;
  let wrap = titleNode.querySelector('.attr-panel__add-anim-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'attr-panel__add-anim-wrap';
    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'attr-panel__add-anim';
    addBtn.textContent = '+';
    addBtn.title = t('anim.addAnim');
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (animAddMenuEl) closeAnimAddMenu();
      else showAnimAddMenu(wrap);
    });
    wrap.appendChild(addBtn);
    const rmBtn = document.createElement('button');
    rmBtn.type = 'button';
    rmBtn.className = 'attr-panel__remove-anim';
    rmBtn.textContent = '−';
    rmBtn.title = t('anim.removeAllAnims');
    rmBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!selectedPath || !currentSvg) return;
      const el = resolvePath(currentSvg, selectedPath);
      if (el) removeAllAnimsOfElement(el);
    });
    wrap.appendChild(rmBtn);
    titleNode.insertBefore(wrap, attrPanelTag.nextSibling);
  }
  const addBtn = wrap.querySelector('.attr-panel__add-anim');
  const rmBtn = wrap.querySelector('.attr-panel__remove-anim');
  const el = selectedPath && currentSvg ? resolvePath(currentSvg, selectedPath) : null;
  if (isAnim || canvasRootMode) {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = '';
  if (addBtn) addBtn.style.display = '';
  if (rmBtn) rmBtn.style.display = (el && hasAnyAnim(el)) ? '' : 'none';
}
menuSetCanvas.addEventListener('click', () => {
  closeAllMenus();
  if (!currentSvg) { showToast(t('toast.noSourceLocate')); return; }
  if (!canvasRootMode) {
    canvasBackPath = selectedPath;
    selectedPath = null;
    canvasRootMode = true;
    if (selectionOverlayEl) selectionOverlayEl.innerHTML = '';
  }
  attrPanelOpen = true;
  attrPanel.hidden = false;
  rebuildAttrPanel();
  if (isMobileViewport()) setMobileView('attr');
});

function polygonPoints(cx, cy, rx, ry, n) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
function starPoints(cx, cy, rx, ry, n, ratio) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const k = i % 2 === 0 ? 1 : ratio;
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
  }
  return pts;
}
function pointsToStr(pts) {
  return pts.map(p => `${Math.round(p[0] * 100) / 100},${Math.round(p[1] * 100) / 100}`).join(' ');
}

function buildShapeElement(shape, x, y, w, h, params) {
  const ns = 'http://www.w3.org/2000/svg';
  const p = params || {};
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2;
  const ry = h / 2;

  if (shape === 'rect') {
    const el = document.createElementNS(ns, 'rect');
    el.setAttribute('x', x); el.setAttribute('y', y);
    el.setAttribute('width', w); el.setAttribute('height', h);
    return el;
  }
  if (shape === 'roundrect') {
    const r = Math.min(Math.max(0, p.rx != null ? p.rx : 12), Math.min(w, h) / 2);
    const el = document.createElementNS(ns, 'rect');
    el.setAttribute('x', x); el.setAttribute('y', y);
    el.setAttribute('width', w); el.setAttribute('height', h);
    el.setAttribute('rx', r); el.setAttribute('ry', r);
    return el;
  }
  if (shape === 'circle') {
    const r = Math.min(w, h) / 2;
    const el = document.createElementNS(ns, 'circle');
    el.setAttribute('cx', cx); el.setAttribute('cy', cy); el.setAttribute('r', r);
    return el;
  }
  if (shape === 'ellipse') {
    const el = document.createElementNS(ns, 'ellipse');
    el.setAttribute('cx', cx); el.setAttribute('cy', cy);
    el.setAttribute('rx', rx); el.setAttribute('ry', ry);
    return el;
  }
  if (shape === 'polygon') {
    const sides = Math.max(3, Math.min(20, p.sides || 6));
    const el = document.createElementNS(ns, 'polygon');
    el.setAttribute('points', pointsToStr(polygonPoints(cx, cy, rx, ry, sides)));
    el.setAttribute('data-sides', String(sides));
    return el;
  }
  if (shape === 'star') {
    const points = Math.max(3, Math.min(20, p.points || 5));
    const ratio = Math.max(0.1, Math.min(0.9, p.ratio || 0.45));
    const el = document.createElementNS(ns, 'polygon');
    el.setAttribute('points', pointsToStr(starPoints(cx, cy, rx, ry, points, ratio)));
    el.setAttribute('data-shape', 'star');
    el.setAttribute('data-points', String(points));
    el.setAttribute('data-ratio', String(ratio));
    return el;
  }
  return null;
}
async function loadImageForConfig(file) {
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    showToast(t('toast.imageUnsupported')); return;
  }
  if (file.size > MAX_FILE_SIZE) {
    const size = (file.size / 1024 / 1024).toFixed(1);
    showToast(t('toast.imageTooLarge', { size, max: MAX_FILE_SIZE / 1024 / 1024 }));
    return;
  }
  let dataUrl;
  try {
    dataUrl = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = () => rej(new Error('read'));
      r.readAsDataURL(file);
    });
  } catch (err) {
    showToast(t('toast.imageReadFailed', { msg: err.message || '' })); return;
  }
  const img = new Image();
  try {
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = () => rej(new Error(t('toast.imageDecodeFailed')));
      img.src = dataUrl;
    });
  } catch (err) { showToast(err.message); return; }
  imageImportState.file = file;
  imageImportState.dataUrl = dataUrl;
  imageImportState.originalW = img.naturalWidth;
  imageImportState.originalH = img.naturalHeight;
  imageImportState.ratio = 'original';
  imageImportState.clipEnabled = true;
  imageImportState.fillMode = 'slice';
  imageImportState.insertMode = 'replace';
  imageImportState.compress = true;
  openImageConfigModal();
}
function computeImageBox() {
  const { originalW, originalH, ratio, customW, customH, insertMode } = imageImportState;
  let L = 0;
  let explicitW = 0, explicitH = 0;
  if (insertMode === 'replace') {
    L = Math.max(originalW, originalH);
    if (ratio === 'custom' && customW > 0 && customH > 0) {
      explicitW = customW; explicitH = customH;
    }
  } else {
    if (currentSvg) {
      const vb = currentSvg.getAttribute('viewBox');
      if (vb) {
        const p = vb.trim().split(/[\s,]+/).map(Number);
        if (p.length === 4 && p[2] > 0 && p[3] > 0) {
          L = Math.min(p[2], p[3]) * 0.6;
        }
      }
    }
    if (!L) L = Math.max(originalW, originalH);
    if (ratio === 'custom' && customW > 0 && customH > 0) {
      explicitW = customW; explicitH = customH;
    }
  }
  if (explicitW > 0 && explicitH > 0) {
    let x = 0, y = 0;
    if (insertMode === 'append' && currentSvg) {
      const vb = currentSvg.getAttribute('viewBox');
      if (vb) {
        const p = vb.trim().split(/[\s,]+/).map(Number);
        if (p.length === 4) { x = p[0]; y = p[1]; }
      }
    }
    return { x, y, width: Math.round(explicitW * 100) / 100, height: Math.round(explicitH * 100) / 100 };
  }
  let R;
  switch (ratio) {
    case 'original': R = originalW / originalH; break;
    case '1:1':      R = 1; break;
    case '4:3':      R = 4 / 3; break;
    case '16:9':     R = 16 / 9; break;
    case '3:4':      R = 3 / 4; break;
    case '9:16':     R = 9 / 16; break;
    case 'custom':   R = (customW > 0 && customH > 0) ? customW / customH : originalW / originalH; break;
    default:         R = originalW / originalH;
  }
  let width, height;
  if (R >= 1) { width = L; height = L / R; }
  else        { height = L; width = L * R; }
  let x = 0, y = 0;
  if (insertMode === 'append' && currentSvg) {
    const vb = currentSvg.getAttribute('viewBox');
    if (vb) {
      const p = vb.trim().split(/[\s,]+/).map(Number);
      if (p.length === 4) { x = p[0]; y = p[1]; }
    }
  }
  return { x, y, width: Math.round(width * 100) / 100, height: Math.round(height * 100) / 100 };
}

function renderImageConfigPreview() {
  if (!imageImportState.dataUrl) { imageConfigPreview.innerHTML = ''; return; }
  const box = computeImageBox();
  const w = box.width, h = box.height;
  const par = imageImportState.fillMode === 'slice' ? 'xMidYMid slice' : 'xMidYMid meet';
  imageConfigPreview.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet">
      <image width="${w}" height="${h}" preserveAspectRatio="${par}" href="${imageImportState.dataUrl}"/>
    </svg>`;
}

function buildImageSvgFragment() {
  const box = computeImageBox();
  const { x, y, width, height } = box;
  const par = imageImportState.fillMode === 'slice' ? 'xMidYMid slice' : 'xMidYMid meet';

  if (!imageImportState.clipEnabled) {
    return {
      id: null, defs: '',
      image: `<image x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="${par}" href="${imageImportState.dataUrl}"/>`,
      box
    };
  }

  const id = 'clip-' + Math.random().toString(36).slice(2, 10);
  const shapeEl = `<rect x="${x}" y="${y}" width="${width}" height="${height}"/>`;
  return {
    id,
    defs:  `<clipPath id="${id}">${shapeEl}</clipPath>`,
    image: `<image x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="${par}" clip-path="url(#${id})" href="${imageImportState.dataUrl}"/>`,
    box
  };
}

async function maybeCompressImage(box) {
  if (!imageImportState.compress) return imageImportState.dataUrl;
  const { originalW, originalH, dataUrl, fillMode } = imageImportState;
  const targetW = Math.max(1, Math.round(box.width  * 2));
  const targetH = Math.max(1, Math.round(box.height * 2));
  if (originalW <= targetW && originalH <= targetH) return dataUrl;
  const img = new Image();
  await new Promise((res, rej) => {
    img.onload = res;
    img.onerror = () => rej(new Error('reload'));
    img.src = dataUrl;
  });
  let k;
  if (fillMode === 'meet') k = Math.min(targetW / originalW, targetH / originalH);
  else k = Math.max(targetW / originalW, targetH / originalH);
  k = Math.min(k, 1);
  const cw = Math.max(1, Math.round(originalW * k));
  const ch = Math.max(1, Math.round(originalH * k));
  const canvas = document.createElement('canvas');
  canvas.width = cw; canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, cw, ch);
  const isPng = /^data:image\/png/i.test(dataUrl);
  return canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.92);
}

function syncRadioGroupVisual(radios) {
  radios.forEach(r => {
    const lab = r.closest('label');
    if (lab) lab.classList.toggle('is-checked', r.checked);
  });
}

let _releaseImageTrap = null;
function openImageConfigModal() {
  imageConfigRatio.value = imageImportState.ratio;
  imageConfigCustomW.value = imageImportState.customW;
  imageConfigCustomH.value = imageImportState.customH;
  imageConfigClip.checked = imageImportState.clipEnabled;
  imageConfigCompress.checked = imageImportState.compress;
  imageConfigFillRadios.forEach(r => { r.checked = r.value === imageImportState.fillMode; });
  syncRadioGroupVisual(imageConfigFillRadios);
  imageConfigInsertRadios.forEach(r => { r.checked = r.value === imageImportState.insertMode; });
  syncRadioGroupVisual(imageConfigInsertRadios);
  syncImageConfigUI();
  renderImageConfigPreview();
  imageConfigMask.hidden = false;
  _releaseImageTrap = trapFocusIn(imageConfigMask);
}
function closeImageConfigModal() {
  imageConfigMask.hidden = true;
  imageImportState.file = null;
  imageImportState.dataUrl = '';
  imageImportState.originalW = 0;
  imageImportState.originalH = 0;
  imageImportState.busy = false;
  imageConfigPreview.innerHTML = '';
  imageFileInput.value = '';
  imageConfigConfirm.disabled = false;
  imageConfigConfirm.textContent = t('imageConfig.insert');
  if (_releaseImageTrap) { _releaseImageTrap(); _releaseImageTrap = null; }
}
function syncImageConfigUI() {
  const isCustom = imageImportState.ratio === 'custom';
  imageConfigCustomW.disabled = !isCustom;
  imageConfigCustomH.disabled = !isCustom;
}

async function confirmImageInsert() {
  if (!imageImportState.dataUrl || imageImportState.busy) return;
  imageImportState.busy = true;
  imageConfigConfirm.disabled = true;
  imageConfigConfirm.textContent = t('imageConfig.processing');
  try {
    const fragment = buildImageSvgFragment();
    const compressedUrl = await maybeCompressImage(fragment.box);
    if (compressedUrl && compressedUrl !== imageImportState.dataUrl) {
      fragment.image = fragment.image.replace(/href="[^"]*"/, `href="${compressedUrl}"`);
    }
    let finalCode;
    if (imageImportState.insertMode === 'replace') {
      const defsPart = fragment.defs ? `  <defs>${fragment.defs}</defs>\n` : '';
      finalCode = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${fragment.box.width} ${fragment.box.height}" width="${fragment.box.width}" height="${fragment.box.height}">\n${defsPart}  ${fragment.image}\n</svg>`;
    } else {
      if (!currentSvg) throw new Error('no-svg');
      finalCode = appendImageToSource(fragment.defs, fragment.image);
    }
    codeEl.value = finalCode;
    selectedPath = null;
    invalidateLineOffsets();
    renderEditor();
    renderPreview();
    saveDraftDebounced();
    recordSnapshot(true);
    closeImageConfigModal();
    showToast(t('toast.imageInserted'));
  } catch (err) {
    console.error(err);
    showToast(t('toast.imageInsertFailed', { msg: err.message || '' }));
    imageImportState.busy = false;
    imageConfigConfirm.disabled = false;
    imageConfigConfirm.textContent = t('imageConfig.insert');
  }
}

function appendImageToSource(defsStr, imageStr) {
  const SVG_NS_L = 'http://www.w3.org/2000/svg';
  const clone = currentSvg.cloneNode(true);

  if (defsStr) {
    let defs = null;
    for (let i = 0; i < clone.children.length; i++) {
      if (clone.children[i].localName === 'defs') { defs = clone.children[i]; break; }
    }
    if (!defs) {
      defs = document.createElementNS(SVG_NS_L, 'defs');
      clone.insertBefore(defs, clone.firstChild);
    }
    const tmp = new DOMParser().parseFromString(
      `<svg xmlns="${SVG_NS_L}"><defs>${defsStr}</defs></svg>`, 'image/svg+xml'
    );
    const tmpDefs = tmp.documentElement.querySelector('defs');
    if (tmpDefs) {
      Array.from(tmpDefs.childNodes).forEach(child => {
        defs.appendChild(document.importNode(child, true));
      });
    }
  }
  
  const tmpImgDoc = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS_L}">${imageStr}</svg>`, 'image/svg+xml'
  );
  const tmpImage = tmpImgDoc.documentElement.querySelector('image');
  if (tmpImage) clone.appendChild(document.importNode(tmpImage, true));
  return serializeSVG(clone);
}

function readImageClipShape(imageEl) {
  if (!imageEl || imageEl.localName !== 'image') return null;
  const clipAttr = imageEl.getAttribute('clip-path') || '';
  const m = clipAttr.match(/url\(#(clip-[^)]+)\)/);
  if (!m) return { shape: 'none', params: {} };
  const clipId = m[1];
  if (!currentSvg) return { shape: 'rect', params: {} };

  const clipPathEl = currentSvg.querySelector(`clipPath[id="${clipId}"]`);
  if (!clipPathEl) return { shape: 'rect', params: {} };
  const shapeEl = clipPathEl.firstElementChild;
  if (!shapeEl) return { shape: 'rect', params: {} };

  const tag = shapeEl.localName;
  if (tag === 'rect') {
    const rx = parseFloat(shapeEl.getAttribute('rx')) || 0;
    const ry = parseFloat(shapeEl.getAttribute('ry')) || 0;
    if (rx > 0 || ry > 0) return { shape: 'roundrect', params: { rx: Math.max(rx, ry) } };
    return { shape: 'rect', params: {} };
  }
  if (tag === 'circle')  return { shape: 'circle', params: {} };
  if (tag === 'ellipse') return { shape: 'ellipse', params: {} };
  if (tag === 'polygon') {
    if (shapeEl.getAttribute('data-shape') === 'star') {
      const points = parseInt(shapeEl.getAttribute('data-points'), 10) || 5;
      const ratio  = parseFloat(shapeEl.getAttribute('data-ratio')) || 0.45;
      return { shape: 'star', params: { points, ratio } };
    }
    const sides = parseInt(shapeEl.getAttribute('data-sides'), 10) || 6;
    return { shape: 'polygon', params: { sides } };
  }
  return { shape: 'rect', params: {} };
}

function updateImageClipShape(newShape, params) {
  if (!selectedPath || !currentSvg) return;

  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }

  const imageEl = resolvePath(svgRoot, selectedPath);
  if (!imageEl || imageEl.localName !== 'image') return;

  const clipAttr = imageEl.getAttribute('clip-path') || '';
  const m = clipAttr.match(/url\(#(clip-[^)]+)\)/);
  const existingClipId = m ? m[1] : null;
  const needRebuildPanel = (newShape !== (readImageClipShape(imageEl).shape || 'none'));

  if (newShape === 'none') {
    imageEl.removeAttribute('clip-path');
    writeBackSvg(svgRoot, true);
    showToast(t('clipShape.clipRemoved'));
    return;
  }
  const x = parseFloat(imageEl.getAttribute('x')) || 0;
  const y = parseFloat(imageEl.getAttribute('y')) || 0;
  const w = parseFloat(imageEl.getAttribute('width')) || 0;
  const h = parseFloat(imageEl.getAttribute('height')) || 0;
  if (w <= 0 || h <= 0) { showToast(t('clipShape.sizeError')); return; }

  const newShapeEl = buildShapeElement(newShape, x, y, w, h, params || {});
  if (!newShapeEl) return;

  let clipPathEl = null;
  if (existingClipId) {
    clipPathEl = svgRoot.querySelector(`clipPath[id="${existingClipId}"]`);
  }
  if (!clipPathEl) {
    const newId = 'clip-' + Math.random().toString(36).slice(2, 10);
    imageEl.setAttribute('clip-path', `url(#${newId})`);
    let defs = null;
    for (let i = 0; i < svgRoot.children.length; i++) {
      if (svgRoot.children[i].localName === 'defs') { defs = svgRoot.children[i]; break; }
    }
    if (!defs) {
      defs = document.createElementNS(SVG_NS, 'defs');
      svgRoot.insertBefore(defs, svgRoot.firstChild);
    }
    clipPathEl = document.createElementNS(SVG_NS, 'clipPath');
    clipPathEl.setAttribute('id', newId);
    defs.appendChild(clipPathEl);
  }

  while (clipPathEl.firstChild) clipPathEl.removeChild(clipPathEl.firstChild);
  clipPathEl.appendChild(newShapeEl);

  writeBackSvg(svgRoot, needRebuildPanel);
}
function writeBackSvg(svgRoot, rebuildNow) {
  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot();
  suppressAttrRebuild = true;
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (rebuildNow && attrPanelOpen && !canvasRootMode && selectedPath) {
      rebuildAttrPanel();
    }
  }, rebuildNow ? 80 : 500);
}

function makeImageClipShapeGroup(el, isReadOnly) {
  const g = document.createElement('div');
  g.className = 'attr-group';
  const tEl = document.createElement('div');
  tEl.className = 'attr-group__title';
  tEl.textContent = t('clipShape.groupTitle');
    const items = document.createElement('div');
  items.className = 'attr-group__items';

  const current = readImageClipShape(el) || { shape: 'rect', params: {} };
  const curShape = current.shape;

  const hasParams = (curShape === 'roundrect' || curShape === 'polygon' || curShape === 'star');
  items.style.gridTemplateColumns = hasParams ? '1fr 1fr' : '1fr';
  const shapeRow = document.createElement('div');
  shapeRow.className = 'attr-row' + (hasParams ? '' : ' attr-row--full');
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = t('clipShape.shape');
  const _id = nextRowUid();
  label.htmlFor = _id;
  shapeRow.appendChild(label);
  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  const select = document.createElement('select');
  select.className = 'attr-row__select';
  select.id = _id;
  ['none', 'rect', 'roundrect', 'circle', 'ellipse', 'polygon', 'star'].forEach(v => {
    const opt = document.createElement('option');
    opt.value = v;
    opt.textContent = t('clipShape.' + v);
    select.appendChild(opt);
  });
  select.value = curShape;
  if (isReadOnly) select.disabled = true;
  select.addEventListener('change', () => {
    const ns = select.value;
    let params = {};
    if (ns === 'roundrect') params = { rx: 12 };
    else if (ns === 'polygon') params = { sides: 6 };
    else if (ns === 'star')    params = { points: 5, ratio: 0.45 };
    try { select.blur(); } catch (_) {}
    updateImageClipShape(ns, params);
  });
  ctrl.appendChild(select);
  shapeRow.appendChild(ctrl);
  items.appendChild(shapeRow);

  if (curShape === 'roundrect') {
    items.appendChild(makeClipShapeParamRow(t('clipShape.roundRadius'), current.params.rx, isReadOnly, (v) => {
      updateImageClipShape('roundrect', { rx: Math.max(0, v) });
    }));
  } else if (curShape === 'polygon') {
    items.appendChild(makeClipShapeParamRow(t('clipShape.sides'), current.params.sides, isReadOnly, (v) => {
      updateImageClipShape('polygon', { sides: Math.max(3, Math.min(20, v)) });
    }));
  } else if (curShape === 'star') {
    items.appendChild(makeClipShapeParamRow(t('clipShape.points'), current.params.points, isReadOnly, (v) => {
      updateImageClipShape('star', { points: Math.max(3, Math.min(20, v)), ratio: current.params.ratio });
    }));
    items.appendChild(makeClipShapeParamRow(t('clipShape.innerRatio'), current.params.ratio, isReadOnly, (v) => {
      updateImageClipShape('star', { points: current.params.points, ratio: Math.max(0.1, Math.min(0.9, v)) });
    }, 0.05));
  }
  g.appendChild(tEl);
  g.appendChild(items);
  return g;
}
function makeClipShapeParamRow(labelText, value, isReadOnly, onChange, step) {
  const row = document.createElement('div');
  row.className = 'attr-row';
  const label = document.createElement('label');
  label.className = 'attr-row__label';
  label.textContent = labelText;
  const _id = nextRowUid();
  label.htmlFor = _id;
  row.appendChild(label);

  const ctrl = document.createElement('div');
  ctrl.className = 'attr-row__control';
  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'attr-row__input';
  input.id = _id;
  input.value = String(value);
  input.step = String(step != null ? step : 1);
  if (isReadOnly) input.disabled = true;

  let timer = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const v = parseFloat(input.value);
      if (!isFinite(v)) return;
      onChange(v);
    }, 300);
  });

  ctrl.appendChild(input);
  row.appendChild(ctrl);
  return row;
}
imageFileInput.addEventListener('change', e => {
  const f = e.target.files?.[0];
  e.target.value = '';
  if (f) loadImageForConfig(f);
});
imageConfigRatio.addEventListener('change', () => {
  imageImportState.ratio = imageConfigRatio.value;
  syncImageConfigUI();
  renderImageConfigPreview();
});
imageConfigCustomW.addEventListener('input', () => {
  imageImportState.customW = Math.max(1, parseInt(imageConfigCustomW.value, 10) || 1);
  renderImageConfigPreview();
});
imageConfigCustomH.addEventListener('input', () => {
  imageImportState.customH = Math.max(1, parseInt(imageConfigCustomH.value, 10) || 1);
  renderImageConfigPreview();
});
imageConfigClip.addEventListener('change', () => {
  imageImportState.clipEnabled = imageConfigClip.checked;
});
imageConfigCompress.addEventListener('change', () => {
  imageImportState.compress = imageConfigCompress.checked;
});
imageConfigFillRadios.forEach(r => r.addEventListener('change', () => {
  if (!r.checked) return;
  imageImportState.fillMode = r.value;
  renderImageConfigPreview();
  syncRadioGroupVisual(imageConfigFillRadios);
}));
imageConfigInsertRadios.forEach(r => r.addEventListener('change', () => {
  if (!r.checked) return;
  imageImportState.insertMode = r.value;
  renderImageConfigPreview();
  syncRadioGroupVisual(imageConfigInsertRadios);
}));
imageConfigCancel.addEventListener('click', closeImageConfigModal);
imageConfigConfirm.addEventListener('click', confirmImageInsert);
imageConfigMask.addEventListener('click', e => {
  if (e.target === imageConfigMask) closeImageConfigModal();
});

function setMobileView(view) {
  if (!isMobileViewport()) return;
  if (view === 'attr' && !attrPanelOpen) return;
  mobileView = view;
  if (view === 'attr') {
    editorEl.hidden = true;
    attrPanel.hidden = false;
  } else {
    editorEl.hidden = false;
    attrPanel.hidden = true;
    setTimeout(() => {
      if (document.activeElement === codeEl) {
        try { codeEl.blur(); } catch (_) {}
      }
    }, 0);
  }
  scheduleRefreshSelectionOverlay();
}

(function detectScrollbarWidth() {
  const div = document.createElement('div');
  div.style.cssText = 'width:100px;height:100px;overflow:scroll;position:absolute;top:-9999px;left:0;';
  document.body.appendChild(div);
  const w = div.offsetWidth - div.clientWidth;
  div.remove();
  document.documentElement.style.setProperty('--ed-sbw', w + 'px');
})();

(function setupPreventPageZoom() {
  const isPreviewTarget = (target) =>
    !!(target && target.closest && target.closest('#previewWrap'));
  const preventGesture = (e) => {
    if (isPreviewTarget(e.target)) return;
    e.preventDefault();
  };
  document.addEventListener('gesturestart',  preventGesture, { passive: false });
  document.addEventListener('gesturechange', preventGesture, { passive: false });
  document.addEventListener('gestureend',    preventGesture, { passive: false });
})();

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
  renderAIImageBar();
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
  if (btnAIAttach) {
    const canVision = currentModelSupportsVision();
    btnAIAttach.disabled = aiSending || btnAIAttach.classList.contains('is-loading');
    btnAIAttach.title = canVision ? '附加参考图' : '当前模型不支持图片（上传后发送时忽略）';
  }
}

function currentModelSupportsVision() {
  const id = aiConfig.current;
  if (!id || !isAIConfigured(id)) return false;
  return !!aiConfig.configs[id].vision;
}

function readAIImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith('image/')) { reject(new Error('不是图片文件')); return; }
    if (file.size > 10 * 1024 * 1024) { reject(new Error('超过 10MB')); return; }
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('读取失败'));
    r.readAsDataURL(file);
  });
}

function compressRefImage(dataUrl, maxSide) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ow = img.naturalWidth, oh = img.naturalHeight;
      if (ow <= maxSide && oh <= maxSide) {
        resolve({ dataUrl, width: ow, height: oh, compressed: false });
        return;
      }
      let w = ow, h = oh;
      if (w > h) { h = Math.round(h * maxSide / w); w = maxSide; }
      else { w = Math.round(w * maxSide / h); h = maxSide; }
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) { resolve({ dataUrl, width: ow, height: oh, compressed: false }); return; }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const isPng = /^data:image\/png/i.test(dataUrl);
      let out;
      if (isPng) {
        out = canvas.toDataURL('image/png');
        if (out.length >= dataUrl.length) {
          resolve({ dataUrl, width: ow, height: oh, compressed: false });
          return;
        }
      } else {
        out = canvas.toDataURL('image/jpeg', 0.85);
      }
      resolve({ dataUrl: out, width: w, height: h, compressed: true });
    };
    img.onerror = () => resolve({ dataUrl, width: 0, height: 0, compressed: false });
    img.src = dataUrl;
  });
}

async function handleAIRefFiles(files) {
  const list = Array.from(files || []);
  if (list.length === 0) return;
  const remain = AI_REF_LIMIT - aiRefImages.length;
  if (remain <= 0) { showToast('最多 ' + AI_REF_LIMIT + ' 张参考图'); return; }
  const take = list.slice(0, remain);
  if (btnAIAttach) {
    btnAIAttach.classList.add('is-loading');
    btnAIAttach.disabled = true;
  }
  let success = 0;
  for (const file of take) {
    try {
      const rawBase64 = await readAIImageFile(file);
      const c = await compressRefImage(rawBase64, 1024);
      aiRefImages.push({
        id: 'ref_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        name: file.name || 'image',
        base64: c.dataUrl
      });
      success++;
    } catch (err) {
      showToast('「' + file.name + '」' + err.message);
    }
  }
  if (btnAIAttach) {
    btnAIAttach.classList.remove('is-loading');
  }
  if (list.length > take.length) {
    showToast('已添加 ' + success + ' 张，超出上限 ' + AI_REF_LIMIT + ' 张的部分已忽略');
  } else if (success > 0) {
    showToast('已添加 ' + success + ' 张参考图');
  } else {
    showToast('添加失败');
  }
  renderAIImageBar();
  updateSendState();
}

function renderAIImageBar() {
  if (!aiImageBar) return;
  if (aiRefImages.length === 0) {
    aiImageBar.hidden = true;
    aiImageBar.innerHTML = '';
    return;
  }
  aiImageBar.hidden = false;
  aiImageBar.innerHTML = '';

  const canVision = currentModelSupportsVision();
  const prefix = document.createElement('span');
  prefix.className = 'ai-image-bar__text';
  if (!canVision) {
    prefix.textContent = '当前模型不支持图片，仅发送文本：';
  } else {
    prefix.textContent = '本次发送 ' + aiRefImages.length + ' 张：';
  }
  aiImageBar.appendChild(prefix);

  aiRefImages.forEach(item => {
    const chip = document.createElement('span');
    chip.className = 'ai-image-bar__chip' + (canVision ? '' : ' is-disabled');
    chip.title = item.name;

    const nameSpan = document.createElement('span');
    nameSpan.textContent = item.name.length > 12 ? item.name.slice(0, 12) + '…' : item.name;
    chip.appendChild(nameSpan);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'ai-image-bar__chip-del';
    del.textContent = '×';
    del.title = '移除';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      aiRefImages = aiRefImages.filter(x => x.id !== item.id);
      renderAIImageBar();
      updateSendState();
    });
    chip.appendChild(del);

    aiImageBar.appendChild(chip);
  });
}

function appendAIMsg(role, text) {
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg--' + role;
  div.textContent = text;
  aiMessagesEl.appendChild(div);
  aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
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
  aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
}

function applyAICode(code) {
  parseSVG(code);
  codeEl.value = code;
  invalidateLineOffsets();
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
  parseSVG(newCode);
  codeEl.value = newCode;
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  recordSnapshot(true);
  saveDraftDebounced();
}
function replaceSelectionAI(fragment) {
  const start = sessionSelectionStart;
  const end = sessionSelectionEnd;
  if (start == null || end == null || start === end) return appendAICode(fragment);
  const current = codeEl.value;
  const newCode = current.slice(0, start) + fragment + current.slice(end);
  parseSVG(newCode);
  codeEl.value = newCode;
  invalidateLineOffsets();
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
8. 用色要协调，避免默认黑色填充一切。

上下文说明：
- 用户消息会附带【当前编辑器代码】和【用户选中了以下代码】，请据此理解用户意图
- 如果用户上传了图片：图片是"参考图"，用于理解风格/构图/颜色，优先遵循文字描述；仅当用户明确说"按图生成"时图片为主`;

  if (useTools) {
    return base + `

工具选择规则（重要）：
- 编辑器为空 → 任何生成需求都用 write_svg
- 编辑器有内容，用户说"画一个XX""生成XX""重新画""清空""重画""重新开始" → 用 write_svg（完全替换现有内容）
- 用户说"加一个""追加""再加一段""在现有基础上""在末尾添加" → 用 append_svg（code 只含图形元素片段）
- 用户选中了代码，且说"改""把X改成Y""修复""调整" → 用 replace_selection（只替换选中部分）
- 用户说"改一下"但未说明区域且编辑器有内容 → 可尝试 replace_selection 或 write_svg，但需保持原有意图
- 必须调用工具，不要直接回复代码文本；禁止同时调用 write_svg 和 append_svg/replace_selection`;
  }

  return base + `

直接返回 SVG 源码，不要用 \`\`\`svg 代码块包裹，不要加解释文字。`;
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

async function runConversation(conf, useTools, images) {
  const apiMessages = [{ role: 'system', content: getSystemPrompt(useTools) }];
  for (let i = 0; i < aiHistory.length - 1; i++) {
    apiMessages.push({ role: aiHistory[i].role, content: aiHistory[i].content });
  }
  const currentUser = aiHistory[aiHistory.length - 1];

  let rawCode = (codeEl.value || '').trim();
  if (rawCode.length > 500000) {
    rawCode = rawCode.slice(0, 500000) + '\n<!-- 代码过长，已截断 -->';
  }
  const stripBase64 = (s) => s.replace(/data:[^;]+;base64,[A-Za-z0-9+/=]{100,}/g, (m) => 'data:...;base64,[已省略 ' + m.length + ' 字符]');
  const strippedCode = stripBase64(rawCode);

  let enrichedText = '';
  if (strippedCode) {
    enrichedText += '【当前编辑器代码】\n```svg\n' + strippedCode + '\n```\n\n';
    if (sessionSelectionStart != null && sessionSelectionEnd != null
        && sessionSelectionStart < sessionSelectionEnd) {
      const selected = stripBase64(codeEl.value.slice(sessionSelectionStart, sessionSelectionEnd));
      if (selected.trim()) {
        enrichedText += '【用户选中了以下代码】\n```svg\n' + selected + '\n```\n\n';
      }
    }
  } else {
    enrichedText += '【当前编辑器为空】\n\n';
  }
  enrichedText += '【用户需求】\n' + currentUser.content;

  let userContent = enrichedText;
  if (images && images.length > 0) {
    userContent = [{ type: 'text', text: enrichedText }];
    images.forEach(img => {
      userContent.push({ type: 'image_url', image_url: { url: img.base64 } });
    });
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

  if (pendingWrite) {
    const conflictDropped = pendingAppend.length > 0 || !!pendingReplace;
    return { action: 'write', code: pendingWrite.code, explanation: pendingWrite.explanation, conflictDropped };
  }
  if (pendingAppend.length > 0) return { action: 'append', fragments: pendingAppend };
  if (pendingReplace) return { action: 'replace', code: pendingReplace };
  return { action: 'none' };
}

async function sendAIMessage(autoApply) {
  if (aiSending) return;
  const prompt = aiInput.value.trim();
  if (!prompt) return;
  const id = aiConfig.current;
  if (!id || !isAIConfigured(id)) { showToast('请先选择并配置模型'); return; }
  const conf = aiConfig.configs[id];

  sessionSelectionStart = codeEl.selectionStart;
  sessionSelectionEnd = codeEl.selectionEnd;
  sessionCodeSnapshot = codeEl.value;

  const canVision = !!conf.vision;
  const selectedImages = canVision
    ? aiRefImages.map(x => ({ base64: x.base64 }))
    : [];

  aiSending = true;
  updateSendState();
  aiInput.value = '';
  aiInput.style.height = '32px';
  clearAIEmptyHint();
  appendAIMsg('user', prompt);
  const loadingEl = appendAIMsg('loading', '正在生成…');
  aiHistory.push({ role: 'user', content: prompt });
  while (aiHistory.length > AI_HISTORY_LIMIT) aiHistory.shift();

  let useTools = !!conf.tools;
  let lastErr = null;
  let result = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      result = await runConversation(conf, useTools, selectedImages);
      break;
    } catch (err) {
      lastErr = err;
      const low = String(err && err.message || '').toLowerCase();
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
      const oldCode = codeEl.value;
      let ok = false;
      try { parseSVG(result.code); ok = true; } catch (_) {}
      if (!ok) {
        aiHistory.push({ role: 'assistant', content: 'AI 返回内容无效，未应用' });
        appendAIMsg('error', 'AI 生成内容无效（解析失败），未应用，请换个描述重试');
      } else if (autoApply) {
        applyAICode(result.code);
        markAIDiff(oldCode, result.code);
        aiHistory.push({ role: 'assistant', content: result.explanation || '已生成代码' });
        if (result.conflictDropped) {
          appendAIMsg('ai', '✅ 已应用（AI 同时返回了全量重写和追加指令，已采用全量重写）');
        } else {
          appendAIMsg('ai', '✅ AI 已应用（Ctrl+Z 可撤销）');
        }
      } else {
        aiHistory.push({ role: 'assistant', content: result.explanation || '已生成代码' });
        appendAIResult(result.code, result.explanation);
      }
    } else if (result && result.action === 'append') {
      const oldCode = codeEl.value;
      const idx = oldCode.lastIndexOf('</svg>');
      if (idx < 0) {
        appendAIMsg('error', '当前代码没有 </svg> 根标签，无法追加');
      } else {
        const fragment = result.fragments.join('\n');
        const newCode = oldCode.slice(0, idx) + '\n  ' + fragment.trim() + '\n' + oldCode.slice(idx);
        let ok = false;
        try { parseSVG(newCode); ok = true; } catch (_) {}
        if (!ok) {
          aiHistory.push({ role: 'assistant', content: 'AI 返回内容无效，未应用' });
          appendAIMsg('error', 'AI 追加内容无效（解析失败），未应用');
        } else {
          appendAICode(fragment);
          markAIDiff(oldCode, newCode);
          aiHistory.push({ role: 'assistant', content: '已追加代码片段。' });
          appendAIMsg('ai', '✅ 已追加（Ctrl+Z 可撤销）');
        }
      }
    } else if (result && result.action === 'replace') {
      const selectionChanged = codeEl.selectionStart !== sessionSelectionStart || codeEl.selectionEnd !== sessionSelectionEnd;
      const codeChanged = codeEl.value !== sessionCodeSnapshot;
      if (selectionChanged || codeChanged) {
        aiHistory.push({ role: 'assistant', content: '代码或选区已变化，未替换' });
        appendAIMsg('error', '代码或选区在等待期间已变化，为避免覆盖你的修改，本次 AI 修复未应用');
      } else {
        const oldCode = codeEl.value;
        const newCode = oldCode.slice(0, sessionSelectionStart) + result.code + oldCode.slice(sessionSelectionEnd);
        let ok = false;
        try { parseSVG(newCode); ok = true; } catch (_) {}
        if (!ok) {
          aiHistory.push({ role: 'assistant', content: 'AI 返回内容无效，未应用' });
          appendAIMsg('error', 'AI 修复内容无效（解析失败），未应用');
        } else {
          replaceSelectionAI(result.code);
          markAIDiff(oldCode, newCode);
          aiHistory.push({ role: 'assistant', content: '已替换选区代码。' });
          appendAIMsg('ai', autoApply ? '✅ AI 已修复并应用（Ctrl+Z 可撤销）' : '✅ 已替换选区代码。');
        }
      }
    } else if (lastErr) {
      aiHistory.pop();
      appendAIMsg('error', '请求失败：' + (lastErr.message || '未知错误'));
    } else {
      const lastAiText = (aiHistory.length > 0 && aiHistory[aiHistory.length - 1].role === 'assistant')
        ? aiHistory[aiHistory.length - 1].content : '';
      aiHistory.push({ role: 'assistant', content: lastAiText || 'AI 未生成代码' });
      if (lastAiText) {
        appendAIMsg('ai', lastAiText + '\n\n（AI 未生成代码，请换个描述重试）');
      } else {
        appendAIMsg('ai', 'AI 未生成代码，请换个描述重试');
      }
    }
  } catch (err) {
    appendAIMsg('error', 'AI 生成内容处理失败：' + (err.message || '未知错误') + '\n请重试或换一种描述。');
    aiHistory.pop();
  }

  aiSending = false;
  updateSendState();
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
    nameSpan.className = 'ai-model-name';
    nameSpan.textContent = getModelLabel(id);
    item.appendChild(nameSpan);

    const statusSpan = document.createElement('span');
    if (isCurrent) { statusSpan.className = 'ai-model-status is-ok'; statusSpan.textContent = '✓ 当前'; }
    else if (configured) { statusSpan.className = 'ai-model-status is-muted'; statusSpan.textContent = '已配置'; }
    else { statusSpan.className = 'ai-model-status is-none'; statusSpan.textContent = '未配置'; }
    item.appendChild(statusSpan);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'ai-model-edit';
    editBtn.textContent = '⚙';
    editBtn.title = '编辑配置';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      aiModelPopup.hidden = true;
      openAISettings(id);
    });
    item.appendChild(editBtn);

    item.addEventListener('click', () => {
      aiModelPopup.hidden = true;
      if (configured) {
        aiConfig.current = id;
        saveAIConfig();
        updateSendState();
      } else {
        openAISettings(id);
      }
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
  if (aiModalVision) {
    aiModalVision.checked = (conf && typeof conf.vision === 'boolean') ? conf.vision : !!preset.vision;
  }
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

(async function bootstrap() {
  await loadContentAndConfig();
  applyI18n();
  applyTheme(loadSavedTheme());
  const draft = loadDraft();
  codeEl.value = draft || getExampleCode();
  setPreviewBg('checker');
  recordSnapshot(true);
  renderEditor();
  renderPreview();
  applySplit();
  updateUndoRedoMenu();
  loadAIConfig();
  updateSendState();
  if (!contentLoaded) {
    showToast('资源加载失败，部分功能受限（请确认 json可访问）');
  }
})();

let attrClipboard = null;
function isExcludedAttrForPaste(name) {
  const n = name.toLowerCase();
  if (n === 'id' || n === 'class') return true;
  if (n.startsWith('data-')) return true;
  if (n.startsWith('aria-')) return true;
  if (n === 'role') return true;
  if (n.startsWith('xmlns')) return true;
  if (n.startsWith('xml:')) return true;
  if (n.startsWith('xlink:')) return true;
  return false;
}
function copyElementAttrs(el) {
  if (!el) return;
  const attrs = {};
  Array.from(el.attributes).forEach(a => {
    if (isExcludedAttrForPaste(a.name)) return;
    attrs[a.name] = a.value;
  });
  const keys = Object.keys(attrs);
  if (keys.length === 0) {
    showToast(t('toast.noAttrsToCopy'));
    return;
  }
  attrClipboard = attrs;
  updatePasteButtonState();
  showToast(t('toast.copied', { count: keys.length }));
}

function pasteElementAttrs(el) {
  if (!attrClipboard || !selectedPath) return;
  const loc = findTagOffsetByPath(codeEl.value, selectedPath);
  if (!loc) { showToast(t('toast.noSourceLocate')); return; }

  const original = codeEl.value.slice(loc.start, loc.end);
  let patched = original;
  let applied = 0;

  Object.entries(attrClipboard).forEach(([name, value]) => {
    const before = patched;
    patched = patchAttrInTag(patched, name, value);
    if (patched !== before) applied++;
  });

  if (patched === original) {
    showToast(t('toast.attrsNoChange'));
    return;
  }

  codeEl.value = codeEl.value.slice(0, loc.start) + patched + codeEl.value.slice(loc.end);
  invalidateLineOffsets();
  renderEditor();
  schedulePreviewRender();
  saveDraftDebounced();
  recordSnapshot();

  suppressAttrRebuild = true;
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (attrPanelOpen && !canvasRootMode) rebuildAttrPanel();
  }, 120);

  showToast(t('toast.pasted', { count: applied }));
}

function updatePasteButtonState() {
  document.querySelectorAll('.attr-action-btn--paste').forEach(btn => {
    btn.disabled = !attrClipboard;
  });
}

let colorPopoverEl = null;
let colorPopoverOutsideClick = null;
let popoverContext = { targetPath: null, targetAttr: null };
function setPopoverContext(path, attr) {
  popoverContext = { targetPath: path ? [...path] : null, targetAttr: attr || null };
}
function getRecentColors() {
  try {
    const s = localStorage.getItem(RECENT_COLORS_KEY);
    const arr = s ? JSON.parse(s) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (_) { return []; }
}

function pushRecentColor(color) {
  if (!color) return;
  const norm = String(color).trim().toLowerCase();
  if (!/^#[0-9a-f]{3}$/.test(norm) && !/^#[0-9a-f]{6}$/.test(norm)) return;
  const list = getRecentColors().filter(c => c !== norm);
  list.unshift(norm);
  const trimmed = list.slice(0, RECENT_COLORS_MAX);
  try { localStorage.setItem(RECENT_COLORS_KEY, JSON.stringify(trimmed)); } catch (_) {}
}

function collectPaintRefs() {
  if (!currentSvg) return [];
  const result = [];
  currentSvg.querySelectorAll('linearGradient, radialGradient, pattern').forEach(g => {
    const id = g.getAttribute('id');
    if (id) result.push({ id, tag: g.localName });
  });
  return result;
}

function openColorPopover(anchorEl, currentValue, onSelect) {
  closeColorPopover();

  const pop = document.createElement('div');
  pop.className = 'color-popover';

  const presetColors = (CONFIG && CONFIG.presetColors) || [];
  if (presetColors.length > 0) {
    const presetsSec = document.createElement('div');
    presetsSec.className = 'color-popover__section';
    const presetsLabel = document.createElement('div');
    presetsLabel.className = 'color-popover__label';
    presetsLabel.textContent = t('color.preset');
    const presetsGrid = document.createElement('div');
    presetsGrid.className = 'color-popover__grid';
    presetColors.forEach(c => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'color-popover__swatch';
      sw.dataset.value = c;
      sw.style.background = c;
      sw.addEventListener('click', () => {
        onSelect(c);
        pushRecentColor(c);
        closeColorPopover();
      });
      presetsGrid.appendChild(sw);
    });
    presetsSec.appendChild(presetsLabel);
    presetsSec.appendChild(presetsGrid);
    pop.appendChild(presetsSec);
  }
  const recent = getRecentColors();
  if (recent.length > 0) {
    const recentSec = document.createElement('div');
    recentSec.className = 'color-popover__section';
    const recentLabel = document.createElement('div');
    recentLabel.className = 'color-popover__label';
    recentLabel.textContent = t('color.recent');
    const recentGrid = document.createElement('div');
    recentGrid.className = 'color-popover__grid';
    recent.forEach(c => {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'color-popover__swatch';
      sw.dataset.value = c;
      sw.style.background = c;
      sw.addEventListener('click', () => {
        onSelect(c);
        pushRecentColor(c);
        closeColorPopover();
      });
      recentGrid.appendChild(sw);
    });
    recentSec.appendChild(recentLabel);
    recentSec.appendChild(recentGrid);
    pop.appendChild(recentSec);
  }
  const refs = collectPaintRefs();
  if (refs.length > 0) {
    const refSec = document.createElement('div');
    refSec.className = 'color-popover__section';
    const refLabel = document.createElement('div');
    refLabel.className = 'color-popover__label';
    refLabel.textContent = t('color.reference');
    const refList = document.createElement('div');
    refList.className = 'color-popover__refs';
    refs.forEach(r => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'color-popover__ref';
      btn.textContent = `url(#${r.id})`;
      btn.addEventListener('click', () => {
        onSelect(`url(#${r.id})`);
        closeColorPopover();
      });
      refList.appendChild(btn);
    });
    refSec.appendChild(refLabel);
    refSec.appendChild(refList);
    pop.appendChild(refSec);
  }
  const kwSec = document.createElement('div');
  kwSec.className = 'color-popover__section';
  ['none', 'currentColor'].forEach(v => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-popover__action';
    btn.textContent = v;
    btn.addEventListener('click', () => {
      onSelect(v);
      closeColorPopover();
    });
    kwSec.appendChild(btn);
  });
  pop.appendChild(kwSec);
  const gradSec = document.createElement('div');
  gradSec.className = 'color-popover__section';
  [
    { key: 'color.newLinear', type: 'linear' },
    { key: 'color.newRadial', type: 'radial' }
  ].forEach(g => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-popover__action';
    btn.textContent = t(g.key);
    btn.addEventListener('click', () => {
      closeColorPopover();
      openGradientEditor({
        mode: 'create',
        type: g.type,
        targetPath: popoverContext.targetPath,
        targetAttr: popoverContext.targetAttr
      });
    });
    gradSec.appendChild(btn);
  });
  pop.appendChild(gradSec);
  document.body.appendChild(pop);
  const rect = anchorEl.getBoundingClientRect();
  const popRect = pop.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.left;
  if (left + popRect.width > vw - 8) left = vw - popRect.width - 8;
  if (left < 8) left = 8;
  let top = rect.bottom + 4;
  if (top + popRect.height > vh - 8) {
    top = rect.top - popRect.height - 4;
    if (top < 8) top = 8;
  }
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
  colorPopoverEl = pop;
  colorPopoverOutsideClick = (e) => {
    if (!pop.contains(e.target) && e.target !== anchorEl && !anchorEl.contains(e.target)) {
      closeColorPopover();
    }
  };
  setTimeout(() => {
    document.addEventListener('mousedown', colorPopoverOutsideClick, true);
  }, 0);
}

function closeColorPopover() {
  if (colorPopoverEl && colorPopoverEl.parentNode) {
    colorPopoverEl.parentNode.removeChild(colorPopoverEl);
  }
  colorPopoverEl = null;
  if (colorPopoverOutsideClick) {
    document.removeEventListener('mousedown', colorPopoverOutsideClick, true);
    colorPopoverOutsideClick = null;
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';
let gradientEditorMask = null;

function findGradientInSvg(svgRoot, id) {
  if (!svgRoot || !id) return null;
  const all = svgRoot.querySelectorAll('[id]');
  for (const node of all) {
    if (node.getAttribute('id') === id) return node;
  }
  return null;
}
function parseGradientStops(gEl) {
  const stops = [];
  Array.from(gEl.children).forEach(child => {
    if (child.localName !== 'stop') return;
    const offsetRaw = child.getAttribute('offset') || '0';
    let offset = offsetRaw.endsWith('%') ? parseFloat(offsetRaw) / 100 : parseFloat(offsetRaw);
    if (!isFinite(offset)) offset = 0;
    stops.push({
      offset,
      color: child.getAttribute('stop-color') || '#000000',
      opacity: child.hasAttribute('stop-opacity') ? parseFloat(child.getAttribute('stop-opacity')) : 1
    });
  });
  return stops;
}
function openGradientEditor(opts) {
  const mode = opts.mode || 'create';
  let type = opts.type || 'linear';
  let existingId = opts.existingId || '';
  let stops = [
    { offset: 0, color: '#000000', opacity: 1 },
    { offset: 1, color: '#ffffff', opacity: 1 }
  ];
  let attrs = {
    x1: '0%', y1: '0%', x2: '100%', y2: '0%',
    cx: '50%', cy: '50%', r: '50%',
    fx: '50%', fy: '50%',
    gradientUnits: 'objectBoundingBox',
    spreadMethod: 'pad',
    gradientTransform: ''
  };

  if (mode === 'edit' && existingId && currentSvg) {
    const gEl = findGradientInSvg(currentSvg, existingId);
    if (gEl) {
      type = gEl.localName === 'radialGradient' ? 'radial' : 'linear';
      const parsedStops = parseGradientStops(gEl);
      if (parsedStops.length > 0) stops = parsedStops;
      ['x1','y1','x2','y2','cx','cy','r','fx','fy','gradientUnits','spreadMethod','gradientTransform']
        .forEach(k => {
          const v = gEl.getAttribute(k);
          if (v != null) attrs[k] = v;
        });
    }
  }

  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal gradient-editor" role="dialog" aria-modal="true" aria-labelledby="gradientEditorTitle">
      <h3 id="gradientEditorTitle" class="modal__title">${mode === 'edit' ? t('gradientEditor.titleEdit') : t('gradientEditor.titleCreate')}</h3>
      <p class="modal__subtitle">${mode === 'edit' ? t('gradientEditor.subtitleEdit') : t('gradientEditor.subtitleCreate')}</p>

      <div class="gradient-editor__row">
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
          <input type="radio" name="gradType" value="linear" ${type === 'linear' ? 'checked' : ''}/> ${t('field.gradientLinear')}
        </label>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
          <input type="radio" name="gradType" value="radial" ${type === 'radial' ? 'checked' : ''}/> ${t('field.gradientRadial')}
        </label>
      </div>

      <div class="gradient-editor__preview"></div>

      <div class="modal__label" style="margin-bottom:4px;">${t('group.gradientStops')}</div>
      <div class="gradient-editor__stops"></div>
      <button type="button" class="gradient-editor__add-stop">${t('btn.addStop')}</button>

      <div class="gradient-editor__coords"></div>

      <div class="modal__field" style="margin-top:10px;">
        <label class="modal__label">${t('field.gradientUnits')}</label>
        <select class="modal__select" data-attr="gradientUnits">
          <option value="objectBoundingBox">objectBoundingBox</option>
          <option value="userSpaceOnUse">userSpaceOnUse</option>
        </select>
      </div>
      <div class="modal__field">
        <label class="modal__label">${t('field.spreadMethod')}</label>
        <select class="modal__select" data-attr="spreadMethod">
          <option value="pad">pad</option>
          <option value="reflect">reflect</option>
          <option value="repeat">repeat</option>
        </select>
      </div>
      <div class="modal__field">
        <label class="modal__label">${t('field.gradientTransform')}</label>
        <input class="modal__input" type="text" data-attr="gradientTransform" placeholder="${t('gradientEditor.previewPlaceholder')}" />
      </div>

      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="cancel">${t('btn.cancel')}</button>
        <button class="btn btn--primary" type="button" data-action="apply">${t('btn.apply')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(mask);

  const modal = mask.querySelector('.modal');
  const stopsEl = modal.querySelector('.gradient-editor__stops');
  const previewEl = modal.querySelector('.gradient-editor__preview');
  const coordsEl = modal.querySelector('.gradient-editor__coords');
  const gradTypeRadios = modal.querySelectorAll('input[name="gradType"]');
  const attrInputs = modal.querySelectorAll('[data-attr]');

  attrInputs.forEach(inp => {
    const k = inp.dataset.attr;
    if (attrs[k] != null) inp.value = attrs[k];
  });

  function renderPreview() {
    const sorted = [...stops].sort((a, b) => a.offset - b.offset);
    const stopsMarkup = sorted.map(s => {
      const op = s.opacity < 1 ? ` stop-opacity="${s.opacity}"` : '';
      return `<stop offset="${s.offset}" stop-color="${escapeAttr(s.color)}"${op}/>`;
    }).join('');
    let defs;
    if (type === 'linear') {
      defs = `<linearGradient id="prev-grad" x1="${escapeAttr(attrs.x1)}" y1="${escapeAttr(attrs.y1)}" x2="${escapeAttr(attrs.x2)}" y2="${escapeAttr(attrs.y2)}">${stopsMarkup}</linearGradient>`;
    } else {
      defs = `<radialGradient id="prev-grad" cx="${escapeAttr(attrs.cx)}" cy="${escapeAttr(attrs.cy)}" r="${escapeAttr(attrs.r)}" fx="${escapeAttr(attrs.fx)}" fy="${escapeAttr(attrs.fy)}">${stopsMarkup}</radialGradient>`;
    }
    previewEl.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20" preserveAspectRatio="none"><defs>${defs}</defs><rect width="100" height="20" fill="url(#prev-grad)"/></svg>`;
  }

  function renderCoords() {
    if (type === 'linear') {
      coordsEl.innerHTML = `
        <div class="gradient-editor__row">
          <div class="modal__field">
            <label class="modal__label">${t('field.startX')}</label>
            <input class="modal__input" type="text" data-coord="x1" value="${escapeAttr(attrs.x1)}"/>
          </div>
          <div class="modal__field">
            <label class="modal__label">${t('field.startY')}</label>
            <input class="modal__input" type="text" data-coord="y1" value="${escapeAttr(attrs.y1)}"/>
          </div>
        </div>
        <div class="gradient-editor__row">
          <div class="modal__field">
            <label class="modal__label">${t('field.endX')}</label>
            <input class="modal__input" type="text" data-coord="x2" value="${escapeAttr(attrs.x2)}"/>
          </div>
          <div class="modal__field">
            <label class="modal__label">${t('field.endY')}</label>
            <input class="modal__input" type="text" data-coord="y2" value="${escapeAttr(attrs.y2)}"/>
          </div>
        </div>
      `;
    } else {
      coordsEl.innerHTML = `
        <div class="gradient-editor__row">
          <div class="modal__field">
            <label class="modal__label">${t('field.centerX')}</label>
            <input class="modal__input" type="text" data-coord="cx" value="${escapeAttr(attrs.cx)}"/>
          </div>
          <div class="modal__field">
            <label class="modal__label">${t('field.centerY')}</label>
            <input class="modal__input" type="text" data-coord="cy" value="${escapeAttr(attrs.cy)}"/>
          </div>
        </div>
        <div class="gradient-editor__row">
          <div class="modal__field">
            <label class="modal__label">${t('field.radius')}</label>
            <input class="modal__input" type="text" data-coord="r" value="${escapeAttr(attrs.r)}"/>
          </div>
          <div class="modal__field">
            <label class="modal__label">${t('field.focusX')}</label>
            <input class="modal__input" type="text" data-coord="fx" value="${escapeAttr(attrs.fx)}"/>
          </div>
          <div class="modal__field">
            <label class="modal__label">${t('field.focusY')}</label>
            <input class="modal__input" type="text" data-coord="fy" value="${escapeAttr(attrs.fy)}"/>
          </div>
        </div>
      `;
    }
    coordsEl.querySelectorAll('[data-coord]').forEach(inp => {
      inp.addEventListener('input', () => {
        attrs[inp.dataset.coord] = inp.value;
        renderPreview();
      });
    });
  }
  function renderStops() {
    stopsEl.innerHTML = '';
    stops.forEach((stop, i) => {
      const row = document.createElement('div');
      row.className = 'gradient-editor__stop';

      const offInput = document.createElement('input');
      offInput.type = 'number';
      offInput.min = '0'; offInput.max = '1'; offInput.step = '0.01';
      offInput.value = String(stop.offset);
      offInput.title = t('field.offset');
      offInput.addEventListener('input', () => {
        const v = parseFloat(offInput.value);
        stops[i].offset = isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
        renderPreview();
      });

      const colInput = document.createElement('input');
      colInput.type = 'color';
      colInput.value = /^#[0-9a-f]{6}$/i.test(stop.color) ? stop.color : '#000000';
      colInput.addEventListener('input', () => {
        stops[i].color = colInput.value;
        renderPreview();
      });

      const opInput = document.createElement('input');
      opInput.type = 'number';
      opInput.min = '0'; opInput.max = '1'; opInput.step = '0.1';
      opInput.value = String(stop.opacity);
      opInput.style.width = '52px';
      opInput.title = t('field.stopOpacity');
      opInput.addEventListener('input', () => {
        const v = parseFloat(opInput.value);
        stops[i].opacity = isFinite(v) ? Math.max(0, Math.min(1, v)) : 1;
        renderPreview();
      });

      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'gradient-editor__stop-remove';
      rmBtn.textContent = '−';
      rmBtn.title = t('field.removeStop');
      rmBtn.disabled = stops.length <= 2;
      rmBtn.addEventListener('click', () => {
        if (stops.length <= 2) return;
        stops.splice(i, 1);
        renderStops();
        renderPreview();
      });
      row.appendChild(offInput);
      row.appendChild(colInput);
      row.appendChild(opInput);
      row.appendChild(rmBtn);
      stopsEl.appendChild(row);
    });
  }

  function renderAll() { renderStops(); renderCoords(); renderPreview(); }
  renderAll();

  gradTypeRadios.forEach(r => {
    r.addEventListener('change', () => {
      if (!r.checked) return;
      type = r.value;
      renderCoords();
      renderPreview();
    });
  });

  attrInputs.forEach(inp => {
    const handler = () => {
      attrs[inp.dataset.attr] = inp.value;
      renderPreview();
    };
    inp.addEventListener('input', handler);
    inp.addEventListener('change', handler);
  });

  modal.querySelector('.gradient-editor__add-stop').addEventListener('click', () => {
    const last = stops[stops.length - 1];
    const prev = stops.length >= 2 ? stops[stops.length - 2] : { offset: 0 };
    const newOffset = Math.min(1, Math.max(0, (last.offset + prev.offset) / 2 + 0.1));
    stops.push({ offset: newOffset, color: last.color, opacity: last.opacity });
    renderStops();
    renderPreview();
  });

  function close() {
    if (mask.parentNode) mask.parentNode.removeChild(mask);
    gradientEditorMask = null;
  }

  modal.querySelector('[data-action="cancel"]').addEventListener('click', close);
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });

  modal.querySelector('[data-action="apply"]').addEventListener('click', () => {
    applyGradient({
      mode, type,
      existingId: opts.existingId,
      stops, attrs,
      targetPath: opts.targetPath,
      targetAttr: opts.targetAttr
    });
    close();
  });

  gradientEditorMask = mask;
}

function applyGradient(opts) {
  const { mode, type, existingId, stops, attrs, targetPath, targetAttr } = opts;

  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('gradientEditor.parseFailed', { msg: err.message || '' })); return; }

  let targetId = existingId;
  if (mode === 'create') {
    targetId = 'grad-' + Math.random().toString(36).slice(2, 8);
    if (targetPath && targetAttr) {
      const targetEl = resolvePath(svgRoot, targetPath);
      if (targetEl) targetEl.setAttribute(targetAttr, `url(#${targetId})`);
    }
  }

  let gradientEl = mode === 'edit' ? findGradientInSvg(svgRoot, targetId) : null;
  if (!gradientEl) {
    gradientEl = document.createElementNS(SVG_NS, type === 'linear' ? 'linearGradient' : 'radialGradient');
    gradientEl.setAttribute('id', targetId);
    let defs = null;
    for (let i = 0; i < svgRoot.children.length; i++) {
      if (svgRoot.children[i].localName === 'defs') { defs = svgRoot.children[i]; break; }
    }
    if (!defs) {
      defs = document.createElementNS(SVG_NS, 'defs');
      svgRoot.insertBefore(defs, svgRoot.firstChild);
    }
    defs.appendChild(gradientEl);
  }

  Array.from(gradientEl.attributes).forEach(a => gradientEl.removeAttribute(a.name));
  while (gradientEl.firstChild) gradientEl.removeChild(gradientEl.firstChild);

  gradientEl.setAttribute('id', targetId);
  if (type === 'linear') {
    gradientEl.setAttribute('x1', attrs.x1);
    gradientEl.setAttribute('y1', attrs.y1);
    gradientEl.setAttribute('x2', attrs.x2);
    gradientEl.setAttribute('y2', attrs.y2);
  } else {
    gradientEl.setAttribute('cx', attrs.cx);
    gradientEl.setAttribute('cy', attrs.cy);
    gradientEl.setAttribute('r', attrs.r);
    gradientEl.setAttribute('fx', attrs.fx);
    gradientEl.setAttribute('fy', attrs.fy);
  }
  if (attrs.gradientUnits) gradientEl.setAttribute('gradientUnits', attrs.gradientUnits);
  if (attrs.spreadMethod) gradientEl.setAttribute('spreadMethod', attrs.spreadMethod);
  if (attrs.gradientTransform) gradientEl.setAttribute('gradientTransform', attrs.gradientTransform);

  const sortedStops = [...stops].sort((a, b) => a.offset - b.offset);
  sortedStops.forEach(s => {
    const stop = document.createElementNS(SVG_NS, 'stop');
    stop.setAttribute('offset', String(s.offset));
    stop.setAttribute('stop-color', s.color);
    if (s.opacity < 1) stop.setAttribute('stop-opacity', String(s.opacity));
    gradientEl.appendChild(stop);
  });

  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (attrPanelOpen && !canvasRootMode && selectedPath) rebuildAttrPanel();
  }, 120);

  showToast(mode === 'edit' ? t('gradientEditor.updated') : t('gradientEditor.created'));
}

let filterEditorMask = null;
function getFilterPrimDef(type) {
  const fp = CONFIG && CONFIG.filterPrimitives;
  if (!fp || !fp.defs) return null;
  return fp.defs[type] || null;
}
function getFilterPrimOrder() {
  const fp = CONFIG && CONFIG.filterPrimitives;
  return (fp && fp.order) || [];
}
function createDefaultPrimAttrs(type) {
  const def = getFilterPrimDef(type);
  if (!def) return {};
  const attrs = {};
  (def.fields || []).forEach(f => {
    attrs[f.name] = String(f.default != null ? f.default : '');
  });
  return attrs;
}
function parseFilterPrimitives(filterEl) {
  const result = [];
  Array.from(filterEl.children).forEach(child => {
    const type = child.localName;
    if (type === 'feMerge') {
      const inputs = [];
      Array.from(child.children).forEach(c => {
        if (c.localName === 'feMergeNode') inputs.push(c.getAttribute('in') || '');
      });
      result.push({ type, attrs: { inputs: inputs.join(', ') } });
    } else {
      const attrs = {};
      Array.from(child.attributes).forEach(a => { attrs[a.name] = a.value; });
      result.push({ type, attrs });
    }
  });
  return result;
}
function primitiveToMarkup(prim) {
  const { type, attrs } = prim;
  const localEsc = (v) => String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  if (type === 'feMerge') {
    const inputs = String(attrs.inputs || '').split(',').map(s => s.trim()).filter(Boolean);
    if (inputs.length === 0) inputs.push('SourceGraphic');
    const nodes = inputs.map(i => `<feMergeNode in="${localEsc(i)}"/>`).join('');
    return `<feMerge>${nodes}</feMerge>`;
  }
  const attrStr = Object.entries(attrs)
    .filter(([k, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}="${localEsc(v)}"`).join(' ');
  return attrStr ? `<${type} ${attrStr}/>` : `<${type}/>`;
}
function buildFilterSvg(prims, filterAttrs) {
  const x  = filterAttrs.x || '-10%';
  const y  = filterAttrs.y || '-10%';
  const w  = filterAttrs.width || '120%';
  const h  = filterAttrs.height || '120%';
  const units = filterAttrs.filterUnits || 'objectBoundingBox';
  const primsMarkup = prims.map(primitiveToMarkup).join('');
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet">
      <defs>
        <filter id="prev-filter" x="${x}" y="${y}" width="${w}" height="${h}" filterUnits="${units}">
          ${primsMarkup || '<feGaussianBlur stdDeviation="3"/>'}
        </filter>
      </defs>
      <rect x="70" y="30" width="60" height="40" fill="#3b82f6" rx="6" filter="url(#prev-filter)"/>
      <text x="100" y="55" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="#ffffff" filter="url(#prev-filter)">${t('filterEditor.previewText')}</text>
    </svg>
  `;
}
function openFilterEditor(opts) {
  const mode = opts.mode || 'create';
  let existingId = opts.existingId || '';
  let prims = [];
  let filterAttrs = {
    x: '-10%', y: '-10%', width: '120%', height: '120%',
    filterUnits: 'objectBoundingBox'
  };

  if (mode === 'edit' && existingId && currentSvg) {
    const gEl = findGradientInSvg(currentSvg, existingId);
    if (gEl && gEl.localName === 'filter') {
      prims = parseFilterPrimitives(gEl);
      ['x','y','width','height','filterUnits'].forEach(k => {
        const v = gEl.getAttribute(k);
        if (v != null) filterAttrs[k] = v;
      });
    }
  }
  if (prims.length === 0 && mode === 'create') {
    const firstType = getFilterPrimOrder()[0];
    if (firstType) {
      prims = [{ type: firstType, attrs: createDefaultPrimAttrs(firstType) }];
    }
  }
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal filter-editor" role="dialog" aria-modal="true" aria-labelledby="filterEditorTitle">
      <h3 id="filterEditorTitle" class="modal__title">${mode === 'edit' ? t('filterEditor.titleEdit') : t('filterEditor.titleCreate')}</h3>
      <p class="modal__subtitle">${mode === 'edit' ? t('filterEditor.subtitleEdit') : t('filterEditor.subtitleCreate')}</p>

      <div class="filter-editor__preview"></div>

      <div class="modal__label" style="margin-bottom:4px;">${t('group.filterPrimitives')}</div>
      <div class="filter-editor__prims"></div>
      <button type="button" class="filter-editor__add">${t('filterEditor.addPrim')}</button>

      <div class="modal__label" style="margin-top:14px;margin-bottom:4px;">${t('group.filterRegion')}</div>
      <div class="filter-editor__region">
        <div class="modal__field">
          <label class="modal__label">${t('field.filterRegionX')}</label>
          <input class="modal__input" type="text" data-region="x" value="${escapeAttr(filterAttrs.x)}"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">${t('field.filterRegionY')}</label>
          <input class="modal__input" type="text" data-region="y" value="${escapeAttr(filterAttrs.y)}"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">${t('field.filterRegionW')}</label>
          <input class="modal__input" type="text" data-region="width" value="${escapeAttr(filterAttrs.width)}"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">${t('field.filterRegionH')}</label>
          <input class="modal__input" type="text" data-region="height" value="${escapeAttr(filterAttrs.height)}"/>
        </div>
      </div>

      <div class="modal__field" style="margin-top:10px;">
        <label class="modal__label">${t('field.filterUnits')}</label>
        <select class="modal__select" data-region="filterUnits">
          <option value="objectBoundingBox">objectBoundingBox</option>
          <option value="userSpaceOnUse">userSpaceOnUse</option>
        </select>
      </div>

      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="cancel">${t('btn.cancel')}</button>
        <button class="btn btn--primary" type="button" data-action="apply">${t('btn.applyFilter')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(mask);
  let _releaseFilterTrap = trapFocusIn(mask);
  const modal = mask.querySelector('.modal');
  const previewEl = modal.querySelector('.filter-editor__preview');
  const primsEl = modal.querySelector('.filter-editor__prims');
  function renderPreview() { previewEl.innerHTML = buildFilterSvg(prims, filterAttrs); }

  function renderPrims() {
    primsEl.innerHTML = '';
    if (prims.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'filter-editor__prims-empty';
      empty.textContent = t('filterEditor.primsEmpty');
      primsEl.appendChild(empty);
      return;
    }
    prims.forEach((prim, i) => {
      const card = document.createElement('div');
      card.className = 'filter-editor__prim';

      const header = document.createElement('div');
      header.className = 'filter-editor__prim-header';
      const title = document.createElement('span');
      title.className = 'filter-editor__prim-title';
      const def = getFilterPrimDef(prim.type);
      const primLabel = t('filterPrim.' + prim.type);
      title.textContent = `${i + 1}. ${prim.type}${def ? ' · ' + primLabel : ''}`;
      const rmBtn = document.createElement('button');
      rmBtn.type = 'button';
      rmBtn.className = 'filter-editor__prim-remove';
      rmBtn.textContent = '×';
      rmBtn.title = t('filterEditor.removePrim');
      rmBtn.addEventListener('click', () => {
        prims.splice(i, 1);
        renderPrims();
        renderPreview();
      });
      header.appendChild(title);
      header.appendChild(rmBtn);
      card.appendChild(header);

      if (def && def.fields) {
        const fields = document.createElement('div');
        fields.className = 'filter-editor__prim-fields';
        def.fields.forEach(f => {
          const wrap = document.createElement('div');
          wrap.className = 'filter-editor__prim-field' + (f.full ? ' filter-editor__prim-field--full' : '');
          const label = document.createElement('label');
          label.textContent = f.labelKey ? t(f.labelKey) : resolveAttrLabel({ name: f.name }, null);
          label.title = f.name;
          wrap.appendChild(label);

          let input;
          if (f.type === 'select') {
            input = document.createElement('select');
            f.options.forEach(opt => {
              const o = document.createElement('option');
              o.value = opt; o.textContent = opt;
              input.appendChild(o);
            });
            input.value = prim.attrs[f.name] != null ? prim.attrs[f.name] : f.default;
          } else if (f.type === 'color') {
            input = document.createElement('input');
            input.type = 'color';
            input.value = /^#[0-9a-f]{6}$/i.test(prim.attrs[f.name] || '') ? prim.attrs[f.name] : (f.default || '#000000');
          } else {
            input = document.createElement('input');
            input.type = f.type === 'number' ? 'number' : 'text';
            input.value = prim.attrs[f.name] != null ? prim.attrs[f.name] : f.default;
            if (f.step != null) input.step = f.step;
            if (f.placeholder) input.placeholder = f.placeholder;
          }
          const ev = f.type === 'select' || f.type === 'color' ? 'change' : 'input';
          input.addEventListener(ev, () => {
            prim.attrs[f.name] = input.value;
            renderPreview();
          });
          wrap.appendChild(input);
          fields.appendChild(wrap);
        });
        card.appendChild(fields);
      }
      primsEl.appendChild(card);
    });
  }

  renderPrims();
  renderPreview();
  modal.querySelectorAll('[data-region]').forEach(inp => {
    const k = inp.dataset.region;
    const ev = inp.tagName === 'SELECT' ? 'change' : 'input';
    inp.addEventListener(ev, () => {
      filterAttrs[k] = inp.value;
      renderPreview();
    });
  });
  modal.querySelector('.filter-editor__add').addEventListener('click', (e) => {
    e.stopPropagation();
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const menu = document.createElement('div');
    menu.className = 'attr-anim-menu';
    getFilterPrimOrder().forEach(type => {
      const item = document.createElement('button');
      item.type = 'button';
      item.textContent = `${type} · ${t('filterPrim.' + type)}`;
      item.addEventListener('click', () => {
        prims.push({ type, attrs: createDefaultPrimAttrs(type) });
        if (menu.parentNode) menu.parentNode.removeChild(menu);
        renderPrims();
        renderPreview();
      });
      menu.appendChild(item);
    });
    document.body.appendChild(menu);
    menu.style.position = 'fixed';
    menu.style.zIndex = '300';
    menu.style.maxHeight = '260px';
    let top = rect.bottom + 4;
    const mh = menu.offsetHeight;
    if (top + mh > window.innerHeight - 8) top = Math.max(8, rect.top - mh - 4);
    menu.style.top = top + 'px';
    menu.style.left = rect.left + 'px';

    const outside = (ev) => {
      if (!menu.contains(ev.target) && ev.target !== btn) {
        if (menu.parentNode) menu.parentNode.removeChild(menu);
        document.removeEventListener('mousedown', outside, true);
      }
    };
    setTimeout(() => document.addEventListener('mousedown', outside, true), 0);
  });

  function close() {
    if (_releaseFilterTrap) { _releaseFilterTrap(); _releaseFilterTrap = null; }
    if (mask.parentNode) mask.parentNode.removeChild(mask);
    filterEditorMask = null;
  }
  modal.querySelector('[data-action="cancel"]').addEventListener('click', close);
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });

  modal.querySelector('[data-action="apply"]').addEventListener('click', () => {
    applyFilter({ mode, existingId: opts.existingId, prims, filterAttrs, targetPath: opts.targetPath, targetAttr: opts.targetAttr });
    close();
  });

  filterEditorMask = mask;
}

function applyFilter(opts) {
  const { mode, existingId, prims, filterAttrs, targetPath, targetAttr } = opts;

  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('filterEditor.parseFailed', { msg: err.message || '' })); return; }

  let targetId = existingId;
  if (mode === 'create') {
    targetId = 'filter-' + Math.random().toString(36).slice(2, 8);
    if (targetPath && targetAttr) {
      const targetEl = resolvePath(svgRoot, targetPath);
      if (targetEl) targetEl.setAttribute(targetAttr, `url(#${targetId})`);
    }
  }

  let filterEl = mode === 'edit' ? findGradientInSvg(svgRoot, targetId) : null;
  if (!filterEl || filterEl.localName !== 'filter') {
    filterEl = document.createElementNS(SVG_NS, 'filter');
    filterEl.setAttribute('id', targetId);
    let defs = null;
    for (let i = 0; i < svgRoot.children.length; i++) {
      if (svgRoot.children[i].localName === 'defs') { defs = svgRoot.children[i]; break; }
    }
    if (!defs) {
      defs = document.createElementNS(SVG_NS, 'defs');
      svgRoot.insertBefore(defs, svgRoot.firstChild);
    }
    defs.appendChild(filterEl);
  }
Array.from(filterEl.attributes).forEach(a => filterEl.removeAttribute(a.name));
  while (filterEl.firstChild) filterEl.removeChild(filterEl.firstChild);

  filterEl.setAttribute('id', targetId);
  filterEl.setAttribute('x', filterAttrs.x || '-10%');
  filterEl.setAttribute('y', filterAttrs.y || '-10%');
  filterEl.setAttribute('width', filterAttrs.width || '120%');
  filterEl.setAttribute('height', filterAttrs.height || '120%');
  filterEl.setAttribute('filterUnits', filterAttrs.filterUnits || 'objectBoundingBox');

  const primsMarkup = prims.map(primitiveToMarkup).join('');
  const tmpDoc = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${primsMarkup}</svg>`, 'image/svg+xml'
  );
  Array.from(tmpDoc.documentElement.childNodes).forEach(node => {
    if (node.nodeType === 1) filterEl.appendChild(document.importNode(node, true));
  });

  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (attrPanelOpen && !canvasRootMode && selectedPath) rebuildAttrPanel();
  }, 120);

  showToast(mode === 'edit' ? t('filterEditor.updated') : t('filterEditor.created'));
}

let filterPickerEl = null;
function openFilterPicker(anchorEl, targetPath, attrName) {
  closeFilterPicker();
  const menu = document.createElement('div');
  menu.className = 'attr-anim-menu';
  const targetEl = currentSvg ? resolvePath(currentSvg, targetPath) : null;
  const curVal = targetEl ? (targetEl.getAttribute(attrName) || '') : '';
  const mCur = curVal.match(/url\(#([^)]+)\)/);
  const curId = mCur ? mCur[1] : '';
  if (curId && currentSvg && findGradientInSvg(currentSvg, curId)) {
    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.textContent = t('attrPanel.editFilter') || '编辑当前滤镜…';
    editBtn.addEventListener('click', () => {
      closeFilterPicker();
      openFilterEditor({ mode: 'edit', existingId: curId });
    });
    menu.appendChild(editBtn);
    const sep0 = document.createElement('div');
    sep0.className = 'dropdown__sep';
    menu.appendChild(sep0);
  }

  const order = (CONFIG.filterPresets && CONFIG.filterPresets.order) || [];
  order.forEach(id => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t('filterPreset.' + id);
    btn.addEventListener('click', () => {
      closeFilterPicker();
      applyFilterPreset(id, targetPath, attrName);
    });
    menu.appendChild(btn);
  });
  const sep = document.createElement('div');
  sep.className = 'dropdown__sep';
  menu.appendChild(sep);
  const customBtn = document.createElement('button');
  customBtn.type = 'button';
  customBtn.textContent = t('filterEditor.titleCreate');
  customBtn.addEventListener('click', () => {
    closeFilterPicker();
    openFilterEditor({ mode: 'create', targetPath, targetAttr: attrName });
  });
  menu.appendChild(customBtn);

  document.body.appendChild(menu);
  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.right - menuRect.width;
  if (left < 8) left = 8;
  if (left + menuRect.width > vw - 8) left = vw - menuRect.width - 8;
  let top = rect.bottom + 4;
  if (top + menuRect.height > vh - 8) top = Math.max(8, rect.top - menuRect.height - 4);
  menu.style.position = 'fixed';
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  menu.style.zIndex = '250';
  filterPickerEl = menu;

  const outside = (e) => {
    if (!menu.contains(e.target) && e.target !== anchorEl && !anchorEl.contains(e.target)) {
      closeFilterPicker();
      document.removeEventListener('mousedown', outside, true);
    }
  };
  setTimeout(() => document.addEventListener('mousedown', outside, true), 0);
}
function closeFilterPicker() {
  if (filterPickerEl && filterPickerEl.parentNode) {
    filterPickerEl.parentNode.removeChild(filterPickerEl);
  }
  filterPickerEl = null;
}
function applyFilterPreset(presetId, targetPath, attrName) {
  const preset = CONFIG.filterPresets && CONFIG.filterPresets.builders
    ? CONFIG.filterPresets.builders[presetId] : null;
  if (!preset) return;
  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }
  const targetEl = resolvePath(svgRoot, targetPath);
  if (!targetEl) { showToast(t('toast.noSourceLocate')); return; }

  const filterId = 'filter-' + Math.random().toString(36).slice(2, 8);
  const filterEl = document.createElementNS(SVG_NS, 'filter');
  filterEl.setAttribute('id', filterId);
  filterEl.setAttribute('x', '-10%');
  filterEl.setAttribute('y', '-10%');
  filterEl.setAttribute('width', '120%');
  filterEl.setAttribute('height', '120%');
  filterEl.setAttribute('filterUnits', 'objectBoundingBox');
  preset.prims.forEach(prim => {
    const primEl = document.createElementNS(SVG_NS, prim.type);
    Object.entries(prim.attrs || {}).forEach(([k, v]) => {
      primEl.setAttribute(k, v);
    });
    filterEl.appendChild(primEl);
  });

  let defs = null;
  for (let i = 0; i < svgRoot.children.length; i++) {
    if (svgRoot.children[i].localName === 'defs') { defs = svgRoot.children[i]; break; }
  }
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs');
    svgRoot.insertBefore(defs, svgRoot.firstChild);
  }
  defs.appendChild(filterEl);
  targetEl.setAttribute(attrName, `url(#${filterId})`);

  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (attrPanelOpen && !canvasRootMode) rebuildAttrPanel();
  }, 120);
  showToast(t('filterPreset.applied', { label: t('filterPreset.' + presetId) }));
}

let markerPickerEl = null;
function getMarkerPresetIds() {
  const mp = CONFIG && CONFIG.markerPresets;
  return (mp && mp.order) || [];
}
function getMarkerPresetDef(id) {
  const mp = CONFIG && CONFIG.markerPresets;
  if (!mp || !mp.defs) return null;
  return mp.defs[id] || null;
}
function getMarkerSourceColor(el) {
  if (!el) return '#000000';
  const stroke = el.getAttribute('stroke');
  if (stroke && stroke !== 'none' && !/^url\(/.test(stroke)) {
    if (/^#[0-9a-f]{3,8}$/i.test(stroke) || /^rgb/i.test(stroke)) return stroke;
  }
  const fill = el.getAttribute('fill');
  if (fill && fill !== 'none' && !/^url\(/.test(fill)) {
    if (/^#[0-9a-f]{3,8}$/i.test(fill) || /^rgb/i.test(fill)) return fill;
  }
  return '#000000';
}

function openMarkerPicker(anchorEl, targetPath, attrName) {
  closeMarkerPicker();
  const menu = document.createElement('div');
  menu.className = 'attr-anim-menu';

  getMarkerPresetIds().forEach(id => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t('marker.' + id);
    btn.addEventListener('click', () => {
      closeMarkerPicker();
      createMarkerPreset(id, targetPath, attrName);
    });
    menu.appendChild(btn);
  });

  const sep = document.createElement('div');
  sep.className = 'dropdown__sep';
  menu.appendChild(sep);

  const customBtn = document.createElement('button');
  customBtn.type = 'button';
  customBtn.textContent = t('marker.custom');
  customBtn.addEventListener('click', () => {
    closeMarkerPicker();
    openMarkerCustomDialog(targetPath, attrName);
  });
  menu.appendChild(customBtn);

  document.body.appendChild(menu);

  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.right - menuRect.width;
  if (left < 8) left = 8;
  if (left + menuRect.width > vw - 8) left = vw - menuRect.width - 8;
  let top = rect.bottom + 4;
  if (top + menuRect.height > vh - 8) top = Math.max(8, rect.top - menuRect.height - 4);
  menu.style.position = 'fixed';
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  menu.style.zIndex = '250';

  markerPickerEl = menu;

  const outside = (e) => {
    if (!menu.contains(e.target) && e.target !== anchorEl && !anchorEl.contains(e.target)) {
      closeMarkerPicker();
      document.removeEventListener('mousedown', outside, true);
    }
  };
  setTimeout(() => document.addEventListener('mousedown', outside, true), 0);
}

function closeMarkerPicker() {
  if (markerPickerEl && markerPickerEl.parentNode) {
    markerPickerEl.parentNode.removeChild(markerPickerEl);
  }
  markerPickerEl = null;
}
function mountMarkerIntoSvg(svgRoot, targetEl, attrName, markerEl) {
  let defs = null;
  for (let i = 0; i < svgRoot.children.length; i++) {
    if (svgRoot.children[i].localName === 'defs') { defs = svgRoot.children[i]; break; }
  }
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'defs');
    svgRoot.insertBefore(defs, svgRoot.firstChild);
  }
  defs.appendChild(markerEl);
  targetEl.setAttribute(attrName, `url(#${markerEl.getAttribute('id')})`);
}

function commitMarkerSvg(svgRoot, toastMsg) {
  codeEl.value = serializeSVG(svgRoot);
  invalidateLineOffsets();
  suppressAttrRebuild = true;
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  setTimeout(() => {
    suppressAttrRebuild = false;
    if (attrPanelOpen && !canvasRootMode) rebuildAttrPanel();
  }, 120);
  showToast(toastMsg);
}
function buildMarkerInnerContent(markupTemplate, color) {
  const coloredMarkup = String(markupTemplate || '').replace(/\{color\}/g, color);
  const tmp = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${coloredMarkup}</svg>`, 'image/svg+xml'
  );
  return Array.from(tmp.documentElement.childNodes)
    .filter(node => node.nodeType === 1);
}

function createMarkerPreset(presetId, targetPath, attrName) {
  const preset = getMarkerPresetDef(presetId);
  if (!preset) {
    console.warn('[marker] unknown preset:', presetId);
    return;
  }

  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }

  const targetEl = resolvePath(svgRoot, targetPath);
  if (!targetEl) { showToast(t('toast.noSourceLocate')); return; }

  const color = getMarkerSourceColor(targetEl);
  const markerId = 'marker-' + Math.random().toString(36).slice(2, 8);

  const markerEl = document.createElementNS(SVG_NS, 'marker');
  markerEl.setAttribute('id', markerId);
  markerEl.setAttribute('viewBox', preset.viewBox || '0 0 10 10');
  markerEl.setAttribute('refX', String(preset.refX != null ? preset.refX : 5));
  markerEl.setAttribute('refY', String(preset.refY != null ? preset.refY : 5));
  markerEl.setAttribute('markerWidth', String(preset.size || 10));
  markerEl.setAttribute('markerHeight', String(preset.size || 10));
  markerEl.setAttribute('orient', 'auto');
  markerEl.setAttribute('markerUnits', 'strokeWidth');

  buildMarkerInnerContent(preset.markup, color).forEach(node => {
    markerEl.appendChild(document.importNode(node, true));
  });

  mountMarkerIntoSvg(svgRoot, targetEl, attrName, markerEl);
  commitMarkerSvg(svgRoot, t('marker.added', { label: t('marker.' + presetId) }));
}
function buildCustomShapeMarkup(shape, vbW, vbH) {
  const cx = vbW / 2, cy = vbH / 2;
  if (shape === 'triangle') return `<path d="M0,0 L${vbW},${cy} L0,${vbH} z" fill="{color}"/>`;
  if (shape === 'circle') {
    const r = Math.min(vbW, vbH) * 0.4;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="{color}"/>`;
  }
  if (shape === 'vee') {
    return `<path d="M${vbW * 0.2},${vbH * 0.2} L${vbW * 0.8},${cy} L${vbW * 0.2},${vbH * 0.8}" fill="none" stroke="{color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<rect x="0" y="0" width="${vbW}" height="${vbH}" fill="{color}"/>`;
}
function openMarkerCustomDialog(targetPath, attrName) {
  const mask = document.createElement('div');
  mask.className = 'modal-mask';
  mask.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="markerCustomTitle" style="max-width:400px;">
      <h3 id="markerCustomTitle" class="modal__title">${t('marker.customTitle')}</h3>
      <p class="modal__subtitle">${t('marker.customSubtitle')}</p>

      <div class="modal__field" style="margin-bottom:10px;">
        <label class="modal__label">${t('marker.shape')}</label>
        <select class="modal__select" data-field="shape">
          <option value="triangle">${t('marker.shapeTriangle')}</option>
          <option value="circle">${t('marker.shapeCircle')}</option>
          <option value="vee">${t('marker.shapeVee')}</option>
          <option value="rect">${t('marker.shapeRect')}</option>
        </select>
      </div>
      <div class="modal__row">
        <div class="modal__field">
          <label class="modal__label">${t('marker.viewBoxW')}</label>
          <input class="modal__input" type="number" data-field="vbW" min="1" step="1" value="10"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">${t('marker.viewBoxH')}</label>
          <input class="modal__input" type="number" data-field="vbH" min="1" step="1" value="10"/>
        </div>
      </div>
      <div class="modal__row">
        <div class="modal__field">
          <label class="modal__label">${t('marker.markerWidth')}</label>
          <input class="modal__input" type="number" data-field="mW" min="1" step="1" value="10"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">${t('marker.markerHeight')}</label>
          <input class="modal__input" type="number" data-field="mH" min="1" step="1" value="10"/>
        </div>
      </div>
      <div class="modal__row">
        <div class="modal__field">
          <label class="modal__label">refX</label>
          <input class="modal__input" type="number" data-field="refX" step="1" value="10"/>
        </div>
        <div class="modal__field">
          <label class="modal__label">refY</label>
          <input class="modal__input" type="number" data-field="refY" step="1" value="5"/>
        </div>
      </div>
      <div class="modal__field" style="margin-bottom:10px;">
        <label class="modal__label">${t('marker.orient')}</label>
        <select class="modal__select" data-field="orient">
          <option value="auto">${t('marker.orientAuto')}</option>
          <option value="auto-start-reverse">${t('marker.orientAutoStartReverse')}</option>
          <option value="angle">${t('marker.orientAngle')}</option>
        </select>
      </div>
      <div class="modal__field" style="margin-bottom:10px;">
        <label class="modal__label">${t('marker.orientAngleLabel')}</label>
        <input class="modal__input" type="number" data-field="orientAngle" step="1" value="0"/>
      </div>

      <div class="modal__actions">
        <button class="btn btn--ghost" type="button" data-action="cancel">${t('btn.cancel')}</button>
        <button class="btn btn--primary" type="button" data-action="apply">${t('btn.apply')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(mask);
  let _releaseMarkerTrap = trapFocusIn(mask);

  const modal = mask.querySelector('.modal');
  const fields = {};
  modal.querySelectorAll('[data-field]').forEach(inp => { fields[inp.dataset.field] = inp; });

  function close() {
    if (_releaseMarkerTrap) { _releaseMarkerTrap(); _releaseMarkerTrap = null; }
    if (mask.parentNode) mask.parentNode.removeChild(mask);
  }
  modal.querySelector('[data-action="cancel"]').addEventListener('click', close);
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });

  modal.querySelector('[data-action="apply"]').addEventListener('click', () => {
    const shape = fields.shape.value;
    const vbW = Math.max(1, parseFloat(fields.vbW.value) || 10);
    const vbH = Math.max(1, parseFloat(fields.vbH.value) || 10);
    const mW = Math.max(1, parseFloat(fields.mW.value) || 10);
    const mH = Math.max(1, parseFloat(fields.mH.value) || 10);
    const refX = parseFloat(fields.refX.value) || 0;
    const refY = parseFloat(fields.refY.value) || 0;
    const orientVal = fields.orient.value;
    const orientAngle = parseFloat(fields.orientAngle.value) || 0;
    const orient = orientVal === 'angle' ? String(orientAngle) : orientVal;

    applyCustomMarker({ targetPath, attrName, shape, vbW, vbH, mW, mH, refX, refY, orient });
    close();
  });
}
function applyCustomMarker(opts) {
  const { targetPath, attrName, shape, vbW, vbH, mW, mH, refX, refY, orient } = opts;
  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }

  const targetEl = resolvePath(svgRoot, targetPath);
  if (!targetEl) { showToast(t('toast.noSourceLocate')); return; }

  const color = getMarkerSourceColor(targetEl);
  const markerId = 'marker-' + Math.random().toString(36).slice(2, 8);

  const markerEl = document.createElementNS(SVG_NS, 'marker');
  markerEl.setAttribute('id', markerId);
  markerEl.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
  markerEl.setAttribute('refX', String(refX));
  markerEl.setAttribute('refY', String(refY));
  markerEl.setAttribute('markerWidth', String(mW));
  markerEl.setAttribute('markerHeight', String(mH));
  markerEl.setAttribute('orient', orient);
  markerEl.setAttribute('markerUnits', 'strokeWidth');

  const shapeMarkup = buildCustomShapeMarkup(shape, vbW, vbH);
  buildMarkerInnerContent(shapeMarkup, color).forEach(node => {
    markerEl.appendChild(document.importNode(node, true));
  });

  mountMarkerIntoSvg(svgRoot, targetEl, attrName, markerEl);
  commitMarkerSvg(svgRoot, t('marker.customAdded'));
}

let createShapeMenuEl = null;

function buildEmptySvgMarkup() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%"></svg>';
}
const SHAPE_KIND_BUILDERS = {
  rect: (cx, cy, L, d) => {
    const size = L * (d.sizeRatio != null ? d.sizeRatio : 1.0);
    const el = document.createElementNS(SVG_NS, 'rect');
    el.setAttribute('x', String(cx - size / 2));
    el.setAttribute('y', String(cy - size / 2));
    el.setAttribute('width', String(size));
    el.setAttribute('height', String(size));
    if (d.rxRatio != null) {
      const rx = Math.max(2, size * d.rxRatio);
      el.setAttribute('rx', String(rx));
      el.setAttribute('ry', String(rx));
    }
    el.setAttribute('fill', '#3b82f6');
    return el;
  },
  circle: (cx, cy, L, d) => {
    const el = document.createElementNS(SVG_NS, 'circle');
    el.setAttribute('cx', String(cx));
    el.setAttribute('cy', String(cy));
    el.setAttribute('r', String(L * (d.radiusRatio != null ? d.radiusRatio : 0.5)));
    el.setAttribute('fill', '#3b82f6');
    return el;
  },
  ellipse: (cx, cy, L, d) => {
    const el = document.createElementNS(SVG_NS, 'ellipse');
    el.setAttribute('cx', String(cx));
    el.setAttribute('cy', String(cy));
    el.setAttribute('rx', String(L * (d.rxRatio != null ? d.rxRatio : 0.5)));
    el.setAttribute('ry', String(L * (d.ryRatio != null ? d.ryRatio : 0.35)));
    el.setAttribute('fill', '#3b82f6');
    return el;
  },
  polygon: (cx, cy, L, d) => {
    const sides = Math.max(3, Math.min(20, d.sides || 6));
    const r = L * (d.radiusRatio != null ? d.radiusRatio : 0.5);
    const el = document.createElementNS(SVG_NS, 'polygon');
    el.setAttribute('points', pointsToStr(polygonPoints(cx, cy, r, r, sides)));
    el.setAttribute('data-sides', String(sides));
    el.setAttribute('fill', '#3b82f6');
    return el;
  },
  'polygon-star': (cx, cy, L, d) => {
    const points = Math.max(3, Math.min(20, d.points || 5));
    const ratio = Math.max(0.1, Math.min(0.9, d.ratio != null ? d.ratio : 0.45));
    const r = L * (d.radiusRatio != null ? d.radiusRatio : 0.5);
    const el = document.createElementNS(SVG_NS, 'polygon');
    el.setAttribute('points', pointsToStr(starPoints(cx, cy, r, r, points, ratio)));
    el.setAttribute('data-shape', 'star');
    el.setAttribute('data-points', String(points));
    el.setAttribute('data-ratio', String(ratio));
    el.setAttribute('fill', '#3b82f6');
    return el;
  },
  line: (cx, cy, L, d) => {
    const half = L * (d.lengthRatio != null ? d.lengthRatio : 1.0) / 2;
    const el = document.createElementNS(SVG_NS, 'line');
    el.setAttribute('x1', String(cx - half));
    el.setAttribute('y1', String(cy));
    el.setAttribute('x2', String(cx + half));
    el.setAttribute('y2', String(cy));
    el.setAttribute('stroke', '#3b82f6');
    el.setAttribute('stroke-width', '2');
    el.setAttribute('stroke-linecap', 'round');
    return el;
  },
  polyline: (cx, cy, L, d) => {
    const r = L * (d.sizeRatio != null ? d.sizeRatio : 1.0) / 2;
    const pts = [
      [cx - r, cy + r * 0.5],
      [cx, cy - r * 0.5],
      [cx + r, cy + r * 0.5]
    ];
    const el = document.createElementNS(SVG_NS, 'polyline');
    el.setAttribute('points', pointsToStr(pts));
    el.setAttribute('fill', 'none');
    el.setAttribute('stroke', '#3b82f6');
    el.setAttribute('stroke-width', '2');
    el.setAttribute('stroke-linecap', 'round');
    el.setAttribute('stroke-linejoin', 'round');
    return el;
  }
};
function getShapeIds() {
  const shapes = CONFIG && CONFIG.shapes;
  return (shapes && shapes.order) || [];
}
function buildShapeFromTemplate(template, cx, cy, L, params) {
  const vars = { cx, cy, L, ...(params || {}) };
  const markup = String(template).replace(/\{\{(\w+)\}\}/g,
    (_, k) => vars[k] != null ? vars[k] : '');
  const doc = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}">${markup}</svg>`, 'image/svg+xml'
  );
  return doc.documentElement.firstElementChild;
}
function buildShapeMarkup(shapeId, cx, cy, L) {
  const shapes = CONFIG && CONFIG.shapes;
  if (!shapes || !shapes.builders) return null;
  const spec = shapes.builders[shapeId];
  if (!spec) return null;
  if (spec.template) {
    return buildShapeFromTemplate(spec.template, cx, cy, L, spec.defaults);
  }
  const builder = SHAPE_KIND_BUILDERS[spec.kind];
  if (!builder) {
    console.warn('[shape] unknown kind:', spec.kind);
    return null;
  }
  return builder(cx, cy, L, spec.defaults || {});
}
function openCreateShapeMenu(anchorEl) {
  closeCreateShapeMenu();
  const menu = document.createElement('div');
  menu.className = 'attr-anim-menu';
  menu.addEventListener('click', e => e.stopPropagation());
  getShapeIds().forEach(id => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = t('shape.' + id);
    btn.addEventListener('click', () => {
      closeCreateShapeMenu();
      createShape(id);
    });
    menu.appendChild(btn);
  });
  document.body.appendChild(menu);
  const rect = anchorEl.getBoundingClientRect();
  const menuRect = menu.getBoundingClientRect();
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const gap = 6;
  let left = rect.left;
  if (left + menuRect.width > vw - 8) left = vw - menuRect.width - 8;
  if (left < 8) left = 8;
  const spaceBelow = vh - rect.bottom - gap - 8;
  const spaceAbove = rect.top - gap - 8;
  const useUp = menuRect.height > spaceBelow && spaceAbove > spaceBelow;
  let top;
  if (useUp) {
    top = rect.top - menuRect.height - gap;
    if (top < 8) top = 8;
    menu.classList.add('is-up');
  } else {
    top = rect.bottom + gap;
    if (top + menuRect.height > vh - 8) top = Math.max(8, vh - menuRect.height - 8);
  }
  menu.style.position = 'fixed';
  menu.style.top = top + 'px';
  menu.style.left = left + 'px';
  menu.style.zIndex = '200';
  createShapeMenuEl = menu;
  anchorEl.setAttribute('aria-expanded', 'true');
}
function closeCreateShapeMenu() {
  if (createShapeMenuEl && createShapeMenuEl.parentNode) {
    createShapeMenuEl.parentNode.removeChild(createShapeMenuEl);
  }
  createShapeMenuEl = null;
  if (btnCreateShape) {
    btnCreateShape.setAttribute('aria-expanded', 'false');
  }
}
function createShape(shapeId) {
  if (!currentSvg || !codeEl.value.trim()) {
    codeEl.value = buildEmptySvgMarkup();
    invalidateLineOffsets();
    renderEditor();
  }
  let svgRoot;
  try { svgRoot = parseSVG(codeEl.value); }
  catch (err) { showToast(t('toast.parseFailed', { msg: err.message || '' })); return; }

  const vb = getCanvasViewBoxSize(svgRoot);
  const cx = vb.x + vb.w / 2;
  const cy = vb.y + vb.h / 2;
  const L = Math.min(vb.w, vb.h) * 0.3;

  const shapeEl = buildShapeMarkup(shapeId, cx, cy, L);
  if (!shapeEl) { showToast(t('toast.shapeUnsupported')); return; }

  svgRoot.appendChild(shapeEl);
  codeEl.value = serializeSVG(svgRoot);

  let newSvg;
  try { newSvg = parseSVG(codeEl.value); }
  catch (err) { showToast(t('anim.parseAfterInsert', { msg: err.message || '' })); return; }

  const newIdx = newSvg.children.length - 1;
  currentSvg = newSvg;
  selectedPath = [newIdx];
  const newEl = newSvg.children[newIdx];
  _selectedElementTag = newEl ? newEl.localName : null;
  _selectedElementId  = newEl ? (newEl.getAttribute('id') || null) : null;
  invalidateLineOffsets();
  renderEditor();
  renderPreview();
  saveDraftDebounced();
  recordSnapshot(true);
  openAttrPanel();
  showToast(t('toast.shapeCreated', { label: t('shape.' + shapeId) }));
}

})();