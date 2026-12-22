(function () {
'use strict';

/* =========================================================
 * 1. 常量：CDN / localStorage Key / 配置
 * ========================================================= */
const P5_CDN = 'https://cdn.jsdelivr.net/npm/p5@1.11.3/lib/p5.min.js';
const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/build/three.min.js';
const ORBIT_CONTROLS_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/examples/js/controls/OrbitControls.js';
// 【本次变更】three.js r138 examples/js（经典脚本风格，加载后自动挂到 THREE.*）
// 顺序要求：BufferGeometryUtils 必须先于 GLTFLoader 加载（GLTFLoader 依赖它）
const THREE_BUFFER_GEOMETRY_UTILS_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/examples/js/utils/BufferGeometryUtils.js';
const THREE_GLTF_LOADER_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/examples/js/loaders/GLTFLoader.js';
const THREE_OBJ_LOADER_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/examples/js/loaders/OBJLoader.js';
const THREE_STL_LOADER_CDN = 'https://cdn.jsdelivr.net/npm/three@0.138.0/examples/js/loaders/STLLoader.js';

const ENGINE_KEY = 'p5-editor.engine.v1';
const SPLIT_KEY = 'p5-editor.split.v1';
const BG_KEY = 'p5-editor.bg.v1';
const WRAP_KEY = 'p5-editor.wrap.v1';
const AUTO_PREVIEW_KEY = 'p5-editor.autopreview.v1';
const AI_STORE_KEY = 'p5-editor.ai.v1';
const IMG_DB_NAME = 'p5-editor-images';
const IMG_DB_STORE = 'images';
const IMG_DB_VERSION = 1;
const IMG_ATTACH_LIMIT = 5;
const AI_REQUEST_TIMEOUT_MS = 60000;

/* =========================================================
 * 2. DOM 引用
 * ========================================================= */
const $ = id => document.getElementById(id);
const appEl = $('app');
const previewWrap = $('previewWrap');
const previewStage = $('previewStage');
const previewEl = $('preview');
const splitterEl = $('splitter');
const editorWrap = $('editorWrap');
const toastEl = $('toast');
const btnSave = $('btnSave');
const btnReset = $('btnReset');
const btnFormat = $('btnFormat');
const btnWrapToggle = $('btnWrapToggle');
const btnAutoPreviewToggle = $('btnAutoPreviewToggle');
const btnClearCode = $('btnClearCode');
const btnMenuRight = $('btnMenuRight');
const btnMenuLeft = $('btnMenuLeft');
const menuLeft = $('menuLeft');
const btnPreviewMenu = $('btnPreviewMenu');
const btnSavePNG = $('btnSavePNG');
const btnRecordMP4 = $('btnRecordMP4');
const btnDiscardRecord = $('btnDiscardRecord');
const menuRight = $('menuRight');
const previewMenu = $('previewMenu');
const zoomInBtn = $('zoomIn');
const zoomOutBtn = $('zoomOut');
const zoomResetBtn = $('zoomReset');
const btnRun = $('btnRun');
const btnAI = $('btnAI');
const btnUploadImage = $('btnUploadImage');
const imageInput = $('imageInput');
const imgList = $('imgList');
const btnAssetsMenu = $('btnAssetsMenu');
const menuAssets = $('menuAssets');
const btnImportLocalAsset = $('btnImportLocalAsset');
const btnImportUrlAsset = $('btnImportUrlAsset');
const assetList = $('assetList');
const assetInput = $('assetInput');
const aiPane = $('aiPane');
const aiMessagesEl = $('aiMessagesEl');
const aiImageBar = $('aiImageBar');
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
const bgBtns = Array.from(document.querySelectorAll('.bg-btn'));

// 切换引擎按钮：优先使用 index.html 中已有元素；若不存在则动态插入到 btnFormat 之后
let btnSwitchEngine = $('btnSwitchEngine');
if (!btnSwitchEngine && btnFormat && btnFormat.parentNode) {
  btnSwitchEngine = document.createElement('button');
  btnSwitchEngine.className = 'menu__item';
  btnSwitchEngine.id = 'btnSwitchEngine';
  btnSwitchEngine.type = 'button';
  btnSwitchEngine.setAttribute('role', 'menuitem');
  btnSwitchEngine.textContent = '切换 three.js';
  btnFormat.parentNode.insertBefore(btnSwitchEngine, btnFormat.nextSibling);
}

/* =========================================================
 * 3. 全局状态
 * ========================================================= */
const state = {
  // 编辑器
  editor: null,
  cmWrapper: null,
  lastEditorVisible: true,

  // 预览 / 渲染
  renderTimer: null,
  inputTimer: 0,
  stageScale: 1,
  previewBg: 'checker',
  wrapEnabled: false,
  autoPreviewEnabled: true,
  engine: 'p5',               // 'p5' | 'three'

  // 录制
  isRecording: false,
  pendingRecord: null,

  // 图片
  uploadedImages: [],
  imgSeq: 0,
  imageJSONCache: { key: '', json: '{}' },
  dbPromise: null,

  // 资源
  importedAssets: [],
  assetSeq: 0,

  // 分屏
  splitRatio: 0.8,

  // 错误处理
  isManualRun: false,
  pendingError: null,

  // 提示
  toastTimer: null,

  // AI
  aiConfig: { configs: {}, current: null },
  aiHistory: [],
  aiSending: false,
  editingAIModelId: null,
  modalTestAbort: null
};

/* =========================================================
 * 4. 图标 / 预设 / 引擎元数据
 * ========================================================= */
const ICON_AI = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z" fill="currentColor"/></svg>`;
const ICON_CODE = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z" fill="currentColor"/></svg>`;

const AI_PRESETS = {
  deepseek: { label: 'DeepSeek', endpoint: 'https://api.deepseek.com/v1/chat/completions', model: 'deepseek-chat', tools: true, vision: false },
  openai:   { label: 'ChatGPT',  endpoint: 'https://api.openai.com/v1/chat/completions',     model: 'gpt-4o-mini',   tools: true, vision: true },
  gemini:   { label: 'Gemini',   endpoint: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', model: 'gemini-2.5-flash', tools: true, vision: true },
  custom:   { label: '自定义',   endpoint: '', model: '', tools: false, vision: false }
};

/* =========================================================
 * 5. 通用工具函数
 * ========================================================= */
function showToast(msg, isError) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-show');
  toastEl.classList.toggle('is-error', !!isError);
  clearTimeout(state.toastTimer);
  const dur = Math.max(2200, String(msg).length * 80);
  state.toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-show');
  }, dur);
}
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function blurEditor() {
  if (!state.editor) return;
  try {
    const input = state.editor.getInputField();
    if (input && document.activeElement === input) input.blur();
  } catch (_) {}
}
function blurActiveElement() {
  const ae = document.activeElement;
  if (ae && ae !== document.body) {
    try { ae.blur(); } catch (_) {}
  }
  blurEditor();
}
function timestampFilename(prefix, ext) {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${prefix}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
}
function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function escapeScriptClose(str) {
  return String(str).replace(/<\/script/gi, '<\\/script');
}
function safeParseJSON(s) { try { return JSON.parse(s); } catch (_) { return {}; } }

/* =========================================================
 * 6. 模板：p5.js / three.js
 * ========================================================= */
function buildP5Template() {
  return `let img;

function preload() {
  // img = loadImage(imageUrl['xxx.jpg']);
  // img = loadImage(imageMax['xxx.jpg']);
  // img = loadImage(imageMin['xxx.jpg']);
}

function setup() {
  createCanvas(windowWidth, windowHeight);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function draw() {
  clear();
// if (img) {
//  image(img, 0, 0, width, height);
// }
}
`;
}

// 【本次变更】cube 提升为全局变量，animate 里加旋转动画
function buildThreeTemplate() {
  return `let scene, camera, renderer, controls, cube;

function init() {
  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);

  // Camera
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(3, 3, 5);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.body.appendChild(renderer.domElement);

  // OrbitControls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  // Light
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));

  // Object
  const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
  const material = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.4, metalness: 0.2 });
  cube = new THREE.Mesh(geometry, material);
  scene.add(cube);

  window.addEventListener('resize', onWindowResize);
  animate();
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);
  if (cube) {
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
  }
  controls.update();
  renderer.render(scene, camera);
}

init();
`;
}

function buildTemplate(engine) {
  engine = engine || state.engine;
  return engine === 'three' ? buildThreeTemplate() : buildP5Template();
}

/* =========================================================
 * 7. 图片管理
 * ========================================================= */

/* ---- 7.1 文件名清洗 ---- */
function sanitizeImageName(originalName, existingNames) {
  const dotIdx = originalName.lastIndexOf('.');
  const rawExt = dotIdx >= 0 ? originalName.slice(dotIdx).toLowerCase() : '';
  const allowedExt = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'];
  const ext = allowedExt.includes(rawExt) ? rawExt : '.png';
  const base = originalName.slice(0, dotIdx >= 0 ? dotIdx : originalName.length);
  if (/^[A-Za-z0-9_-]+$/.test(base)) {
    let name = base + ext;
    let i = 1;
    while (existingNames.has(name)) { name = base + '(' + i + ')' + ext; i++; }
    return name;
  }
  let candidate;
  do { state.imgSeq++; candidate = 'img_' + state.imgSeq + ext; } while (existingNames.has(candidate));
  return candidate;
}
function sanitizeRename(raw, currentName) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return currentName;
  const curDot = currentName.lastIndexOf('.');
  const curExt = curDot >= 0 ? currentName.slice(curDot).toLowerCase() : '.png';
  const dotIdx = trimmed.lastIndexOf('.');
  const rawExt = dotIdx >= 0 ? trimmed.slice(dotIdx).toLowerCase() : '';
  const allowedExt = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp'];
  const ext = allowedExt.includes(rawExt) ? rawExt : curExt;
  const base = trimmed.slice(0, dotIdx >= 0 ? dotIdx : trimmed.length);
  const safeBase = base.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60);
  if (!safeBase) { state.imgSeq++; return 'img_' + state.imgSeq + ext; }
  let candidate = safeBase + ext;
  const existing = new Set(state.uploadedImages.filter(i => i.name !== currentName).map(i => i.name));
  if (existing.has(candidate)) {
    let i = 1;
    while (existing.has(safeBase + '(' + i + ')' + ext)) i++;
    candidate = safeBase + '(' + i + ')' + ext;
  }
  return candidate;
}

/* ---- 7.2 图片压缩（DataURL） ---- */
function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type || !file.type.startsWith('image/')) { reject(new Error('不是图片文件')); return; }
    if (file.size > 20 * 1024 * 1024) { reject(new Error('超过 20MB')); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取失败'));
    reader.onload = () => {
      const originalDataURL = reader.result;
      const imgEl = new Image();
      imgEl.onerror = () => reject(new Error('图片解码失败'));
      imgEl.onload = () => {
        try {
          const MAX = 2048;
          const iw = imgEl.naturalWidth;
          const ih = imgEl.naturalHeight;
          const maxSide = Math.max(iw, ih);
          if (file.type === 'image/gif' || maxSide <= MAX) {
            resolve({ dataURL: originalDataURL, type: file.type }); return;
          }
          const scale = MAX / maxSide;
          const w = Math.round(iw * scale);
          const h = Math.round(ih * scale);
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(imgEl, 0, 0, w, h);
          let dataURL, type;
          if (file.type === 'image/png') { type = 'image/png'; dataURL = canvas.toDataURL('image/png'); }
          else { type = 'image/jpeg'; dataURL = canvas.toDataURL('image/jpeg', 0.85); }
          resolve({ dataURL, type });
        } catch (e) { reject(e); }
      };
      imgEl.src = originalDataURL;
    };
    reader.readAsDataURL(file);
  });
}

/* ---- 7.3 IndexedDB 持久化 ---- */
function openImageDB() {
  if (state.dbPromise) return state.dbPromise;
  state.dbPromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('无 IndexedDB')); return; }
    const req = indexedDB.open(IMG_DB_NAME, IMG_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IMG_DB_STORE)) db.createObjectStore(IMG_DB_STORE, { keyPath: 'name' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return state.dbPromise;
}
async function loadImagesFromDB() {
  try {
    const db = await openImageDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IMG_DB_STORE, 'readonly');
      const req = tx.objectStore(IMG_DB_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (_) { return []; }
}
async function saveImagesToDB(removedNames = []) {
  try {
    const db = await openImageDB();
    return new Promise((resolve) => {
      const tx = db.transaction(IMG_DB_STORE, 'readwrite');
      const store = tx.objectStore(IMG_DB_STORE);
      removedNames.forEach(name => store.delete(name));
      state.uploadedImages.forEach(img => {
        store.put({ name: img.name, dataURL: img.dataURL, selected: img.selected, type: img.type });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = (e) => {
        if (e.target.error && e.target.error.name === 'QuotaExceededError') showToast('本地存储空间已满，请删除部分图片', true);
        resolve();
      };
    });
  } catch (_) {}
}

/* ---- 7.4 图片列表渲染 / 长按改名 ---- */
function renderImageList() {
  if (state.uploadedImages.length === 0) { imgList.hidden = true; imgList.innerHTML = ''; return; }
  imgList.hidden = false; imgList.innerHTML = '';
  const selectedCount = state.uploadedImages.filter(i => i.selected).length;
  const header = document.createElement('div');
  header.className = 'img-list__header';
  header.textContent = '图片（' + selectedCount + '/' + state.uploadedImages.length + ' 已选）';
  imgList.appendChild(header);
  state.uploadedImages.forEach(img => {
    const item = document.createElement('div');
    item.className = 'img-item' + (img.selected ? ' is-selected' : '');
    const check = document.createElement('span');
    check.className = 'img-item__check';
    check.textContent = img.selected ? '✓' : '□';
    item.appendChild(check);
    const name = document.createElement('span');
    name.className = 'img-item__name';
    name.textContent = img.name;
    name.title = img.name + '（长按改名）';
    item.appendChild(name);
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'img-item__del'; del.textContent = '×'; del.title = '删除';
    del.addEventListener('click', (e) => { e.stopPropagation(); deleteImage(img.name); });
    item.appendChild(del);
    item.addEventListener('click', (e) => {
      if (e.target === del || del.contains(e.target)) return;
      if (e.target === name || name.contains(e.target)) { if (name.dataset.renaming === '1') return; }
      toggleImage(img.name);
    });
    attachRenameHandlers(item, name, img);
    imgList.appendChild(item);
  });
}
function attachRenameHandlers(item, nameEl, img) {
  let lpTimer = null, lpTriggered = false, pendingFocusInput = null;
  const startRename = () => {
    if (nameEl.querySelector('input')) return;
    nameEl.dataset.renaming = '1';
    const currentName = img.name;
    const input = document.createElement('input');
    input.type = 'text'; input.className = 'img-item__rename'; input.value = currentName;
    nameEl.textContent = ''; nameEl.appendChild(input); pendingFocusInput = input;
    let finished = false;
    const finish = (save) => {
      if (finished) return; finished = true; nameEl.dataset.renaming = ''; pendingFocusInput = null;
      if (!save) { renderImageList(); return; }
      const raw = input.value;
      const newName = sanitizeRename(raw, currentName);
      if (newName && newName !== currentName) doRenameImage(currentName, newName); else renderImageList();
    };
    input.addEventListener('blur', () => finish(true));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    input.addEventListener('pointerdown', (e) => e.stopPropagation());
    input.addEventListener('click', (e) => e.stopPropagation());
  };
  nameEl.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    lpTriggered = false;
    lpTimer = setTimeout(() => { lpTimer = null; lpTriggered = true; startRename(); }, 500);
  });
  const cancelLP = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
  nameEl.addEventListener('pointerup', () => {
    cancelLP();
    if (pendingFocusInput) {
      const inp = pendingFocusInput; pendingFocusInput = null;
      try { inp.focus(); inp.select(); } catch (_) {}
    }
  });
  nameEl.addEventListener('pointercancel', () => { cancelLP(); pendingFocusInput = null; });
  nameEl.addEventListener('pointerleave', cancelLP);
  nameEl.addEventListener('click', (e) => { if (lpTriggered) { e.stopPropagation(); e.preventDefault(); lpTriggered = false; } }, true);
  nameEl.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---- 7.5 图片操作：重命名 / 选择 / 删除 ---- */
async function doRenameImage(oldName, newName) {
  const img = state.uploadedImages.find(i => i.name === oldName);
  if (!img) return;
  img.name = newName;
  await saveImagesToDB([oldName]);

  const code = state.editor.getValue();
  const o = escapeRegExp(oldName);
  const bracketRe = new RegExp(`(imageUrl|imageMax|imageMin|UPLOADED_IMAGES)(\\s*\\[\\s*)(['"])${o}\\3(\\s*\\])`, 'g');
  const dotRe = new RegExp(`(imageUrl|imageMax|imageMin|UPLOADED_IMAGES)\\.${o}\\b`, 'g');
  let totalRefs = 0;
  const m1 = code.match(bracketRe);
  const m2 = code.match(dotRe);
  if (m1) totalRefs += m1.length;
  if (m2) totalRefs += m2.length;
  if (totalRefs > 0) {
    if (confirm(`代码中有 ${totalRefs} 处引用了「${oldName}」，是否替换为「${newName}」？`)) {
      let newCode = code;
      newCode = newCode.replace(bracketRe, (m, v, a, q, b) => v + a + q + newName + q + b);
      newCode = newCode.replace(dotRe, (m, v) => v + '.' + newName);
      state.editor.setValue(newCode); saveDraft();
    }
  }
  state.imageJSONCache = { key: '', json: '{}' };
  renderImageList(); schedulePreview(); updateAIImageBar();
}
function toggleImage(name) {
  const img = state.uploadedImages.find(i => i.name === name);
  if (!img) return;
  img.selected = !img.selected;
  state.imageJSONCache = { key: '', json: '{}' };
  renderImageList(); saveImagesToDB(); schedulePreview(); updateAIImageBar();
}
function deleteImage(name) {
  if (!confirm('删除图片「' + name + '」？')) return;
  const idx = state.uploadedImages.findIndex(i => i.name === name);
  if (idx < 0) return;
  state.uploadedImages.splice(idx, 1);
  state.imageJSONCache = { key: '', json: '{}' };
  renderImageList(); saveImagesToDB([name]); schedulePreview(); updateAIImageBar();
}

/* ---- 7.6 图片上传 ---- */
btnUploadImage.addEventListener('click', () => { imageInput.value = ''; imageInput.click(); });
imageInput.addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;
  btnUploadImage.disabled = true; btnUploadImage.classList.add('is-loading');
  const originalText = btnUploadImage.textContent;
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    btnUploadImage.textContent = '压缩中 ' + (i + 1) + '/' + files.length;
    try {
      const result = await compressImage(file);
      const existingNames = new Set(state.uploadedImages.map(i => i.name));
      const safeName = sanitizeImageName(file.name, existingNames);
      state.uploadedImages.push({ name: safeName, dataURL: result.dataURL, selected: true, type: result.type });
    } catch (err) { showToast('「' + file.name + '」上传失败：' + err.message); }
  }
  btnUploadImage.textContent = originalText; btnUploadImage.classList.remove('is-loading');
  btnUploadImage.disabled = false; imageInput.value = '';
  state.imageJSONCache = { key: '', json: '{}' };
  renderImageList(); saveImagesToDB(); schedulePreview(); updateAIImageBar();
});

/* ---- 7.7 图片数据序列化（给 iframe 注入） ---- */
function getImageDataJSON() {
  const keyParts = [];
  state.uploadedImages.forEach(img => {
    if (img.selected && img.dataURL) {
      const head = img.dataURL.slice(22, 54);
      const tail = img.dataURL.slice(-32);
      keyParts.push(img.name + '#' + img.dataURL.length + ':' + head + ':' + tail);
    }
  });
  const key = keyParts.join('|');
  if (key === state.imageJSONCache.key) return state.imageJSONCache.json;
  const obj = {};
  state.uploadedImages.forEach(img => {
    if (img.selected) obj[img.name] = img.dataURL;
  });
  const json = escapeScriptClose(JSON.stringify(obj));
  state.imageJSONCache = { key, json };
  return json;
}

/* =========================================================
 * 8. 资源管理（音频 / 视频 / 字体 / 模型 / 数据）
 * ========================================================= */
// 【本次变更】新增 model 分类（.glb / .obj / .stl）
function getAssetType(ext) {
  ext = ext.toLowerCase();
  if (['.mp3', '.wav', '.ogg', '.m4a'].includes(ext)) return 'audio';
  if (['.mp4', '.webm', '.mov'].includes(ext)) return 'video';
  if (['.ttf', '.otf', '.woff', '.woff2'].includes(ext)) return 'font';
  if (['.glb', '.obj', '.stl'].includes(ext)) return 'model';
  return 'data';
}
function sanitizeAssetName(originalName, existingNames) {
  const dotIdx = originalName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? originalName.slice(dotIdx).toLowerCase() : '';
  const base = originalName.slice(0, dotIdx >= 0 ? dotIdx : originalName.length);
  if (/^[A-Za-z0-9_-]+$/.test(base) && base.length > 0) {
    let name = base + ext;
    let i = 1;
    while (existingNames.has(name)) { name = base + '(' + i + ')' + ext; i++; }
    return name;
  }
  let candidate;
  do { state.assetSeq++; candidate = 'res_' + state.assetSeq + ext; } while (existingNames.has(candidate));
  return candidate;
}

function renderAssetList() {
  if (state.importedAssets.length === 0) { assetList.hidden = true; assetList.innerHTML = ''; return; }
  assetList.hidden = false; assetList.innerHTML = '';
  const header = document.createElement('div');
  header.className = 'asset-list__header';
  header.textContent = '已导入资源（' + state.importedAssets.length + '）';
  assetList.appendChild(header);
  // 【本次变更】新增 model 图标
  const icons = { audio: '🎵', video: '🎬', font: '🔤', model: '🧊', data: '📄' };
  state.importedAssets.forEach(asset => {
    const item = document.createElement('div');
    item.className = 'asset-item';
    const icon = document.createElement('span');
    icon.className = 'asset-item__icon';
    icon.textContent = icons[asset.type] || '📄';
    item.appendChild(icon);
    const name = document.createElement('span');
    name.className = 'asset-item__name';
    name.textContent = asset.name;
    name.title = asset.name + (asset.sourceType === 'local' ? ' (本地临时文件)' : ' (网络链接)');
    item.appendChild(name);
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'asset-item__del'; del.textContent = '×'; del.title = '移除资源';
    del.addEventListener('click', (e) => {
      e.stopPropagation();
      if (asset.sourceType === 'local' && asset.url.startsWith('blob:')) URL.revokeObjectURL(asset.url);
      state.importedAssets = state.importedAssets.filter(a => a.name !== asset.name);
      renderAssetList(); schedulePreview();
    });
    item.appendChild(del);
    assetList.appendChild(item);
  });
}

btnAssetsMenu.addEventListener('click', e => {
  e.stopPropagation();
  if (menuAssets.hidden) { renderAssetList(); openMenu(menuAssets, btnAssetsMenu); }
  else closeAllMenus();
});
btnImportLocalAsset.addEventListener('click', () => { closeAllMenus(); assetInput.value = ''; assetInput.click(); });
assetInput.addEventListener('change', (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;
  const existingNames = new Set([...state.uploadedImages.map(i => i.name), ...state.importedAssets.map(a => a.name)]);
  for (const file of files) {
    if (file.size > 100 * 1024 * 1024) { showToast('「' + file.name + '」超过 100MB 限制'); continue; }
    const safeName = sanitizeAssetName(file.name, existingNames);
    existingNames.add(safeName);
    const ext = safeName.slice(safeName.lastIndexOf('.'));
    state.importedAssets.push({ name: safeName, type: getAssetType(ext), sourceType: 'local', url: URL.createObjectURL(file) });
  }
  renderAssetList(); schedulePreview();
});
btnImportUrlAsset.addEventListener('click', () => {
  closeAllMenus();
  const url = prompt('请输入资源的网络直链（如 https://example.com/bgm.mp3）：');
  if (!url) return;
  try {
    const u = new URL(url);
    let filename = u.pathname.split('/').pop() || 'remote_file';
    if (!filename.includes('.')) filename += '.file';
    const existingNames = new Set([...state.uploadedImages.map(i => i.name), ...state.importedAssets.map(a => a.name)]);
    const safeName = sanitizeAssetName(filename, existingNames);
    const ext = safeName.slice(safeName.lastIndexOf('.'));
    state.importedAssets.push({ name: safeName, type: getAssetType(ext), sourceType: 'url', url });
    renderAssetList(); schedulePreview();
  } catch (_) { showToast('URL 格式无效'); }
});

/* =========================================================
 * 9. 预览 / 运行 / 缩放 / 背景
 * ========================================================= */

/* ---- 9.1 HTML 构建：导出（替换资源路径为相对路径） ---- */
function replaceExportResourcePaths(userCode) {
  let exportCode = userCode;
  state.uploadedImages.forEach(img => {
    const safeName = './' + encodeURIComponent(img.name);
    const re = new RegExp(`(?:imageUrl|imageMax|imageMin)\\s*\\[\\s*['"]${escapeRegExp(img.name)}['"]\\s*\\]`, 'g');
    exportCode = exportCode.replace(re, `'${safeName}'`);
  });
  state.importedAssets.forEach(asset => {
    const safeName = asset.sourceType === 'local' ? './' + encodeURIComponent(asset.name) : asset.url;
    const re = new RegExp(`(?:src|resourceUrl)\\s*\\[\\s*['"]${escapeRegExp(asset.name)}['"]\\s*\\]`, 'g');
    exportCode = exportCode.replace(re, `'${safeName}'`);
  });
  return exportCode;
}

function buildP5ExportHTML(exportCode) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>p5.js Sketch</title>
<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;touch-action:none;}canvas{display:block;touch-action:none;}</style>
<script src="${P5_CDN}"><\/script>
</head>
<body>
<script>
${escapeScriptClose(exportCode)}
<\/script>
</body>
</html>`;
}

// 【本次变更】注入 4 个 loader（BufferGeometryUtils 必须在 GLTFLoader 前）
function buildThreeExportHTML(exportCode) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>three.js Sketch</title>
<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;touch-action:none;}canvas{display:block;touch-action:none;}</style>
<script src="${THREE_CDN}"><\/script>
<script src="${ORBIT_CONTROLS_CDN}"><\/script>
<script src="${THREE_BUFFER_GEOMETRY_UTILS_CDN}"><\/script>
<script src="${THREE_GLTF_LOADER_CDN}"><\/script>
<script src="${THREE_OBJ_LOADER_CDN}"><\/script>
<script src="${THREE_STL_LOADER_CDN}"><\/script>
</head>
<body>
<script>
${escapeScriptClose(exportCode)}
<\/script>
</body>
</html>`;
}

function buildExportHTML(userCode, engine) {
  engine = engine || state.engine;
  const exportCode = replaceExportResourcePaths(userCode);
  return engine === 'three' ? buildThreeExportHTML(exportCode) : buildP5ExportHTML(exportCode);
}

/* ---- 9.2 HTML 构建：运行时（注入 imageUrl / src / 录制器 / 错误上报） ---- */
function buildP5RuntimeHTML(userCode) {
  const userCodeJSON = escapeScriptClose(JSON.stringify(userCode));
  const imageDataJSON = getImageDataJSON();
  const assetsMap = {};
  state.importedAssets.forEach(asset => { assetsMap[asset.name] = asset.url; });
  const resJSON = escapeScriptClose(JSON.stringify(assetsMap));

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>p5.js Sketch</title>
<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;touch-action:none;}canvas{display:block;touch-action:none;}</style>
<script src="${P5_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'p5.js 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
</head>
<body>
<script>
window.addEventListener('error', function (e) {
  try {
    var msg = e.message || '未知错误';
    if (msg === 'Script error.' && e.filename) msg = '跨域脚本错误：' + e.filename;
    parent.postMessage({ type: 'code-error', message: msg, lineno: e.lineno || 0, colno: e.colno || 0 }, '*');
  } catch (_) {}
}, true);
window.addEventListener('unhandledrejection', function (e) {
  try { parent.postMessage({ type: 'code-error', message: 'Promise: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)) }, '*'); } catch (_) {}
});
<\/script>
<script>
(function () {
  var _images = ${imageDataJSON};
  var _resources = ${resJSON};

  function makeFitObj(prefix) {
    var obj = {};
    Object.keys(_images).forEach(function (k) {
      Object.defineProperty(obj, k, {
        enumerable: true,
        get: function () { return prefix + _images[k]; }
      });
    });
    return obj;
  }

  window.imageUrl = makeFitObj('');
  window.imageMax = makeFitObj('__p5fit_cover__');
  window.imageMin = makeFitObj('__p5fit_contain__');
  window.UPLOADED_IMAGES = window.imageUrl;

  window.src = _resources;
  window.resourceUrl = window.src;

  if (window.__p5fitHooked) return;
  window.__p5fitHooked = true;

  var PREFIX_RE = /^__p5fit_(cover|contain)__([\\s\\S]*)$/;

  function wrapLoadImage(orig) {
    var fn = function (src) {
      var args = Array.prototype.slice.call(arguments);
      if (typeof src === 'string') {
        var m = src.match(PREFIX_RE);
        if (m) {
          args[0] = m[2];
          var pImg = orig.apply(this, args);
          if (pImg) { try { pImg._fitMode = m[1]; } catch (_) {} }
          return pImg;
        }
      }
      return orig.apply(this, args);
    };
    fn.__p5fitWrapped = true;
    return fn;
  }

  function wrapImage(orig) {
    var fn = function (img) {
      var args = Array.prototype.slice.call(arguments);
      if (!img || !img._fitMode) return orig.apply(this, args);

      var dx = 0, dy = 0, dw = 0, dh = 0;
      if (args.length === 1) {
        dw = (typeof this.width === 'number' && this.width > 0) ? this.width : (window.width || 0);
        dh = (typeof this.height === 'number' && this.height > 0) ? this.height : (window.height || 0);
      } else if (args.length === 5 &&
                 typeof args[1] === 'number' && typeof args[2] === 'number' &&
                 typeof args[3] === 'number' && typeof args[4] === 'number') {
        dx = args[1]; dy = args[2]; dw = args[3]; dh = args[4];
      } else {
        return orig.apply(this, args);
      }

      var iw = img.width || 0;
      var ih = img.height || 0;
      if (dw <= 0 || dh <= 0 || iw <= 0 || ih <= 0) {
        return orig.apply(this, args);
      }

      var s, w, h;
      if (img._fitMode === 'cover') {
        s = Math.max(dw / iw, dh / ih);
      } else if (img._fitMode === 'contain') {
        s = Math.min(dw / iw, dh / ih);
      } else {
        return orig.apply(this, args);
      }
      w = iw * s;
      h = ih * s;
      var x = dx + (dw - w) / 2;
      var y = dy + (dh - h) / 2;
      return orig.call(this, img, x, y, w, h);
    };
    fn.__p5fitWrapped = true;
    return fn;
  }

  function installHooks() {
    var proto = window.p5 && window.p5.prototype;
    if (proto && typeof proto.loadImage === 'function' && !proto.loadImage.__p5fitWrapped) {
      proto.loadImage = wrapLoadImage(proto.loadImage);
      proto.image = wrapImage(proto.image);
      return true;
    }
    if (typeof window.loadImage === 'function' && !window.loadImage.__p5fitWrapped) {
      window.loadImage = wrapLoadImage(window.loadImage);
      window.image = wrapImage(window.image);
      return true;
    }
    return false;
  }

  if (!installHooks()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (installHooks() || tries >= 100) clearInterval(timer);
    }, 10);
  }
})();
<\/script>
<script>
(function () {
  var __userCode = ${userCodeJSON};
  var __blob = new Blob([__userCode], { type: 'text/javascript' });
  var __url = URL.createObjectURL(__blob);
  // document.write + 外部 script：解析器阻塞等待加载执行完成（规范行为）
  // - 无 createElement+appendChild 异步加载导致的中间空白帧（"闪两次"消失）
  // - blob URL 有明确源标记，window.error 的 e.message / e.lineno 完整准确
  document.write('<' + 'script src="' + __url + '"><' + '/script>');
  setTimeout(function () { try { URL.revokeObjectURL(__url); } catch (_) {} }, 10000);
})();
<\/script>
<script>
var _recorder = null;
var _chunks = [];
var _recordMime = '';

function _startRecording() {
  var canvas = document.querySelector('canvas');
  if (!canvas) { parent.postMessage({ type: 'record-error', message: '画布尚未就绪' }, '*'); return; }
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') { parent.postMessage({ type: 'record-error', message: '此浏览器不支持录制' }, '*'); return; }
  var candidates = ['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  var mime = '';
  for (var i = 0; i < candidates.length; i++) { if (MediaRecorder.isTypeSupported(candidates[i])) { mime = candidates[i]; break; } }
  if (!mime) { parent.postMessage({ type: 'record-error', message: '无可用编码格式' }, '*'); return; }
  _chunks = []; _recordMime = mime;
  var stream;
  try { stream = canvas.captureStream(30); _recorder = new MediaRecorder(stream, { mimeType: mime }); }
  catch (err) { parent.postMessage({ type: 'record-error', message: '创建录制器失败：' + err.message }, '*'); return; }
  _recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) _chunks.push(ev.data); };
  _recorder.onstop = function () {
    var isMP4 = _recordMime.indexOf('mp4') >= 0;
    var blob = new Blob(_chunks, { type: _recordMime });
    blob.arrayBuffer().then(function (buf) {
      try { parent.postMessage({ type: 'record-done', buffer: buf, isMP4: isMP4 }, '*', [buf]); }
      catch (_) { parent.postMessage({ type: 'record-done', buffer: buf, isMP4: isMP4 }, '*'); }
    });
    try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
  };
  _recorder.start();
  parent.postMessage({ type: 'record-started' }, '*');
}
function _stopRecording() { if (_recorder && _recorder.state !== 'inactive') { try { _recorder.stop(); } catch (_) {} } }
window.addEventListener('message', function (e) {
  var cmd = e.data && e.data.type;
  try { if (cmd === 'record-start') { _startRecording(); } else if (cmd === 'record-stop') { _stopRecording(); } } catch (_) {}
});
document.addEventListener('pointerdown', function (e) { try { parent.postMessage({ type: 'outside-click' }, '*'); } catch (_) {} }, { passive: true, capture: true });
['gesturestart', 'gesturechange', 'gestureend'].forEach(function (evt) {
  document.addEventListener(evt, function (e) { e.preventDefault(); }, { passive: false });
});
document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
<\/script>
</body>
</html>`;
}

// 【本次变更】注入 4 个 loader（BufferGeometryUtils 必须在 GLTFLoader 前）
function buildThreeRuntimeHTML(userCode) {
  const userCodeJSON = escapeScriptClose(JSON.stringify(userCode));
  const imageDataJSON = getImageDataJSON();
  const assetsMap = {};
  state.importedAssets.forEach(asset => { assetsMap[asset.name] = asset.url; });
  const resJSON = escapeScriptClose(JSON.stringify(assetsMap));

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>three.js Sketch</title>
<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;touch-action:none;}canvas{display:block;touch-action:none;}</style>
<script src="${THREE_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'three.js 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
<script src="${ORBIT_CONTROLS_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'OrbitControls 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
<script src="${THREE_BUFFER_GEOMETRY_UTILS_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'BufferGeometryUtils 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
<script src="${THREE_GLTF_LOADER_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'GLTFLoader 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
<script src="${THREE_OBJ_LOADER_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'OBJLoader 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
<script src="${THREE_STL_LOADER_CDN}" crossorigin="anonymous" onerror="try{parent.postMessage({type:'p5-error',message:'STLLoader 加载失败，请检查网络'},'*')}catch(_){}"><\/script>
</head>
<body>
<script>
window.addEventListener('error', function (e) {
  try {
    var msg = e.message || '未知错误';
    if (msg === 'Script error.' && e.filename) msg = '跨域脚本错误：' + e.filename;
    parent.postMessage({ type: 'code-error', message: msg, lineno: e.lineno || 0, colno: e.colno || 0 }, '*');
  } catch (_) {}
}, true);
window.addEventListener('unhandledrejection', function (e) {
  try { parent.postMessage({ type: 'code-error', message: 'Promise: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason)) }, '*'); } catch (_) {}
});
<\/script>
<script>
(function () {
  var _images = ${imageDataJSON};
  var _resources = ${resJSON};

  // three.js 下没有 imageMax / imageMin（fit 语义不适用于 3D 纹理），只有 imageUrl
  window.imageUrl = _images;
  window.UPLOADED_IMAGES = window.imageUrl;
  window.src = _resources;
  window.resourceUrl = window.src;

  // 自动注入 preserveDrawingBuffer，保证 canvas.toDataURL 有效（PNG 导出）
  if (window.THREE && window.THREE.WebGLRenderer && !window.THREE.__p5AutoPreserveHooked) {
    window.THREE.__p5AutoPreserveHooked = true;
    try {
      var _WGR = window.THREE.WebGLRenderer;
      window.THREE.WebGLRenderer = new Proxy(_WGR, {
        construct: function (target, args) {
          var params = args[0] || {};
          if (params.preserveDrawingBuffer === undefined) {
            params = Object.assign({}, params, { preserveDrawingBuffer: true });
          }
          args[0] = params;
          return new target(params);
        }
      });
    } catch (_) {
      // Proxy 不可用时跳过
    }
  }
})();
<\/script>
<script>
(function () {
  var __userCode = ${userCodeJSON};
  var __blob = new Blob([__userCode], { type: 'text/javascript' });
  var __url = URL.createObjectURL(__blob);
  document.write('<' + 'script src="' + __url + '"><' + '/script>');
  setTimeout(function () { try { URL.revokeObjectURL(__url); } catch (_) {} }, 10000);
})();
<\/script>
<script>
var _recorder = null;
var _chunks = [];
var _recordMime = '';

function _startRecording() {
  var canvas = document.querySelector('canvas');
  if (!canvas) { parent.postMessage({ type: 'record-error', message: '画布尚未就绪' }, '*'); return; }
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') { parent.postMessage({ type: 'record-error', message: '此浏览器不支持录制' }, '*'); return; }
  var candidates = ['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  var mime = '';
  for (var i = 0; i < candidates.length; i++) { if (MediaRecorder.isTypeSupported(candidates[i])) { mime = candidates[i]; break; } }
  if (!mime) { parent.postMessage({ type: 'record-error', message: '无可用编码格式' }, '*'); return; }
  _chunks = []; _recordMime = mime;
  var stream;
  try { stream = canvas.captureStream(30); _recorder = new MediaRecorder(stream, { mimeType: mime }); }
  catch (err) { parent.postMessage({ type: 'record-error', message: '创建录制器失败：' + err.message }, '*'); return; }
  _recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size > 0) _chunks.push(ev.data); };
  _recorder.onstop = function () {
    var isMP4 = _recordMime.indexOf('mp4') >= 0;
    var blob = new Blob(_chunks, { type: _recordMime });
    blob.arrayBuffer().then(function (buf) {
      try { parent.postMessage({ type: 'record-done', buffer: buf, isMP4: isMP4 }, '*', [buf]); }
      catch (_) { parent.postMessage({ type: 'record-done', buffer: buf, isMP4: isMP4 }, '*'); }
    });
    try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
  };
  _recorder.start();
  parent.postMessage({ type: 'record-started' }, '*');
}
function _stopRecording() { if (_recorder && _recorder.state !== 'inactive') { try { _recorder.stop(); } catch (_) {} } }
window.addEventListener('message', function (e) {
  var cmd = e.data && e.data.type;
  try { if (cmd === 'record-start') { _startRecording(); } else if (cmd === 'record-stop') { _stopRecording(); } } catch (_) {}
});
document.addEventListener('pointerdown', function (e) { try { parent.postMessage({ type: 'outside-click' }, '*'); } catch (_) {} }, { passive: true, capture: true });
['gesturestart', 'gesturechange', 'gestureend'].forEach(function (evt) {
  document.addEventListener(evt, function (e) { e.preventDefault(); }, { passive: false });
});
document.addEventListener('touchmove', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
<\/script>
</body>
</html>`;
}

function buildRuntimeHTML(userCode, isExport = false, engine) {
  engine = engine || state.engine;
  if (isExport) return buildExportHTML(userCode, engine);
  if (engine === 'three') return buildThreeRuntimeHTML(userCode);
  return buildP5RuntimeHTML(userCode);
}

/* ---- 9.3 预览控制 ---- */
function updatePreview(manual = false) {
  state.isManualRun = manual;
  const code = state.editor ? state.editor.getValue() : buildTemplate();
  previewEl.srcdoc = buildRuntimeHTML(code, false, state.engine);
}
function schedulePreview() {
  if (state.isRecording || !state.autoPreviewEnabled) return;
  clearTimeout(state.renderTimer);
  state.renderTimer = setTimeout(() => updatePreview(false), 300);
}
function runCode() {
  if (state.isRecording) { showToast('录制中，无法运行'); return; }
  clearTimeout(state.inputTimer);
  clearTimeout(state.renderTimer);
  updatePreview(true);
  blurEditor();
  btnRun.classList.remove('spinning');
  void btnRun.offsetWidth;
  btnRun.classList.add('spinning');
  setTimeout(() => btnRun.classList.remove('spinning'), 520);
}
function postToIframe(type) {
  try {
    if (previewEl.contentWindow) previewEl.contentWindow.postMessage({ type }, '*');
  } catch (_) {}
}

/* ---- 9.4 缩放 ---- */
function applyStageTransform() {
  previewStage.style.transform = `scale(${state.stageScale})`;
  zoomResetBtn.textContent = Math.round(state.stageScale * 100) + '%';
}
function zoomByButton(factor) {
  const newScale = clamp(state.stageScale * factor, 0.25, 8);
  if (newScale === state.stageScale) return;
  state.stageScale = newScale;
  applyStageTransform();
}
zoomInBtn.addEventListener('click', () => zoomByButton(1.25));
zoomOutBtn.addEventListener('click', () => zoomByButton(1 / 1.25));
zoomResetBtn.addEventListener('click', () => { state.stageScale = 1; applyStageTransform(); });

/* ---- 9.5 预览背景 ---- */
function setPreviewBg(bg) {
  state.previewBg = bg;
  previewWrap.className = 'preview-wrap bg-' + bg;
  bgBtns.forEach(b => b.classList.toggle('is-active', b.dataset.bg === bg));
  try { localStorage.setItem(BG_KEY, bg); } catch (_) {}
}
bgBtns.forEach(btn => { btn.addEventListener('click', () => setPreviewBg(btn.dataset.bg)); });

/* =========================================================
 * 10. 自动换行 / 自动预览 / 格式化 / 清空
 * ========================================================= */
function updateWrapLabel() {
  if (state.wrapEnabled) btnWrapToggle.innerHTML = '自动换行 <span class="wrap-check">✓</span>';
  else btnWrapToggle.textContent = '自动换行';
}
function setWrap(on) {
  state.wrapEnabled = !!on;
  if (state.editor) state.editor.setOption('lineWrapping', state.wrapEnabled);
  updateWrapLabel();
  try { localStorage.setItem(WRAP_KEY, state.wrapEnabled ? '1' : '0'); } catch (_) {}
}
function updateAutoPreviewLabel() {
  if (state.autoPreviewEnabled) btnAutoPreviewToggle.innerHTML = '自动预览 <span class="wrap-check">✓</span>';
  else btnAutoPreviewToggle.textContent = '自动预览';
}
function setAutoPreview(on) {
  state.autoPreviewEnabled = !!on;
  updateAutoPreviewLabel();
  try { localStorage.setItem(AUTO_PREVIEW_KEY, state.autoPreviewEnabled ? '1' : '0'); } catch (_) {}
  if (state.autoPreviewEnabled && !state.isRecording && state.editor) updatePreview(false);
}
function formatCode() {
  if (typeof js_beautify === 'undefined') { showToast('格式化库未加载，请检查网络'); return; }
  try {
    const code = state.editor.getValue();
    const formatted = js_beautify(code, {
      indent_size: 2, indent_char: ' ', preserve_newlines: true,
      max_preserve_newlines: 2, end_with_newline: true, wrap_line_length: 0
    });
    if (formatted === code) return;
    const lastLine = state.editor.lastLine();
    const lastCh = state.editor.getLine(lastLine).length;
    const cur = state.editor.getCursor();
    state.editor.operation(() => {
      state.editor.replaceRange(formatted, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh });
      const newLastLine = state.editor.lastLine();
      const safeLine = Math.min(cur.line, newLastLine);
      const safeCh = Math.min(cur.ch, state.editor.getLine(safeLine).length);
      state.editor.setCursor({ line: safeLine, ch: safeCh });
    });
    saveDraft();
  } catch (err) { showToast('格式化失败：' + (err && err.message || '未知错误')); }
}
function clearCode() {
  if (state.isRecording) { showToast('录制中，无法清空'); return; }
  if (!state.editor) return;
  const lastLine = state.editor.lineCount() - 1;
  if (lastLine === 0 && state.editor.getLine(0) === '') return;
  const lastCh = state.editor.getLine(lastLine).length;
  state.editor.replaceRange('', { line: 0, ch: 0 }, { line: lastLine, ch: lastCh });
}
btnWrapToggle.addEventListener('click', () => { setWrap(!state.wrapEnabled); closeAllMenus(); });
btnAutoPreviewToggle.addEventListener('click', () => { setAutoPreview(!state.autoPreviewEnabled); closeAllMenus(); });
btnFormat.addEventListener('click', () => { closeAllMenus(); formatCode(); });
btnClearCode.addEventListener('click', () => { closeAllMenus(); clearCode(); });

/* =========================================================
 * 11. 分屏布局（splitter 拖动 / 双击恢复默认）
 * ========================================================= */
let splitDragging = false, splitMoved = false;
let splitStartY = 0, splitStartH = 0;
let lastDownTime = 0, lastDownY = 0;
const DBLCLICK_MS = 350, DBLCLICK_DIST = 10;

function applySplit() {
  const EPS = 0.0001;
  const dragging = splitDragging;
  const previewHidden = !dragging && state.splitRatio <= EPS;
  const editorHidden = !dragging && state.splitRatio >= 1 - EPS;
  if (previewHidden) {
    previewWrap.style.flex = '0 0 0px'; previewWrap.style.minHeight = '0';
    editorWrap.style.flex = '1 1 0'; editorWrap.style.minHeight = '100px'; editorWrap.style.overflow = '';
  } else if (editorHidden) {
    previewWrap.style.flex = '1 1 0'; previewWrap.style.minHeight = '80px';
    editorWrap.style.flex = '0 0 0px'; editorWrap.style.minHeight = '0'; editorWrap.style.overflow = 'hidden';
  } else {
    const minP = dragging ? 0 : 80; const minE = dragging ? 0 : 100;
    previewWrap.style.flex = (state.splitRatio * 100) + ' 1 0'; previewWrap.style.minHeight = minP + 'px';
    editorWrap.style.flex = ((1 - state.splitRatio) * 100) + ' 1 0'; editorWrap.style.minHeight = minE + 'px'; editorWrap.style.overflow = '';
  }
  const visible = !editorHidden;
  if (state.editor && visible !== state.lastEditorVisible) {
    state.lastEditorVisible = visible;
    if (visible) requestAnimationFrame(() => { try { state.editor.refresh(); } catch (_) {} });
  }
  if (!dragging) { try { localStorage.setItem(SPLIT_KEY, String(state.splitRatio)); } catch (_) {} }
}
function refreshEditorSoon() { if (state.editor) requestAnimationFrame(() => { try { state.editor.refresh(); } catch (_) {} }); }

function onSplitDown(e) {
  if (e.target.closest('.tool-btn, .menu, .menu__item')) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const now = Date.now();
  if (now - lastDownTime < DBLCLICK_MS && Math.abs(e.clientY - lastDownY) < DBLCLICK_DIST) {
    lastDownTime = 0; lastDownY = 0; splitDragging = false; state.splitRatio = 0.8; applySplit(); refreshEditorSoon(); return;
  }
  lastDownTime = now; lastDownY = e.clientY;
  splitDragging = true; splitMoved = false; splitStartY = e.clientY;
  splitStartH = previewWrap.getBoundingClientRect().height;
  try { splitterEl.setPointerCapture(e.pointerId); } catch (_) {}
  document.body.style.cursor = 'ns-resize'; document.body.style.userSelect = 'none';
}
function onSplitMove(e) {
  if (!splitDragging) return;
  const dy = e.clientY - splitStartY;
  if (!splitMoved && Math.abs(dy) < 3) return;
  splitMoved = true;
  const appRect = appEl.getBoundingClientRect();
  const splitterH = splitterEl.getBoundingClientRect().height;
  const totalH = appRect.height - splitterH;
  state.splitRatio = clamp((splitStartH + dy) / totalH, 0, 1);
  applySplit();
}
function onSplitUp(e) {
  if (!splitDragging) return;
  splitDragging = false;
  try { splitterEl.releasePointerCapture(e.pointerId); } catch (_) {}
  document.body.style.cursor = ''; document.body.style.userSelect = '';
  if (splitMoved) {
    lastDownTime = 0; lastDownY = 0; splitMoved = false;
    if (state.splitRatio <= 0.10) state.splitRatio = 0;
    else if (state.splitRatio >= 0.90) state.splitRatio = 1;
  }
  applySplit();
  if (splitMoved) refreshEditorSoon();
}
splitterEl.addEventListener('pointerdown', onSplitDown);
splitterEl.addEventListener('pointermove', onSplitMove);
splitterEl.addEventListener('pointerup', onSplitUp);
splitterEl.addEventListener('pointercancel', onSplitUp);

// 移动端手势 / 触摸 / 双击防护
['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => { document.addEventListener(evt, e => e.preventDefault(), { passive: false }); });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

function installDoubleTapGuard(el, opts) {
  opts = opts || {};
  el.addEventListener('mousedown', e => { if (e.detail >= 2 && !e.target.closest('.tool-btn, .menu, .menu__item')) e.preventDefault(); });
  el.addEventListener('dblclick', e => { e.preventDefault(); });
  if (opts.touch) {
    let lastEnd = 0;
    el.addEventListener('touchend', e => {
      if (e.target.closest('.tool-btn, .menu, .menu__item, .view-controls, .preview-menu-wrap, .zoom-btn, .zoom-label, .bg-btn')) return;
      const now = Date.now();
      if (now - lastEnd < 300) e.preventDefault();
      lastEnd = now;
    }, { passive: false });
  }
}
installDoubleTapGuard(splitterEl, { touch: true });

/* =========================================================
 * 12. 菜单管理（打开 / 关闭 / 全局点击）
 * ========================================================= */
function closeAllMenus() {
  menuRight.hidden = true; menuLeft.hidden = true; previewMenu.hidden = true;
  if (menuAssets) menuAssets.hidden = true;
  if (aiModelPopup) aiModelPopup.hidden = true;
  btnMenuRight.setAttribute('aria-expanded', 'false');
  btnMenuLeft.setAttribute('aria-expanded', 'false');
  btnPreviewMenu.setAttribute('aria-expanded', 'false');
  if (btnAssetsMenu) btnAssetsMenu.setAttribute('aria-expanded', 'false');
}
function openMenu(menu, btn) {
  closeAllMenus();
  menu.hidden = false;
  menu.style.top = 'calc(100% + 6px)';
  menu.style.bottom = 'auto';
  menu.style.maxHeight = '';
  menu.style.overflowY = '';
  btn.setAttribute('aria-expanded', 'true');
  const btnRect = btn.getBoundingClientRect();
  const menuH = menu.offsetHeight;
  const spaceBelow = window.innerHeight - btnRect.bottom;
  if (spaceBelow < menuH + 12) {
    menu.style.top = 'auto';
    menu.style.bottom = 'calc(100% + 6px)';
    const spaceAbove = btnRect.top;
    if (spaceAbove < menuH + 12) {
      menu.style.maxHeight = Math.max(spaceAbove - 12, 120) + 'px';
      menu.style.overflowY = 'auto';
    }
  }
}
btnMenuRight.addEventListener('click', e => { e.stopPropagation(); if (menuRight.hidden) openMenu(menuRight, btnMenuRight); else closeAllMenus(); });
btnMenuLeft.addEventListener('click', e => { e.stopPropagation(); if (menuLeft.hidden) openMenu(menuLeft, btnMenuLeft); else closeAllMenus(); });
btnPreviewMenu.addEventListener('click', e => { e.stopPropagation(); if (previewMenu.hidden) openMenu(previewMenu, btnPreviewMenu); else closeAllMenus(); });

document.addEventListener('pointerdown', e => {
  if (e.target.closest('.ai-modal')) return;
  if (e.target.closest('#btnAIModelPlus')) return;
  if (e.target.closest('#aiModelPopup')) return;
  if (e.target.closest('.menu, #btnMenuRight, #btnPreviewMenu, #btnMenuLeft, #btnAssetsMenu')) return;
  const anyOpen = !menuRight.hidden || !previewMenu.hidden || !menuLeft.hidden || !menuAssets.hidden || (aiModelPopup && !aiModelPopup.hidden);
  closeAllMenus();
  if (e.target.closest('#previewWrap') && !e.target.closest('.preview-menu-wrap, .view-controls')) { blurActiveElement(); return; }
  if (!aiPane.hidden && e.target.closest('.ai-pane') && !e.target.closest('.ai-input-row, .ai-result')) { blurActiveElement(); return; }
  if (anyOpen) blurActiveElement();
});

/* =========================================================
 * 13. 引擎切换（p5.js / three.js）
 * ========================================================= */
function updateSwitchEngineLabel() {
  if (!btnSwitchEngine) return;
  btnSwitchEngine.textContent = state.engine === 'p5' ? '切换 three.js' : '切换 p5.js';
}
function updateAIEmptyHint() {
  const empty = aiMessagesEl.querySelector('.ai-empty');
  if (!empty) return;
  empty.innerHTML = state.engine === 'three'
    ? '描述你想要的 three.js 效果<br>如"创建一个旋转的彩色立方体"'
    : '描述你想要的 p5.js 效果<br>如"做一个蓝色粒子旋转效果"';
}
function switchEngine() {
  if (state.isRecording) { showToast('录制中，无法切换引擎'); return; }
  saveDraft();
  const next = state.engine === 'p5' ? 'three' : 'p5';
  state.engine = next;
  try { localStorage.setItem(ENGINE_KEY, next); } catch (_) {}
  const saved = loadDraft();
  state.editor.setValue(saved != null ? saved : buildTemplate(next));
  saveDraft();
  state.aiHistory = [];
  state.pendingError = null;
  updateSwitchEngineLabel();
  updateAIEmptyHint();
  updateAIImageBar();
  updatePreview(true);
  showToast('已切换到 ' + (next === 'p5' ? 'p5.js' : 'three.js'));
  closeAllMenus();
}
if (btnSwitchEngine) {
  btnSwitchEngine.addEventListener('click', () => { closeAllMenus(); switchEngine(); });
}

/* =========================================================
 * 14. 草稿 / 持久化
 * ========================================================= */
function draftKey(engine) { return 'p5-editor.draft.' + (engine || state.engine) + '.v2'; }
function saveDraft() {
  try { localStorage.setItem(draftKey(), JSON.stringify({ code: state.editor ? state.editor.getValue() : '' })); } catch (_) {}
}
function loadDraft() {
  try {
    const s = localStorage.getItem(draftKey());
    if (!s) return null;
    const d = JSON.parse(s);
    if (d && typeof d.code === 'string') return d.code;
  } catch (_) {}
  return null;
}
function migrateDraftIfNeeded() {
  try {
    const oldKey = 'p5-editor.draft.v2';
    const p5Key = 'p5-editor.draft.p5.v2';
    const oldVal = localStorage.getItem(oldKey);
    if (oldVal && !localStorage.getItem(p5Key)) localStorage.setItem(p5Key, oldVal);
    if (oldVal) localStorage.removeItem(oldKey);
  } catch (_) {}
}

/* =========================================================
 * 15. 文件保存：PNG / HTML / 录制 MP4
 * ========================================================= */
function dataURLToBlob(dataURL) {
  const parts = dataURL.split(',');
  const m = parts[0].match(/:(.*?);/);
  const mime = m ? m[1] : 'image/png';
  const bstr = atob(parts[1]);
  const n = bstr.length;
  const u8arr = new Uint8Array(n);
  for (let i = 0; i < n; i++) u8arr[i] = bstr.charCodeAt(i);
  return new Blob([u8arr], { type: mime });
}
function isIOSDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function fallbackDownloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  a.rel = 'noopener'; a.style.display = 'none';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function capturePNG() {
  let canvas = null;
  try {
    const doc = previewEl.contentDocument;
    if (doc) canvas = doc.querySelector('canvas');
  } catch (_) {}
  if (!canvas) { showToast('无法获取画布，请稍后重试'); return; }
  const filename = timestampFilename('sketch', 'png');
  try {
    const dataURL = canvas.toDataURL('image/png');
    if (!dataURL || dataURL === 'data:,' || dataURL.length < 100) { showToast('画布过大，无法导出'); return; }
    const blob = dataURLToBlob(dataURL);
    if (isIOSDevice()) {
      try {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file] }).catch((err) => {
            if (err && err.name === 'AbortError') return;
            fallbackDownloadBlob(blob, filename);
          });
          return;
        }
      } catch (_) {}
    }
    fallbackDownloadBlob(blob, filename);
  } catch (err) {
    if (err && err.name === 'SecurityError') showToast('画布被跨域资源污染，无法导出');
    else showToast('保存 PNG 失败：' + (err && err.message || '未知错误'));
  }
}
function guessMime(filename, fallback) {
  const ext = String(filename).split('.').pop().toLowerCase();
  const map = { html: 'text/html', htm: 'text/html', mp4: 'video/mp4', webm: 'video/webm', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
  return map[ext] || fallback || 'application/octet-stream';
}
function shareOrDownload(blob, filename, onDone) {
  const mime = blob.type && blob.type.indexOf('application/octet-stream') === -1 ? blob.type : guessMime(filename, blob.type);
  let file = null;
  try { file = new File([blob], filename, { type: mime }); } catch (_) {}
  const isCoarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const canShareFiles = !!(isCoarse && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  if (canShareFiles) {
    navigator.share({ files: [file] })
      .then(() => { onDone && onDone('shared'); })
      .catch(err => {
        if (err && err.name === 'AbortError') { onDone && onDone('cancelled'); return; }
        try { fallbackDownloadBlob(blob, filename); onDone && onDone('downloaded'); }
        catch (_) { onDone && onDone('failed', err); }
      });
    return;
  }
  fallbackDownloadBlob(blob, filename);
  onDone && onDone('downloaded');
}
function saveHTML() {
  const code = state.editor.getValue();
  const html = buildRuntimeHTML(code, true, state.engine);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = timestampFilename('sketch', 'html');
  shareOrDownload(blob, filename, (result, err) => {
    if (result === 'failed') showToast('保存失败，请重试' + (err && err.message ? '：' + err.message : ''));
  });
}
function setEditorReadOnly(on) { if (state.editor) state.editor.setOption('readOnly', on ? 'nocursor' : false); }
function updateRecordButton() {
  if (state.isRecording) {
    btnRecordMP4.textContent = '停止录制';
    btnRecordMP4.classList.add('is-recording');
    btnRecordMP4.classList.remove('is-ready');
    btnDiscardRecord.hidden = true;
  } else if (state.pendingRecord) {
    btnRecordMP4.textContent = state.pendingRecord.isMP4 ? '下载 MP4' : '下载 WebM';
    btnRecordMP4.classList.remove('is-recording');
    btnRecordMP4.classList.add('is-ready');
    btnDiscardRecord.hidden = false;
  } else {
    btnRecordMP4.textContent = '录制 MP4';
    btnRecordMP4.classList.remove('is-recording', 'is-ready');
    btnDiscardRecord.hidden = true;
  }
}
function handleRecordClick() {
  if (state.isRecording) { postToIframe('record-stop'); return; }
  if (state.pendingRecord) {
    const { blob, filename } = state.pendingRecord;
    shareOrDownload(blob, filename, (result, err) => {
      if (result === 'shared' || result === 'downloaded') { state.pendingRecord = null; updateRecordButton(); }
      else if (result === 'failed') showToast('保存失败，请重试' + (err && err.message ? '：' + err.message : ''));
    });
    return;
  }
  postToIframe('record-start');
}
btnSave.addEventListener('click', () => { closeAllMenus(); saveHTML(); });
btnSavePNG.addEventListener('click', () => { closeAllMenus(); capturePNG(); });
btnRecordMP4.addEventListener('click', () => { closeAllMenus(); handleRecordClick(); });
btnDiscardRecord.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!state.pendingRecord) return;
  state.pendingRecord = null; updateRecordButton(); closeAllMenus();
});

/* =========================================================
 * 16. AI 面板：打开关闭 / 图片附件栏 / 模型列表
 * ========================================================= */
function openAIPanel() {
  aiPane.hidden = false;
  if (state.cmWrapper) state.cmWrapper.style.display = 'none';
  btnAI.classList.add('is-active');
  btnAI.innerHTML = ICON_CODE;
  btnAI.title = '代码编辑';
  btnAI.setAttribute('aria-label', '代码编辑');
  updateSendState(); updateAIImageBar();
  setTimeout(() => { try { aiInput.focus(); } catch (_) {} }, 80);
}
function closeAIPanel() {
  aiPane.hidden = true;
  if (state.cmWrapper) state.cmWrapper.style.display = '';
  btnAI.classList.remove('is-active');
  btnAI.innerHTML = ICON_AI;
  btnAI.title = 'AI 助手';
  btnAI.setAttribute('aria-label', 'AI 助手');
  try { aiInput.blur(); } catch (_) {}
  if (state.editor) requestAnimationFrame(() => { try { state.editor.refresh(); } catch (_) {} });
}
function updateSendState() { btnAISend.disabled = state.aiSending || !isAIConfigured(state.aiConfig.current); }

function updateAIImageBar() {
  const selected = state.uploadedImages.filter(i => i.selected);
  if (selected.length === 0) { aiImageBar.hidden = true; return; }
  aiImageBar.hidden = false; aiImageBar.innerHTML = '';
  const id = state.aiConfig.current;
  const canVision = id && isAIConfigured(id) && modelCanVision(id);
  const attached = canVision ? selected.slice(0, IMG_ATTACH_LIMIT) : [];
  const overLimit = canVision ? selected.slice(IMG_ATTACH_LIMIT) : [];
  let prefix;
  if (!id) prefix = '📎 未选择模型';
  else if (!canVision) prefix = '📎 当前模型不支持图片，仅发送文本';
  else if (overLimit.length > 0) prefix = `📎 本次发送 ${attached.length} 张（已选 ${selected.length}，超出 ${overLimit.length} 张未发）`;
  else prefix = `📎 本次发送 ${attached.length} 张`;
  const text = document.createElement('span');
  text.className = 'ai-image-bar__text'; text.textContent = prefix; aiImageBar.appendChild(text);
  selected.forEach(img => {
    const chip = document.createElement('span');
    chip.className = 'ai-image-bar__chip';
    if (!canVision) chip.classList.add('is-disabled');
    else if (overLimit.includes(img)) chip.classList.add('is-over');
    chip.textContent = img.name; chip.title = img.name; aiImageBar.appendChild(chip);
  });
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
  const vw = vv ? vv.width : window.innerWidth;
  const actualTop = rect.top + offsetTop;
  const actualBottom = rect.bottom + offsetTop;
  const actualLeft = rect.left + offsetLeft;
  const spaceAbove = actualTop;
  const spaceBelow = window.innerHeight - actualBottom;
  let top, left;
  if (spaceAbove >= popupH + gap || spaceAbove >= spaceBelow) top = actualTop - popupH - gap;
  else top = actualBottom + gap;
  left = actualLeft;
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
    const isCurrent = state.aiConfig.current === id;
    const item = document.createElement('div');
    item.className = 'ai-model-item' + (isCurrent ? ' is-current' : '');
    const nameSpan = document.createElement('span');
    nameSpan.className = 'ai-model-name'; nameSpan.textContent = getModelLabel(id); item.appendChild(nameSpan);
    const statusSpan = document.createElement('span');
    if (isCurrent) { statusSpan.className = 'ai-model-status is-ok'; statusSpan.textContent = '✓ 当前'; }
    else if (configured) { statusSpan.className = 'ai-model-status is-muted'; statusSpan.textContent = '已配置'; }
    else { statusSpan.className = 'ai-model-status is-none'; statusSpan.textContent = '未配置'; }
    item.appendChild(statusSpan);
    const editBtn = document.createElement('button');
    editBtn.type = 'button'; editBtn.className = 'ai-model-edit'; editBtn.textContent = '⚙'; editBtn.title = '编辑配置';
    editBtn.addEventListener('click', (e) => { e.stopPropagation(); aiModelPopup.hidden = true; openAISettings(id); });
    item.appendChild(editBtn);
    item.addEventListener('click', () => {
      aiModelPopup.hidden = true;
      if (configured) { state.aiConfig.current = id; saveAIConfig(); updateSendState(); updateAIImageBar(); }
      else openAISettings(id);
    });
    aiModelPopup.appendChild(item);
  });
}

btnAI.addEventListener('click', () => { if (aiPane.hidden) openAIPanel(); else closeAIPanel(); });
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

/* =========================================================
 * 17. AI 配置 / 模型设置弹窗
 * ========================================================= */
function loadAIConfig() {
  try {
    const raw = localStorage.getItem(AI_STORE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (!d || !d.configs) return;
    Object.keys(AI_PRESETS).forEach(id => { const c = d.configs[id]; if (c && c.apiKey) state.aiConfig.configs[id] = c; });
    if (d.current && state.aiConfig.configs[d.current]) state.aiConfig.current = d.current;
  } catch (_) {}
}
function saveAIConfig() { try { localStorage.setItem(AI_STORE_KEY, JSON.stringify(state.aiConfig)); } catch (_) {} }
function isAIConfigured(id) { const c = state.aiConfig.configs[id]; return !!(c && c.apiKey); }
function modelCanTools(id) { const c = state.aiConfig.configs[id]; return !!(c && c.tools); }
function modelCanVision(id) { const c = state.aiConfig.configs[id]; return !!(c && c.vision); }
function getModelLabel(id) {
  const conf = state.aiConfig.configs[id];
  if (id === 'custom' && conf && conf.displayName) return conf.displayName;
  return AI_PRESETS[id].label;
}

function openAISettings(id) {
  const preset = AI_PRESETS[id];
  const conf = state.aiConfig.configs[id];
  state.editingAIModelId = id;
  if (id === 'custom') { aiModalTitle.textContent = '添加自定义模型'; aiModalDisplayNameWrap.hidden = false; aiModalDisplayName.value = (conf && conf.displayName) || ''; }
  else { aiModalTitle.textContent = '配置 ' + preset.label; aiModalDisplayNameWrap.hidden = true; }
  aiModalEndpoint.value = (conf && conf.endpoint) || preset.endpoint || '';
  aiModalModel.value = (conf && conf.model) || preset.model || '';
  aiModalApiKey.value = (conf && conf.apiKey) || '';
  aiModalTools.checked = (conf && typeof conf.tools === 'boolean') ? conf.tools : !!preset.tools;
  aiModalVision.checked = (conf && typeof conf.vision === 'boolean') ? conf.vision : !!preset.vision;
  aiModalDelete.hidden = !conf;
  showModalTestResult('', ''); updateTestBtnState(); aiModal.hidden = false;
  setTimeout(() => { try { aiModalApiKey.focus(); } catch (_) {} }, 60);
}
function closeAISettings() {
  aiModal.hidden = true; state.editingAIModelId = null; showModalTestResult('', '');
  if (state.modalTestAbort) { try { state.modalTestAbort.abort(); } catch (_) {} state.modalTestAbort = null; }
}
function showModalTestResult(type, msg) {
  aiModalTestResultRow.className = 'ai-modal__test-result-row';
  if (!msg) { aiModalTestResultRow.hidden = true; aiModalTestResult.textContent = ''; return; }
  aiModalTestResultRow.hidden = false;
  if (type === 'ok') aiModalTestResultRow.classList.add('is-ok');
  else if (type === 'err') aiModalTestResultRow.classList.add('is-err');
  else if (type === 'loading') aiModalTestResultRow.classList.add('is-loading');
  aiModalTestResult.textContent = msg;
}
function updateTestBtnState() {
  const hasEndpoint = aiModalEndpoint.value.trim().length > 0;
  const hasKey = aiModalApiKey.value.trim().length > 0;
  aiModalTest.disabled = !(hasEndpoint && hasKey);
}
async function testAIConnection() {
  const endpoint = aiModalEndpoint.value.trim();
  const model = aiModalModel.value.trim();
  const apiKey = aiModalApiKey.value.trim();
  if (!endpoint) { showModalTestResult('err', '请填写 API Endpoint'); return; }
  if (!apiKey) { showModalTestResult('err', '请填写 API Key'); return; }
  if (state.modalTestAbort) { try { state.modalTestAbort.abort(); } catch (_) {} }
  state.modalTestAbort = new AbortController();
  const abortCtrl = state.modalTestAbort;
  const timeoutId = setTimeout(() => { try { abortCtrl.abort(); } catch (_) {} }, 15000);
  aiModalTest.disabled = true; aiModalTest.textContent = '测试中…'; showModalTestResult('loading', '正在连接…');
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
    } else { showModalTestResult('ok', '✓ 连接正常'); }
  } catch (err) {
    clearTimeout(timeoutId);
    if (err && err.name === 'AbortError') showModalTestResult('err', '连接超时（15 秒）');
    else showModalTestResult('err', '无法连接，请检查网络或 Endpoint 地址');
  } finally {
    aiModalTest.disabled = false; aiModalTest.textContent = '测试连接'; state.modalTestAbort = null;
  }
}

aiModalCancel.addEventListener('click', closeAISettings);
aiModalSave.addEventListener('click', () => {
  const id = state.editingAIModelId;
  if (!id) return;
  const endpoint = aiModalEndpoint.value.trim();
  const model = aiModalModel.value.trim();
  const apiKey = aiModalApiKey.value.trim();
  if (!endpoint) { showToast('请填写 API Endpoint'); return; }
  if (!apiKey) { showToast('请填写 API Key'); return; }
  const conf = { endpoint, model, apiKey, tools: !!aiModalTools.checked, vision: !!aiModalVision.checked };
  if (id === 'custom') conf.displayName = aiModalDisplayName.value.trim() || '自定义';
  state.aiConfig.configs[id] = conf;
  state.aiConfig.current = id;
  saveAIConfig(); closeAISettings(); updateSendState(); updateAIImageBar();
});
aiModalDelete.addEventListener('click', () => {
  const id = state.editingAIModelId;
  if (!id) return;
  if (!confirm('删除「' + getModelLabel(id) + '」的配置？')) return;
  delete state.aiConfig.configs[id];
  if (state.aiConfig.current === id) state.aiConfig.current = null;
  saveAIConfig(); closeAISettings(); updateSendState(); updateAIImageBar();
});
aiModalTest.addEventListener('click', testAIConnection);
aiModalEndpoint.addEventListener('input', updateTestBtnState);
aiModalApiKey.addEventListener('input', updateTestBtnState);

/* =========================================================
 * 18. 错误修复弹窗
 * ========================================================= */
errorModalCancel.addEventListener('click', () => {
  errorModal.hidden = true;
  state.pendingError = null;
});

errorModalFix.addEventListener('click', () => {
  errorModal.hidden = true;
  if (!state.pendingError || !state.editor) return;
  const fullCode = state.editor.getValue();
  const startLine = Math.max(0, state.pendingError.line - 8);
  const endLine = Math.min(state.editor.lineCount() - 1, state.pendingError.line + 8);
  let contextCode = '';
  for (let i = startLine; i <= endLine; i++) {
    contextCode += (i + 1) + ': ' + state.editor.getLine(i) + '\n';
  }

  const isAmbiguous =
    !state.pendingError.message ||
    state.pendingError.message === 'Script error.' ||
    state.pendingError.message.indexOf('Script error') >= 0 ||
    state.pendingError.line <= 1;

  const ambiguousHint = isAmbiguous
    ? `\n\n⚠️ 注意：报错信息可能不准确（浏览器安全策略导致，行号可能是兜底的 1）。请优先排查语法错误：括号 \`{}\` 与 \`()\` 配对、引号闭合、函数体是否完整，再考虑运行时错误。不要仅根据"附近代码"动手。\n`
    : '';

  const engineHint = state.engine === 'three'
    ? `\n\n⚠️ 这是 three.js 代码：请检查 Scene / Camera / Renderer 是否在 animate 之前初始化；OrbitControls 是否在 renderer.domElement 已就绪后创建；animate 循环是否用 requestAnimationFrame；resize 时是否更新 camera.aspect 和 renderer.setSize。\n`
    : '';

  const langName = state.engine === 'three' ? 'three.js' : 'p5.js';
  const prompt = `我的 ${langName} 代码在运行时报错（预览上报行号参考第 ${state.pendingError.line} 行），错误信息是："${state.pendingError.message}"。
报错附近代码（第 ${startLine + 1}～${endLine + 1} 行）：
\`\`\`js
${contextCode}
\`\`\`
当前完整代码：
\`\`\`js
${fullCode}
\`\`\`
${ambiguousHint}${engineHint}请修复错误并返回**完整可运行的 ${langName} 代码**，用 \`\`\`js 代码块包裹，不要省略已有结构。`;

  state.pendingError.replaceFull = true;
  if (aiPane.hidden) openAIPanel();
  sendAIMessage(prompt);
});

/* =========================================================
 * 19. AI 消息渲染 / 历史裁剪
 * ========================================================= */
function appendAIMsg(role, text) {
  const div = document.createElement('div');
  div.className = 'ai-msg ai-msg--' + role;
  div.textContent = text;
  aiMessagesEl.appendChild(div);
  aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
  return div;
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
  pre.className = 'ai-result__code'; pre.textContent = code; box.appendChild(pre);
  const actions = document.createElement('div');
  actions.className = 'ai-result__actions';
  const applyBtn = document.createElement('button');
  applyBtn.type = 'button'; applyBtn.className = 'ai-result__btn ai-result__btn--primary'; applyBtn.textContent = '应用到编辑器';
  applyBtn.addEventListener('click', () => {
    if (!state.editor) return;
    state.editor.setValue(code); saveDraft(); closeAIPanel(); updatePreview(); showToast('已应用到编辑器');
  });
  actions.appendChild(applyBtn);
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button'; copyBtn.className = 'ai-result__btn'; copyBtn.textContent = '复制';
  copyBtn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code); showToast('已复制'); }
    catch (_) { showToast('复制失败'); }
  });
  actions.appendChild(copyBtn);
  box.appendChild(actions); wrap.appendChild(box);
  aiMessagesEl.appendChild(wrap); aiMessagesEl.scrollTop = aiMessagesEl.scrollHeight;
}
function clearAIEmptyHint() {
  const empty = aiMessagesEl.querySelector('.ai-empty');
  if (empty) empty.remove();
}
function trimAiHistory() {
  const MAX_TURNS = 5;
  let userCount = 0;
  for (let i = state.aiHistory.length - 1; i >= 0; i--) {
    if (state.aiHistory[i].role === 'user') {
      userCount++;
      if (userCount > MAX_TURNS) {
        state.aiHistory.splice(0, i);
        return;
      }
    }
  }
}

/* =========================================================
 * 20. AI 图片分析工具（给 LLM 用）
 * ========================================================= */
function extractCodeFromText(text) {
  if (!text) return '';
  const fence = text.match(/```(?:js|javascript)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  return text.trim();
}
function getImageMetaByDataURL(dataURL) {
  return new Promise(resolve => {
    const im = new Image();
    im.onload = () => resolve({ width: im.naturalWidth, height: im.naturalHeight, ratio: +(im.naturalWidth / im.naturalHeight).toFixed(3) });
    im.onerror = () => resolve(null);
    im.src = dataURL;
  });
}
function extractPalette(dataURL, count) {
  return new Promise(resolve => {
    const im = new Image();
    im.onload = () => {
      const size = 32;
      const cv = document.createElement('canvas');
      cv.width = size; cv.height = size;
      const ctx = cv.getContext('2d');
      try { ctx.drawImage(im, 0, 0, size, size); } catch (_) { resolve([]); return; }
      let px;
      try { px = ctx.getImageData(0, 0, size, size).data; } catch (_) { resolve([]); return; }
      const map = new Map();
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] < 128) continue;
        const r = px[i] & 0xF0; const g = px[i + 1] & 0xF0; const b = px[i + 2] & 0xF0;
        const key = r + ',' + g + ',' + b;
        map.set(key, (map.get(key) || 0) + 1);
      }
      const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, count);
      resolve(sorted.map(([k]) => {
        const [r, g, b] = k.split(',').map(Number);
        return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
      }));
    };
    im.onerror = () => resolve([]);
    im.src = dataURL;
  });
}
async function toolGetImageMeta(args) {
  const names = Array.isArray(args.names) ? args.names : [];
  const targets = names.length
    ? names.map(n => state.uploadedImages.find(i => i.name === n)).filter(Boolean)
    : state.uploadedImages.filter(i => i.selected).slice(0, IMG_ATTACH_LIMIT);
  const result = {};
  for (const img of targets) {
    const meta = await getImageMetaByDataURL(img.dataURL);
    if (meta) result[img.name] = meta;
  }
  return { ok: true, data: result };
}
async function toolGetImageColors(args) {
  const names = Array.isArray(args.names) ? args.names : [];
  const count = Math.max(1, Math.min(8, Number(args.count) || 5));
  const targets = names.length
    ? names.map(n => state.uploadedImages.find(i => i.name === n)).filter(Boolean)
    : state.uploadedImages.filter(i => i.selected).slice(0, IMG_ATTACH_LIMIT);
  const result = {};
  for (const img of targets) result[img.name] = await extractPalette(img.dataURL, count);
  return { ok: true, data: result };
}

/* =========================================================
 * 21. AI 系统提示词 / 工具定义 / 图片清单
 * ========================================================= */
function getP5SystemPrompt(useTools) {
  const base = `你是 p5.js 专家。根据用户描述生成可直接运行的 p5.js 代码。

规则：
1. 代码必须完整可运行：包含 setup/draw，使用 createCanvas(windowWidth, windowHeight)，windowResized 里 resizeCanvas。
2. 图片资源只能通过 imageUrl['名'] / imageMax['名'] / imageMin['名'] 引用，名字必须来自用户消息开头的"可用图片"清单。
   - imageUrl：原图，传尺寸时按尺寸拉伸
   - imageMax：cover，填满目标区域裁边不变形
   - imageMin：contain，完整显示留边不变形
   不要用 preload 加载网络图片。
3. 其他资源（音频、视频、数据文件）通过 src['名'] 引用，名字见清单（如果有）。
4. 若用户要求按图片比例建画布：在 setup 里读 img.width/img.height 计算尺寸，绝不硬编码。
5. 禁止引入外部库，只使用 p5 1.x 语法。`;

  if (useTools) {
    return base + `

6. 必须调用工具进行修改，不要直接回复代码文本。根据场景选择合适的工具：
   - write_p5_code：从零开始写，或进行全量重写、大范围修改时使用。mode="replace" 仅在用户明确说"完全替换""覆盖""直接改"时使用；否则用默认 preview 让用户确认。
   - append_code：用户明确要求"追加""再加一段""在末尾添加"时使用。
   - replace_selection：用户要求修改特定代码片段、或修复报错时，调用此工具替换编辑器中当前选中的代码。
   - get_image_meta / get_image_colors：需要分析图片时调用。`;
  }
  return base + `

6. 直接回复代码，用 \`\`\`js 代码块包裹，不要加多余解释。`;
}

// 【本次变更】规则 2 增加 loader 列表；规则 6 增加模型加载模板
function getThreeSystemPrompt(useTools) {
  const base = `你是 three.js 专家。根据用户描述生成可直接运行的 three.js 代码。

规则：
1. 代码必须完整可运行：包含 Scene / Camera / Renderer 初始化、窗口 resize 处理、requestAnimationFrame 动画循环。
2. 使用全局 THREE 命名空间（如 new THREE.Scene()），不要 import 或 require。可用库：THREE 核心 + THREE.OrbitControls + THREE.GLTFLoader + THREE.OBJLoader + THREE.STLLoader（均已预加载）。其他 addons 不可用。
3. 渲染器：使用 new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })，把 renderer.domElement 挂到 document.body。preserveDrawingBuffer 保证 PNG 导出有效。
4. 响应式：window.addEventListener('resize', ...) 更新 camera.aspect 和 renderer.setSize；或者用 window.innerWidth / window.innerHeight 在 animate 里检查。
5. 图片资源：imageUrl['名字']，来自"可用图片"清单。用 new THREE.TextureLoader().load(imageUrl['名字']) 加载纹理。three.js 下没有 imageMax / imageMin，不要使用。
6. 其他资源（音频、视频、数据、3D 模型）：src['名']。
   - 3D 模型（type=model）用对应 loader 加载。常用模板：
     // GLB（推荐，单文件自包含，支持动画/材质/骨骼）
     new THREE.GLTFLoader().load(src['模型名.glb'], (gltf) => {
       scene.add(gltf.scene);
       // 自动 fit 相机（模型尺寸差异大时避免看不见）
       const box = new THREE.Box3().setFromObject(gltf.scene);
       const size = box.getSize(new THREE.Vector3()).length();
       const center = box.getCenter(new THREE.Vector3());
       camera.position.copy(center).add(new THREE.Vector3(size, size, size));
       camera.lookAt(center);
       if (typeof controls !== 'undefined' && controls) controls.target.copy(center);
     });
     // OBJ（无材质，需手动赋 Material）
     new THREE.OBJLoader().load(src['模型名.obj'], (group) => {
       group.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ color: 0x4ade80 }); });
       scene.add(group);
     });
     // STL（纯几何体，需手动赋 Material）
     new THREE.STLLoader().load(src['模型名.stl'], (geometry) => {
       const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x4ade80 }));
       scene.add(mesh);
     });
   - 不支持 .gltf（外部引用 .bin/纹理，多文件）；不支持 Draco 压缩的 .glb。若用户模型加载失败，先提示此限制再考虑改代码。
7. 不要引入外部库。`;

  if (useTools) {
    return base + `

8. 必须调用工具进行修改，不要直接回复代码文本。根据场景选择合适的工具：
   - write_three_code：从零开始写，或全量重写、大范围修改时使用。mode="replace" 仅在用户明确说"完全替换""覆盖""直接改"时使用；否则用默认 preview 让用户确认。
   - append_code：用户明确要求"追加""再加一段""在末尾添加"时使用。
   - replace_selection：用户要求修改特定代码片段、或修复报错时，调用此工具替换编辑器中当前选中的代码。
   - get_image_meta / get_image_colors：需要分析图片时调用。`;
  }
  return base + `

8. 直接回复代码，用 \`\`\`js 代码块包裹，不要加多余解释。`;
}

function getSystemPrompt(useTools, engine) {
  engine = engine || state.engine;
  return engine === 'three' ? getThreeSystemPrompt(useTools) : getP5SystemPrompt(useTools);
}

// 【本次变更】three 引擎 + 有模型资源时，额外提示 loader 映射
function buildImageManifest(useVision, attached, engine) {
  engine = engine || state.engine;
  if (state.uploadedImages.length === 0 && state.importedAssets.length === 0) return '';
  const lines = ['【可用资源】'];
  if (state.uploadedImages.length > 0) {
    lines.push('图片：');
    state.uploadedImages.forEach((img) => {
      let status;
      if (!img.selected) status = '（未启用）';
      else if (!useVision) status = '（已选，本次仅文本）';
      else if (attached.some(a => a.name === img.name)) status = '（已附件）';
      else status = '（已选，超出上限）';
      lines.push(`- ${img.name}${status}`);
    });
    if (engine === 'three') {
      lines.push(`图片引用方式：imageUrl['名字']（three.js 下无 imageMax / imageMin）`);
    } else {
      lines.push(`图片引用方式：imageUrl['名字'] / imageMax['名字'] / imageMin['名字']`);
    }
  }
  if (state.importedAssets.length > 0) {
    lines.push('其他资源：');
    state.importedAssets.forEach(asset => { lines.push(`- ${asset.name} (${asset.type})`); });
    lines.push(`其他资源引用方式：src['名字']`);
    if (engine === 'three' && state.importedAssets.some(a => a.type === 'model')) {
      lines.push(`3D 模型（model）：.glb 用 THREE.GLTFLoader，.obj 用 THREE.OBJLoader，.stl 用 THREE.STLLoader`);
    }
  }
  return lines.join('\n');
}

function buildAITools(engine) {
  engine = engine || state.engine;
  const writeToolName = engine === 'three' ? 'write_three_code' : 'write_p5_code';
  const langLabel = engine === 'three' ? 'three.js' : 'p5.js';
  return [
    {
      type: 'function',
      function: {
        name: writeToolName,
        description: '生成完整的 ' + langLabel + ' 代码。编辑器为空白或模板时自动应用到编辑器；编辑器非空时只显示"应用到编辑器"按钮由用户确认，除非 mode="replace" 强制替换。',
        parameters: {
          type: 'object',
          properties: {
            code: { type: 'string', description: '完整 ' + langLabel + ' 代码，不要用 markdown 包裹' },
            explanation: { type: 'string', description: '一两句话说明实现效果' },
            mode: { type: 'string', enum: ['preview', 'replace'], description: '应用模式：preview=用户确认后应用（默认），replace=直接替换编辑器内容' },
            required_images: { type: 'array', items: { type: 'string' }, description: '代码中引用的图片名，无图片则空数组' }
          },
          required: ['code', 'explanation']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'append_code',
        description: '在编辑器现有内容末尾追加代码。适用于：用户明确说"追加""再加一段""在末尾添加"时。',
        parameters: {
          type: 'object',
          properties: {
            code: { type: 'string', description: '要追加的 ' + langLabel + ' 代码片段，不要用 markdown 包裹' }
          },
          required: ['code']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'replace_selection',
        description: '替换编辑器当前选中的文本。适用于：用户要求局部修改，或修复错误时。',
        parameters: {
          type: 'object',
          properties: {
            code: { type: 'string', description: '替换后的 ' + langLabel + ' 代码片段，不要用 markdown 包裹' }
          },
          required: ['code']
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'get_image_meta',
        description: '获取已上传图片的精确像素尺寸和宽高比。需要按图片比例创建画布时调用。',
        parameters: {
          type: 'object',
          properties: {
            names: { type: 'array', items: { type: 'string' }, description: '图片名列表；空数组表示所有已附件图片' }
          }
        }
      }
    },
    {
      type: 'function',
      function: {
        name: 'get_image_colors',
        description: '提取图片的主色调色板。需要根据图片配色生成代码时调用。',
        parameters: {
          type: 'object',
          properties: {
            names: { type: 'array', items: { type: 'string' }, description: '图片名列表；空数组表示所有已附件图片' },
            count: { type: 'integer', description: '色板颜色数量，默认 5，最多 8' }
          }
        }
      }
    }
  ];
}

/* =========================================================
 * 22. AI 对话流程：API 调用 / 工具循环 / 发送消息
 * ========================================================= */
async function callChatAPI(conf, messages, withTools) {
  const body = { model: conf.model, messages, temperature: 0.7 };
  if (withTools) { body.tools = buildAITools(state.engine); body.tool_choice = 'auto'; }

  const ctrl = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    try { ctrl.abort(); } catch (_) {}
  }, AI_REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(conf.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + conf.apiKey },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error('HTTP ' + res.status + (errText ? '：' + errText.slice(0, 300) : ''));
    }
    return await res.json();
  } catch (err) {
    if (timedOut) throw new Error('请求超时（' + (AI_REQUEST_TIMEOUT_MS / 1000) + ' 秒）');
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function runConversation(conf, useTools, useVision) {
  const selectedAll = state.uploadedImages.filter(i => i.selected);
  const attached = (useVision && selectedAll.length > 0) ? selectedAll.slice(0, IMG_ATTACH_LIMIT) : [];
  const apiMessages = [{ role: 'system', content: getSystemPrompt(useTools, state.engine) }];

  for (let i = 0; i < state.aiHistory.length - 1; i++) {
    const h = state.aiHistory[i];
    const msg = { role: h.role, content: h.content };
    if (h.tool_calls) msg.tool_calls = h.tool_calls;
    if (h.tool_call_id) msg.tool_call_id = h.tool_call_id;
    apiMessages.push(msg);
  }

  const currentUser = state.aiHistory[state.aiHistory.length - 1];
  const manifest = buildImageManifest(useVision, attached, state.engine);
  const enrichedText = (manifest ? manifest + '\n\n' : '') + '用户需求：' + currentUser.content;
  let userContent;
  if (attached.length > 0) {
    userContent = [{ type: 'text', text: enrichedText }];
    attached.forEach(img => { userContent.push({ type: 'image_url', image_url: { url: img.dataURL, detail: 'low' } }); });
  } else { userContent = enrichedText; }
  apiMessages.push({ role: 'user', content: userContent });

  const startIndex = apiMessages.length;

  const MAX_ROUNDS = 6;
  let finalCode = null;
  let finalExplain = '';
  let finalWriteMode = 'preview';

  for (let round = 0; round < MAX_ROUNDS; round++) {
    const data = await callChatAPI(conf, apiMessages, useTools);
    const msg = data.choices && data.choices[0] && data.choices[0].message;
    if (!msg) throw new Error('响应格式异常');

    const assistantMsg = { role: 'assistant', content: msg.content || '' };
    if (msg.tool_calls && msg.tool_calls.length) assistantMsg.tool_calls = msg.tool_calls;
    apiMessages.push(assistantMsg);

    if (!msg.tool_calls || msg.tool_calls.length === 0) {
      const code = extractCodeFromText(msg.content || '');
      if (code) { finalCode = code; finalExplain = ''; }
      break;
    }

    for (let ti = 0; ti < msg.tool_calls.length; ti++) {
      const tc = msg.tool_calls[ti];
      const fn = tc.function || {};
      const args = safeParseJSON(fn.arguments || '{}');
      let result;

      if (fn.name === 'write_p5_code' || fn.name === 'write_three_code') {
        if (args.code) {
          finalCode = args.code;
          finalExplain = args.explanation || '';
          finalWriteMode = (args.mode === 'replace') ? 'replace' : 'preview';
        }
        result = { ok: true, message: '代码已接收' };
      } else if (fn.name === 'append_code') {
        if (args.code && state.editor) {
          state.editor.replaceRange('\n\n' + args.code, { line: state.editor.lineCount(), ch: 0 });
          saveDraft(); showToast('已追加代码到末尾');
        }
        result = { ok: true, message: '追加成功' };
      } else if (fn.name === 'replace_selection') {
        if (args.code && state.editor) {
          state.editor.replaceSelection(args.code);
          saveDraft(); showToast('已替换选中代码');
        }
        result = { ok: true, message: '替换成功' };
      } else if (fn.name === 'get_image_meta') {
        try { result = await toolGetImageMeta(args); } catch (e) { result = { ok: false, message: String(e.message || e) }; }
      } else if (fn.name === 'get_image_colors') {
        try { result = await toolGetImageColors(args); } catch (e) { result = { ok: false, message: String(e.message || e) }; }
      } else {
        result = { ok: false, message: 'unknown tool: ' + fn.name };
      }

      apiMessages.push({
        role: 'tool',
        tool_call_id: tc.id || ('call_' + round + '_' + ti),
        content: JSON.stringify(result)
      });
    }
    if (finalCode) break;
  }

  const newMessages = apiMessages.slice(startIndex);

  return { code: finalCode, explanation: finalExplain, newMessages, writeMode: finalWriteMode };
}

async function sendAIMessage(customPrompt) {
  if (state.aiSending) return;
  const prompt = customPrompt || aiInput.value.trim();
  if (!prompt) return;
  const id = state.aiConfig.current;
  if (!id || !isAIConfigured(id)) { showToast('请先选择并配置模型'); return; }
  const conf = state.aiConfig.configs[id];

  state.aiSending = true;
  updateSendState();
  if (!customPrompt) { aiInput.value = ''; aiInput.style.height = '32px'; }
  clearAIEmptyHint();
  appendAIMsg('user', prompt);
  const loadingEl = appendAIMsg('loading', '正在生成…');
  state.aiHistory.push({ role: 'user', content: prompt });
  trimAiHistory();

  const selectedAll = state.uploadedImages.filter(i => i.selected);
  const isErrorFix = !!state.pendingError;
  let useTools = isErrorFix ? false : !!conf.tools;
  let useVision = !!conf.vision && selectedAll.length > 0;
  let lastErr = null, finalCode = null, finalExplain = '';
  let newMessages = [];
  let finalWriteMode = 'preview';
  let visionUnsupported = false;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await runConversation(conf, useTools, useVision);
      finalCode = result.code;
      finalExplain = result.explanation;
      newMessages = result.newMessages || [];
      finalWriteMode = result.writeMode || 'preview';
      conf.tools = useTools;
      if (visionUnsupported) conf.vision = false;
      saveAIConfig();
      break;
    } catch (err) {
      lastErr = err;
      if (err && /超时/.test(String(err.message || ''))) break;
      const msg = String(err && err.message || '');
      const low = msg.toLowerCase();
      if (useVision && (low.includes('image') || low.includes('vision') || low.includes('multimodal'))) {
        useVision = false;
        visionUnsupported = true;
        loadingEl.textContent = '模型不支持图片输入，改为纯文本重试…';
        continue;
      }
      if (useTools && (low.includes('tool') || low.includes('function'))) {
        useTools = false; conf.tools = false; saveAIConfig();
        loadingEl.textContent = '模型不支持工具调用，改为文本模式重试…';
        continue;
      }
      break;
    }
  }

  loadingEl.remove();

  if (finalCode) {
    if (newMessages.length) { state.aiHistory.push(...newMessages); trimAiHistory(); }

    if (state.pendingError && state.pendingError.replaceFull && state.editor) {
      const lastLine = state.editor.lastLine();
      const lastCh = state.editor.getLine(lastLine).length;
      state.editor.operation(() => {
        state.editor.replaceRange(finalCode, { line: 0, ch: 0 }, { line: lastLine, ch: lastCh });
      });
      saveDraft();
      setTimeout(() => updatePreview(true), 100);
      appendAIMsg('ai', '✅ 已更新完整代码并重新运行。');
      state.pendingError = null;
    } else {
      appendAIResult(finalCode, finalExplain);
      const current = state.editor.getValue().trim();
      const isTemplate = current === buildTemplate(state.engine).trim() || current === '';
      const shouldAutoApply = isTemplate || finalWriteMode === 'replace';
      if (shouldAutoApply) { state.editor.setValue(finalCode); saveDraft(); updatePreview(); }
    }
  } else if (!lastErr && useTools) {
    if (newMessages.length) { state.aiHistory.push(...newMessages); trimAiHistory(); }
    updatePreview();
    appendAIMsg('ai', '已完成局部修改。');
  } else {
    state.aiHistory.pop();
    state.pendingError = null;
    const errMsg = lastErr ? (lastErr.message || '未知错误') : 'AI 未返回代码';
    if (lastErr && /超时/.test(errMsg)) {
      appendAIMsg('error', '请求超时（' + (AI_REQUEST_TIMEOUT_MS / 1000) + ' 秒未响应），请检查网络或稍后重试');
    } else {
      appendAIMsg('error', '请求失败：' + errMsg);
    }
  }

  state.aiSending = false;
  updateSendState();
  updateAIImageBar();
}

/* =========================================================
 * 23. 全局事件：快捷键 / iframe message / resize
 * ========================================================= */
btnReset.addEventListener('click', () => {
  closeAllMenus();
  if (state.isRecording) { showToast('录制中，无法重置'); return; }
  if (!confirm('恢复默认将丢失当前代码，确定？')) return;
  state.editor.setValue(buildTemplate(state.engine)); updatePreview(); saveDraft();
});
btnRun.addEventListener('click', runCode);

document.addEventListener('keydown', (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && !e.shiftKey && (e.key === 's' || e.key === 'S')) { e.preventDefault(); saveHTML(); }
  else if (mod && (e.key === 'Enter')) { e.preventDefault(); runCode(); }
  else if (mod && e.shiftKey && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); formatCode(); }
  else if (e.key === 'Escape') { closeAllMenus(); }
});

window.addEventListener('message', e => {
  const d = e.data;
  if (!d) return;
  if (e.source !== previewEl.contentWindow) return;
  if (d.type === 'outside-click') { closeAllMenus(); blurActiveElement(); return; }
  if (d.type === 'p5-error') { showToast(d.message || '库加载失败'); return; }
  if (d.type === 'code-error') {
    if (state.isManualRun) {
      state.pendingError = {
        line: d.lineno || 1,
        message: d.message || '未知错误'
      };
      errorModalText.textContent = `第 ${state.pendingError.line} 行：${state.pendingError.message}`;
      errorModal.hidden = false;
    } else {
      console.warn('[自动预览错误]', d.message, d.lineno ? '行:' + d.lineno : '');
    }
    return;
  }
  if (d.type === 'record-started') { state.isRecording = true; setEditorReadOnly(true); updateRecordButton(); showToast('开始录制…'); }
  else if (d.type === 'record-done') {
    state.isRecording = false; setEditorReadOnly(false);
    if (!(d.buffer instanceof ArrayBuffer)) return;
    const isMP4 = !!d.isMP4;
    const blob = new Blob([d.buffer], { type: isMP4 ? 'video/mp4' : 'video/webm' });
    const filename = timestampFilename('sketch', isMP4 ? 'mp4' : 'webm');
    shareOrDownload(blob, filename, (result) => {
      if (result === 'shared' || result === 'downloaded') { state.pendingRecord = null; updateRecordButton(); }
      else {
        state.pendingRecord = { blob, isMP4, filename }; updateRecordButton();
        if (result === 'failed') showToast('请点击「' + (isMP4 ? '下载 MP4' : '下载 WebM') + '」保存');
      }
    });
  } else if (d.type === 'record-error') {
    state.isRecording = false; setEditorReadOnly(false); updateRecordButton();
    showToast('录制失败：' + (d.message || '未知错误'));
  }
});

window.addEventListener('resize', () => { closeAllMenus(); });

/* =========================================================
 * 24. 初始化
 * ========================================================= */
async function initImages() {
  const saved = await loadImagesFromDB();
  if (saved && saved.length) {
    state.uploadedImages = saved.map(img => ({
      name: img.name, dataURL: img.dataURL || (img.versions && img.versions.url) || '', selected: !!img.selected, type: img.type
    })).filter(img => img.name && img.dataURL);
    state.imgSeq = state.uploadedImages.reduce((max, img) => {
      const m = img.name.match(/^img_(\d+)/);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 0);
    state.imageJSONCache = { key: '', json: '{}' };
    renderImageList(); updatePreview(); updateAIImageBar();
  }
}

function init() {
  migrateDraftIfNeeded();

  try {
    const e = localStorage.getItem(ENGINE_KEY);
    if (e === 'p5' || e === 'three') state.engine = e;
  } catch (_) {}
  updateSwitchEngineLabel();

  state.editor = CodeMirror.fromTextArea($('code'), {
    mode: 'javascript', theme: 'material-darker', lineNumbers: true, indentUnit: 2, tabSize: 2, lineWrapping: false, autofocus: false
  });
  state.editor.setSize('100%', '100%');
  state.cmWrapper = state.editor.getWrapperElement();
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(evt => { state.cmWrapper.addEventListener(evt, e => e.preventDefault(), { passive: false }); });
  state.cmWrapper.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  try { if (localStorage.getItem(WRAP_KEY) === '1') state.wrapEnabled = true; } catch (_) {}
  state.editor.setOption('lineWrapping', state.wrapEnabled); updateWrapLabel();
  try { const v = localStorage.getItem(AUTO_PREVIEW_KEY); state.autoPreviewEnabled = (v !== '0'); } catch (_) {}
  updateAutoPreviewLabel();
  const savedCode = loadDraft();
  state.editor.setValue(savedCode != null ? savedCode : buildTemplate(state.engine));
  state.editor.on('change', () => {
    clearTimeout(state.inputTimer);
    state.inputTimer = setTimeout(() => { saveDraft(); schedulePreview(); }, 500);
  });
  try { const v = parseFloat(localStorage.getItem(SPLIT_KEY)); if (isFinite(v) && v > 0.1 && v < 0.9) state.splitRatio = v; } catch (_) {}
  try { const bg = localStorage.getItem(BG_KEY); if (bg === 'checker' || bg === 'white' || bg === 'dark') state.previewBg = bg; } catch (_) {}
  loadAIConfig(); updateSendState();
  updateAIEmptyHint();
  applySplit(); setPreviewBg(state.previewBg); updateRecordButton(); updatePreview(); blurEditor();
  initImages();
}

init();

})();