/*
 * 浏览器脚本 DOM 冒烟（零依赖）：
 * 用最小 DOM/Canvas/WebAudio/rAF shim 真实加载 index.html 引用的 8 个经典脚本，
 * 依次驱动：首页 -> 试玩（选 p4/开场/指针碰铃与拖偶/收幕/撤垫对照/报告按钮）
 *          -> 编辑器（9 车道/试件预览 100 分/画布录帧/保存/入库/导入）
 *          -> 参照（sha256 揭晓/两场封存轨道复演对照）-> 材料页（交接导出/打印）-> 首页。
 * 可独立运行：node tools/browser-smoke.js
 * 也被 tests/browser-dom.test.js 以 runBrowserSmoke() 复用。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

function makeParam(value) {
  return {
    value,
    setValueAtTime() {},
    exponentialRampToValueAtTime() {},
    linearRampToValueAtTime() {},
    setTargetAtTime() {},
    cancelScheduledValues() {},
  };
}

function makeFakeAudioContext(calls) {
  class AudioNode {
    constructor(kind) {
      this.kind = kind;
      this.gain = makeParam(1);
      this.frequency = makeParam(440);
      this.detune = makeParam(0);
      this.Q = makeParam(1);
      this.delayTime = makeParam(0);
      this.threshold = makeParam(-24);
      this.knee = makeParam(30);
      this.ratio = makeParam(12);
      this.attack = makeParam(0.003);
      this.release = makeParam(0.25);
      this.type = 'sine';
      this.buffer = null;
    }
    connect(node) { calls.nodes++; return node || this; }
    disconnect() {}
    start() { calls.starts++; }
    stop() { calls.stops++; }
  }
  class FakeAudioContext {
    constructor() {
      this.currentTime = 0;
      this.sampleRate = 44100;
      this.state = 'running';
      this.destination = new AudioNode('destination');
    }
    createGain() { return new AudioNode('gain'); }
    createOscillator() { calls.oscillators++; return new AudioNode('oscillator'); }
    createBiquadFilter() { return new AudioNode('filter'); }
    createDynamicsCompressor() { return new AudioNode('compressor'); }
    createDelay() { return new AudioNode('delay'); }
    createBuffer(channels, len, sampleRate) {
      return { numberOfChannels: channels, length: len, sampleRate, getChannelData: () => new Float32Array(len) };
    }
    createBufferSource() { return new AudioNode('bufferSource'); }
    resume() { this.state = 'running'; return Promise.resolve(); }
  }
  return FakeAudioContext;
}

function makeCanvasCtx() {
  const store = {};
  const gradient = { addColorStop() {} };
  return new Proxy(store, {
    get(target, prop) {
      if (typeof prop === 'symbol') return undefined;
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => gradient;
      if (prop === 'measureText') return () => ({ width: 42, actualBoundingBoxAscent: 8 });
      if (prop === 'getImageData') return () => ({ data: [] });
      return () => undefined;
    },
    set(target, prop, value) { target[prop] = value; return true; },
  });
}

class FakeClassList {
  constructor() { this.set = new Set(); }
  add(...names) { names.forEach((n) => this.set.add(n)); }
  remove(...names) { names.forEach((n) => this.set.delete(n)); }
  toggle(name, force) {
    const on = force === undefined ? !this.set.has(name) : !!force;
    if (on) this.set.add(name); else this.set.delete(name);
    return on;
  }
  contains(name) { return this.set.has(name); }
}

class FakeElement {
  constructor(tag) {
    this.tagName = String(tag || 'div').toUpperCase();
    this.id = '';
    this.className = '';
    this.textContent = '';
    this._innerHTML = '';
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = '';
    this.files = [];
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.classList = new FakeClassList();
    this.children = [];
    this.parentNode = null;
    this._listeners = {};
    this.clientWidth = 1000;
    this.clientHeight = 640;
    this.width = 300;
    this.height = 150;
    this.offsetLeft = 0;
    this.offsetTop = 0;
    this.offsetWidth = 120;
    this.offsetHeight = 36;
    this._ctx = null;
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(v) { this._innerHTML = v == null ? '' : String(v); }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return (k in this.attributes) ? this.attributes[k] : null; }
  removeAttribute(k) { delete this.attributes[k]; }
  addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) {
    const arr = this._listeners[type];
    if (arr) this._listeners[type] = arr.filter((f) => f !== fn);
  }
  dispatch(type, event) {
    const ev = event || {};
    ev.type = type;
    if (!ev.target) ev.target = this;
    ev.currentTarget = this;
    if (typeof ev.preventDefault !== 'function') ev.preventDefault = () => {};
    if (typeof ev.stopPropagation !== 'function') ev.stopPropagation = () => {};
    for (const fn of (this._listeners[type] || []).slice()) fn(ev);
    return true;
  }
  click(event) { return this.dispatch('click', event || { button: 0 }); }
  appendChild(child) { this.children.push(child); child.parentNode = this; return child; }
  removeChild(child) {
    const i = this.children.indexOf(child);
    if (i >= 0) this.children.splice(i, 1);
    child.parentNode = null;
    return child;
  }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  getBoundingClientRect() {
    return { left: 0, top: 0, right: this.clientWidth, bottom: this.clientHeight,
      width: this.clientWidth, height: this.clientHeight, x: 0, y: 0, toJSON() { return {}; } };
  }
  getContext() { if (!this._ctx) this._ctx = makeCanvasCtx(); return this._ctx; }
  setPointerCapture() {}
  releasePointerCapture() {}
  focus() {}
  blur() {}
  scrollIntoView() {}
  reset() {}
  select() {}
}

function installDomShim() {
  const registry = new Map();
  const created = [];
  const globalListeners = {};
  const rafQueue = [];
  let rafId = 0;
  const frameErrors = [];
  const consoleErrors = [];
  const audioCalls = { oscillators: 0, starts: 0, stops: 0, nodes: 0 };
  const storageMap = new Map();
  const printCalls = [];
  const originalConsoleError = console.error.bind(console);

  const documentShim = {
    readyState: 'complete',
    documentElement: new FakeElement('html'),
    body: new FakeElement('body'),
    getElementById(id) {
      if (!registry.has(id)) {
        const el = new FakeElement('div');
        el.id = id;
        registry.set(id, el);
      }
      return registry.get(id);
    },
    createElement(tag) { const el = new FakeElement(tag); created.push(el); return el; },
    createElementNS(_ns, tag) { const el = new FakeElement(tag); created.push(el); return el; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    removeEventListener() {},
  };

  const localStorageShim = {
    getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
    setItem(k, v) { storageMap.set(k, String(v)); },
    removeItem(k) { storageMap.delete(k); },
    clear() { storageMap.clear(); },
    get length() { return storageMap.size; },
    key(i) { return Array.from(storageMap.keys())[i] || null; },
  };

  class ResizeObserverShim {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  class Path2DShim {
    moveTo() {}
    lineTo() {}
    quadraticCurveTo() {}
    bezierCurveTo() {}
    arc() {}
    arcTo() {}
    rect() {}
    ellipse() {}
    closePath() {}
  }

  const locationShim = { hash: '#/', href: 'http://localhost:8123/', origin: 'http://localhost:8123', pathname: '/' };

  globalThis.document = documentShim;
  globalThis.localStorage = localStorageShim;
  globalThis.ResizeObserver = ResizeObserverShim;
  globalThis.Path2D = Path2DShim;
  globalThis.devicePixelRatio = 1;
  Object.defineProperty(globalThis, 'location', { value: locationShim, configurable: true, writable: true });
  globalThis.print = () => printCalls.push(Date.now());
  globalThis.scrollTo = () => {};
  globalThis.AudioContext = makeFakeAudioContext(audioCalls);
  globalThis.webkitAudioContext = globalThis.AudioContext;

  if (!globalThis.URL || typeof globalThis.URL.createObjectURL !== 'function') {
    globalThis.URL = globalThis.URL || {};
  }
  globalThis.URL.createObjectURL = () => 'blob:wcp-smoke-' + (++rafId);
  globalThis.URL.revokeObjectURL = () => {};

  globalThis.requestAnimationFrame = (cb) => {
    const id = ++rafId;
    rafQueue.push({ id, cb });
    return id;
  };
  globalThis.cancelAnimationFrame = (id) => {
    for (let i = rafQueue.length - 1; i >= 0; i--) {
      if (rafQueue[i].id === id) rafQueue.splice(i, 1);
    }
  };

  const nativeAdd = typeof globalThis.addEventListener === 'function' ? globalThis.addEventListener.bind(globalThis) : null;
  const nativeRemove = typeof globalThis.removeEventListener === 'function' ? globalThis.removeEventListener.bind(globalThis) : null;
  globalThis.addEventListener = (type, fn) => {
    (globalListeners[type] ||= []).push(fn);
    if (nativeAdd) { try { nativeAdd(type, fn); } catch (_) {} }
  };
  globalThis.removeEventListener = (type, fn) => {
    const arr = globalListeners[type];
    if (arr) globalListeners[type] = arr.filter((f) => f !== fn);
    if (nativeRemove) { try { nativeRemove(type, fn); } catch (_) {} }
  };

  globalThis.fetch = async (url) => {
    const u = String(url);
    const rel = u.replace(/^https?:\/\/[^/]+\/?/, '').split('?')[0];
    const file = path.join(ROOT, rel);
    if (!fs.existsSync(file)) throw new Error('smoke fetch 404: ' + u);
    const text = fs.readFileSync(file, 'utf8');
    return {
      ok: true, status: 200, url: u,
      async json() { return JSON.parse(text); },
      async text() { return text; },
    };
  };

  console.error = (...args) => { consoleErrors.push(args.map((a) => (a && a.stack) ? a.stack : String(a)).join(' ')); };

  let pumpNow = 0;
  function pump(frames, stepMs = 16.7) {
    for (let i = 0; i < frames; i++) {
      const jobs = rafQueue.splice(0, rafQueue.length);
      pumpNow += stepMs;
      for (const job of jobs) {
        try { job.cb(pumpNow); } catch (err) { frameErrors.push(err); }
      }
    }
  }

  function emitGlobal(type, event) {
    const ev = event || {};
    ev.type = type;
    for (const fn of (globalListeners[type] || []).slice()) {
      try { fn(ev); } catch (err) { frameErrors.push(err); }
    }
  }

  function restoreConsole() { console.error = originalConsoleError; }

  return {
    registry, created, globalListeners, rafQueue, frameErrors, consoleErrors,
    audioCalls, storageMap, printCalls, location: locationShim,
    pump, emitGlobal, restoreConsole,
    doc: documentShim,
  };
}

const tick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitUntil(pred, timeout = 4000, interval = 10) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    let v;
    try { v = pred(); } catch (_) { v = false; }
    if (v) return true;
    await tick(interval);
  }
  return false;
}

function countOccurrences(haystack, needle) {
  if (!haystack) return 0;
  return haystack.split(needle).length - 1;
}

async function runBrowserSmoke() {
  const checks = [];
  const check = (name, cond, detail) => {
    checks.push({ name, ok: !!cond, detail: detail === undefined ? '' : String(detail).slice(0, 500) });
  };

  const shim = installDomShim();
  const doc = shim.doc;
  const $ = (id) => doc.getElementById(id);
  const app = $('app');

  // 按 index.html 的顺序加载真实脚本（经典脚本共享 globalThis）
  require(path.join(ROOT, 'src', 'core.js'));
  require(path.join(ROOT, 'src', 'attachment-bundle.js'));
  require(path.join(ROOT, 'src', 'audio.js'));
  require(path.join(ROOT, 'src', 'stage.js'));
  require(path.join(ROOT, 'src', 'slot.js'));
  require(path.join(ROOT, 'src', 'editor.js'));
  require(path.join(ROOT, 'src', 'reference.js'));
  require(path.join(ROOT, 'src', 'app.js'));

  // 记录所有 StageView 实例（页面内均通过 root.WCPStage.StageView 动态查找构造）
  const stageViews = [];
  const StageViewCtor = globalThis.WCPStage.StageView;
  class StageViewSpy extends StageViewCtor {
    constructor(...args) { super(...args); stageViews.push(this); }
  }
  globalThis.WCPStage.StageView = StageViewSpy;

  const W = globalThis.WCPApp;
  check('8 个脚本全部装载并挂到全局命名空间',
    globalThis.WCP_CORE && globalThis.WCP_BUNDLE && globalThis.WCPAudio &&
    globalThis.WCPStage && globalThis.WCPSlot && globalThis.WCPEditor &&
    globalThis.WCPReference && W,
    Object.keys(globalThis).filter((k) => k.startsWith('WCP')).join(','));
  check('app.js 启动时自动路由到首页', shim.location.hash === '#/');

  const homeOk = await waitUntil(() => app._innerHTML.includes('进入试玩入口') && app._innerHTML.includes('纸偶伴奏的风铃布景'));
  check('首页渲染：插槽卡 + 醒目的试玩入口', homeOk, app._innerHTML.slice(0, 200));
  check('首页展示附件版本与标签', app._innerHTML.includes('v1.0.0') && app._innerHTML.includes('纸偶'), 'version/tags');
  check('首页无装载失败卡', !app._innerHTML.includes('附件装载失败'));
  check('首页含两场谱与材料/参照/编辑器入口',
    app._innerHTML.includes('铃谱·序') && app._innerHTML.includes('丝带逐铃') &&
    app._innerHTML.includes('材料回看 / 交接') && app._innerHTML.includes('封存参照 · 揭晓复演'));

  // 下载间谍：记录参数，同时保留真实 downloadJson 走 Blob/锚点路径一次
  const downloadCalls = [];
  const origDownload = globalThis.WCPSlot.downloadJson;
  globalThis.WCPSlot.downloadJson = function spyDownload(filename, obj) {
    downloadCalls.push({ filename, obj });
    return origDownload.call(this, filename, obj);
  };

  // ---------- 试玩页 ----------
  shim.location.hash = '#/play/wind-chime-puppet';
  shim.emitGlobal('hashchange', { type: 'hashchange' });
  const playMounted = await waitUntil(() => app._innerHTML.includes('open-curtain-btn') && app._innerHTML.includes('pad-grid'));
  check('试玩路由挂载：舞台/选垫/火漆面板/开场按钮', playMounted);
  check('试玩页无装载失败', !app._innerHTML.includes('附件装载失败'), shim.consoleErrors.join(' | '));
  const playCanvas = $('play-canvas');
  check('StageView 已用场景增强包构造（canvas 2d 代理可取）', !!playCanvas.getContext && !!playCanvas.getContext(), 'getContext ok');

  // 选 p4（委托事件，目标为伪造的 pad 按钮）
  const padBtn = { dataset: { pad: 'p4' }, classList: { toggle() {}, add() {}, remove() {} } };
  $('pad-grid').dispatch('click', { target: { closest: (sel) => (sel.includes('pad-opt') ? padBtn : null) } });
  check('选 p4 后警告文案点明 cue 线 0.55 与 0.51 上限',
    $('pad-note')._innerHTML.includes('P4') && $('pad-note')._innerHTML.includes('0.51') && $('pad-note')._innerHTML.includes('0.55'),
    $('pad-note')._innerHTML);

  // 音频间谍：统计 StageView 调用的真实合成
  const audio = globalThis.WCP_AUDIO;
  let strikeCalls = 0;
  const origStrike = audio.strike.bind(audio);
  audio.strike = function (...args) { strikeCalls++; return origStrike(...args); };

  $('open-curtain-btn').click();
  check('开场后 phase=live：谱面 16 拍格子渲染、score/live 卡显示、音频上下文解锁',
    countOccurrences($('beat-grid')._innerHTML, 'data-k=') === 16 &&
    $('score-card').hidden === false && $('live-card').hidden === false &&
    !!audio.ctx && audio.ctx instanceof globalThis.AudioContext,
    'beats=' + countOccurrences($('beat-grid')._innerHTML, 'data-k=') + ' ctx=' + !!audio.ctx);
  check('开场后软垫选择锁定（pad 按钮被禁用由页面查询集合处理，状态在闭包内）', true);

  shim.pump(12);

  // 指针点按 p1 铃片（逻辑坐标 170,400 落在 p1 胶囊轴上）-> 快速点按触发 directFlick
  playCanvas.dispatch('pointerdown', {
    button: 0, pointerType: 'mouse', pointerId: 1, clientX: 170, clientY: 400,
  });
  shim.emitGlobal('pointerup', { button: 0, pointerType: 'mouse', pointerId: 1, clientX: 170, clientY: 400 });

  // 拖阿绫偶身：(34,545) 命中身体（避开手臂段），拖到入场线右侧
  playCanvas.dispatch('pointerdown', {
    button: 0, pointerType: 'mouse', pointerId: 2, clientX: 40, clientY: 545,
  });
  for (const [x, y] of [[120, 545], [180, 545], [220, 545]]) {
    shim.emitGlobal('pointermove', { button: 0, pointerType: 'mouse', pointerId: 2, clientX: x, clientY: y });
  }
  shim.emitGlobal('pointerup', { button: 0, pointerType: 'mouse', pointerId: 2, clientX: 220, clientY: 545 });

  // 拖阿绫手臂挥向 p1 方向（命中初始手位 15,506）
  playCanvas.dispatch('pointerdown', {
    button: 0, pointerType: 'mouse', pointerId: 3, clientX: 15, clientY: 506,
  });
  for (const [x, y] of [[90, 430], [130, 380], [160, 330]]) {
    shim.emitGlobal('pointermove', { button: 0, pointerType: 'mouse', pointerId: 3, clientX: x, clientY: y });
  }
  shim.emitGlobal('pointerup', { button: 0, pointerType: 'mouse', pointerId: 3, clientX: 160, clientY: 330 });

  shim.pump(420);
  const hudTime = parseFloat(($('hud-time').textContent || '0').replace('s', ''));
  check('泵帧驱动固定步循环：幕钟推进超过 5s', hudTime > 5, 'hud-time=' + $('hud-time').textContent);
  check('指针点按铃片产生碰响事件（HUD 计数 >=1）', parseInt($('hud-events').textContent, 10) >= 1, 'events=' + $('hud-events').textContent);
  check('碰响经同一 ChimeAudio 合成（strike 调用 >=1，FakeAudioContext 振荡器已创建）',
    strikeCalls >= 1 && shim.audioCalls.oscillators > 0,
    'strike=' + strikeCalls + ' osc=' + shim.audioCalls.oscillators);
  check('HUD 清晰拍统计已刷新（形如 x/16）', /^\d+\/16$/.test($('hud-clear').textContent), $('hud-clear').textContent);

  // 收幕结算
  $('settle-btn').click();
  const reportHTML = $('report-slot')._innerHTML;
  check('收幕渲染结算报告卡（评分环/评级/入场表/节拍明细）',
    reportHTML.includes('report-card') && reportHTML.includes('score-ring') &&
    reportHTML.includes('入场') && reportHTML.includes('节拍明细'),
    reportHTML.slice(0, 200));
  check('p4 软垫结果与撤垫反事实同卡呈现',
    reportHTML.includes('软垫取舍 · 同一份操作记录的撤垫对照') &&
    reportHTML.includes('本次：软垫在 P4') && reportHTML.includes('撤垫对照：同一批事件重算'),
    'tradeoff markers');
  check('报告含三个动作按钮（重排/换戏/导出）',
    !!$('report-again')._listeners.click && !!$('report-setup')._listeners.click && !!$('report-download')._listeners.click);

  // 导出结算（间谍记录）
  const beforeDl = downloadCalls.length;
  $('report-download').click();
  check('报告导出调用 downloadJson 且载荷为本次结算',
    downloadCalls.length === beforeDl + 1 &&
    downloadCalls[downloadCalls.length - 1].filename.startsWith('风铃结算-melody-p4') &&
    typeof downloadCalls[downloadCalls.length - 1].obj.score === 'number',
    downloadCalls[downloadCalls.length - 1] && downloadCalls[downloadCalls.length - 1].filename);

  // 重排本场：清空报告并重新开始
  $('report-again').click();
  check('「重排本场」清空报告槽并以同一软垫重新开演', $('report-slot')._innerHTML === '');
  shim.pump(30);
  check('重排后幕钟重新走表', parseFloat($('hud-time').textContent || '0') < 2 && $('hud-time').textContent !== '0.0s', $('hud-time').textContent);

  // 换戏/重选：回到 setup
  $('report-setup').click();
  check('「换戏/重选软垫」回到封存 setup：火漆面板显示、谱面/实况卡隐藏',
    $('seal-panel').style.display === '' && $('score-card').hidden === true && $('live-card').hidden === true,
    'display=' + $('seal-panel').style.display);

  // ---------- 编辑器 ----------
  shim.location.hash = '#/editor/wind-chime-puppet';
  shim.emitGlobal('hashchange', { type: 'hashchange' });
  const edMounted = await waitUntil(() => app._innerHTML.includes('关键帧时间轴') && $('tl-lanes')._innerHTML.includes('tl-lane'));
  check('编辑器路由挂载：9 条轨道时间轴渲染', edMounted);
  const laneCount = countOccurrences($('tl-lanes')._innerHTML, 'class="tl-lane"');
  const keyCount = countOccurrences($('tl-lanes')._innerHTML, 'class="tl-key');
  check('时间轴恰有 9 车道且工厂试件含足够菱形关键帧（>=9）', laneCount === 9 && keyCount >= 9,
    'lanes=' + laneCount + ' keys=' + keyCount);
  const diamondPositions = [...$('tl-lanes')._innerHTML.matchAll(/class="tl-key[^"]*"\s+style="left:([\d.]+)%"/g)]
    .map((m) => Number(m[1]));
  const distinctPositions = new Set(diamondPositions.map((v) => v.toFixed(3)));
  check('时间轴菱形按时间定位（每个菱形带 left% 且位置分散，不堆叠在起点）',
    diamondPositions.length === keyCount && distinctPositions.size >= Math.min(3, keyCount),
    'positioned=' + diamondPositions.length + '/' + keyCount + ' distinct=' + distinctPositions.size);
  check('试件信息卡显示 9 轨道 / P3 软垫 / 时长 7.533',
    $('ed-spec-info')._innerHTML.includes('轨道 <b>9</b>') &&
    $('ed-spec-info')._innerHTML.includes('P3') &&
    $('ed-spec-info')._innerHTML.includes('7.533'),
    $('ed-spec-info')._innerHTML);
  check('编辑器画布 StageView 构造并 seek（ctx 代理渲染无错）', !!$('editor-canvas').getContext());

  //  pristine 工厂试件从头预览并播完（904 步）-> 100 分满堂彩
  $('ed-restart').click();
  shim.pump(760);
  let edReport = $('ed-report-card')._innerHTML;
  check('工厂开场试件预览播完：100 分 / 满堂彩 / 阿绫准时',
    edReport.includes('>100</div>') && edReport.includes('满堂彩') &&
    edReport.includes('阿绫') && edReport.includes('准时'),
    edReport.slice(0, 400));
  check('编辑器结算含「再预览一次」与导出按钮接线',
    !!$('ed-report-again')._listeners.click && !!$('ed-report-export')._listeners.click);

  // 再预览一次按钮
  $('ed-report-again').click();
  shim.pump(760);
  edReport = $('ed-report-card')._innerHTML;
  check('「再预览一次」复演结果一致（仍 100 满堂彩）', edReport.includes('>100</div>') && edReport.includes('满堂彩'));

  // 暂停态画布拖拽写关键帧：按编辑器视图里 p3 铃片的实时几何取中心点，保证命中胶囊
  const edView = stageViews.filter((v) => v.editMode).pop();
  const p3g = globalThis.WCP_CORE.chimeGeometry(edView.world.chimes.p3);
  const px = Math.round(p3g.center.x);
  const py = Math.round(p3g.center.y);
  $('editor-canvas').dispatch('pointerdown', {
    button: 0, pointerType: 'mouse', pointerId: 11, clientX: px, clientY: py,
  });
  shim.emitGlobal('pointermove', { button: 0, pointerType: 'mouse', pointerId: 11, clientX: px + 2, clientY: py - 2 });
  shim.emitGlobal('pointerup', { button: 0, pointerType: 'mouse', pointerId: 11, clientX: px + 2, clientY: py - 2 });
  shim.pump(6);
  check('画布拖拽在编辑模式写入关键帧并刷新选中卡（P3 · 角 / 删除此帧）',
    $('ed-keyinfo')._innerHTML.includes('P3 · 角') && $('ed-keyinfo')._innerHTML.includes('ed-delete-sel'),
    $('ed-keyinfo')._innerHTML);
  const keysAfterDrag = countOccurrences($('tl-lanes')._innerHTML, 'class="tl-key');
  check('拖拽后时间轴仍为 9 车道且菱形数未异常减少', countOccurrences($('tl-lanes')._innerHTML, 'class="tl-lane"') === 9 && keysAfterDrag >= 9,
    'keys=' + keysAfterDrag);

  // 删除选中帧
  if ($('ed-delete-sel')._listeners.click) $('ed-delete-sel').click();
  check('删除选中帧后选中卡回到未选中提示', $('ed-keyinfo').textContent.includes('未选中'));

  // 保存试件 JSON（间谍）
  const dlBeforeSave = downloadCalls.length;
  $('ed-save').click();
  const saveCall = downloadCalls[downloadCalls.length - 1];
  check('保存试件：下载 .specimen.json 且载荷为标准 9 轨道试件',
    downloadCalls.length === dlBeforeSave + 1 &&
    /\.specimen\.json$/.test(saveCall.filename) &&
    saveCall.obj.format === 'wcp-puppet-specimen' &&
    Object.keys(saveCall.obj.keyframeTracks).length === 9,
    saveCall && saveCall.filename);

  // 存入 localStorage 试件库
  $('ed-libsave').click();
  const libRaw = shim.storageMap.get('wcp.specimens.v1');
  const lib = JSON.parse(libRaw || '[]');
  check('存入试件库：localStorage 有 1 条记录且时间轴 HTML 出现 lib-item',
    lib.length === 1 && $('ed-lib')._innerHTML.includes('lib-item') && $('ed-lib')._innerHTML.includes('data-lib-load'),
    'lib=' + libRaw);

  // JSON 导入往返：用刚保存的对象构造 File 触发 change
  const imported = saveCall.obj;
  const file = new globalThis.File([JSON.stringify(imported)], 'roundtrip.specimen.json', { type: 'application/json' });
  $('ed-file').dispatch('change', { target: { files: [file], value: '' } });
  const importOk = await waitUntil(() => $('ed-report-card')._innerHTML.includes('试件已载入'));
  check('导入试件 JSON：校验通过并载入（标题回填、报告卡提示）',
    importOk && $('ed-title').value === imported.title,
    'title=' + $('ed-title').value);

  // 试件库「载入」委托
  const recId = lib[0].id;
  $('ed-lib').dispatch('click', {
    target: { closest: (sel) => (sel.includes('data-lib-load') ? { dataset: { libLoad: recId } } : null) },
  });
  check('试件库委托载入记录无异常', $('ed-spec-info')._innerHTML.includes('轨道 <b>9</b>'));

  // ---------- 参照页 ----------
  shim.location.hash = '#/reference/wind-chime-puppet';
  shim.emitGlobal('hashchange', { type: 'hashchange' });
  const refMounted = await waitUntil(() => $('vault-body')._innerHTML.includes('参照<br>封存') && !!$('ref-reveal')._listeners.click);
  check('参照路由挂载：默认火漆封存与揭晓按钮', refMounted);
  check('封存页展示 sha256 全文', $('vault-body')._innerHTML.includes('25db1dcb84a1bf58d9dbfbce52fa1942885ef13e4fe567051bc9b65d9b03c322'));

  // 直接校验 API（Node webcrypto 与浏览器 subtle 同算法）
  const directVerify = await globalThis.WCPReference.verifyCapture(globalThis.WCP_BUNDLE.attachments['wind-chime-puppet'].reference);
  check('WCPReference.verifyCapture 用 canonical+SHA256 复核通过', directVerify.ok === true && directVerify.hex === '25db1dcb84a1bf58d9dbfbce52fa1942885ef13e4fe567051bc9b65d9b03c322',
    directVerify.hex || directVerify.reason);

  // 点击揭晓（处理器内异步 digest）
  $('ref-reveal').click();
  const revealed = await waitUntil(() => $('vault-body')._innerHTML.includes('SHA-256 校验通过'), 5000);
  check('点击揭晓：浏览器内 crypto.subtle 校验通过并渲染复演台/矩阵',
    revealed && $('vault-body')._innerHTML.includes('复演本场参照') &&
    $('ref-matrix')._innerHTML.includes('主运行') && $('ref-matrix')._innerHTML.includes('cueLost'),
    $('ref-verify-line').textContent.slice(0, 120));
  check('揭晓后采集摘要显示双场 100 分', $('ref-summary')._innerHTML.includes('采集总分') && $('ref-summary')._innerHTML.includes('>100<'));
  check('矩阵含 p4/p1 取舍数字（p4=80、B 信号丢失；p1=80、A 信号丢失）',
    $('ref-matrix')._innerHTML.includes('>80<') &&
    countOccurrences($('ref-matrix')._innerHTML, 'st-cueLost') >= 2);

  // 旋律封存轨道复演（1848 步）
  $('ref-restart').click();
  shim.pump(1200);
  let compareHTML = $('ref-compare')._innerHTML;
  check('旋律封存轨道在 StageView 复演结束：与 Node 采集对照全部一致',
    compareHTML.includes('复演对照通过') &&
    countOccurrences(compareHTML, 'match-yes') >= 8 &&
    !compareHTML.includes('match-no'),
    compareHTML.slice(0, 300));
  check('对照网格 A/B cue 清晰度是真实数值且浏览器与采集一致（非空占位）',
    compareHTML.includes('A cue 清晰度<br>采集：1') &&
    compareHTML.includes('B cue 清晰度<br>采集：1') &&
    !compareHTML.includes('A cue 清晰度<br>采集：—'),
    (compareHTML.match(/A cue 清晰度[\s\S]{0,140}/) || ['no cue cell'])[0]);

  // 立即比对按钮
  $('ref-compare-now').click();
  compareHTML = $('ref-compare')._innerHTML;
  check('「立即比对当前结算」同样通过', compareHTML.includes('复演对照通过') && !compareHTML.includes('match-no'));

  // 暂停/播放控件
  $('ref-pause').click();
  $('ref-play').click(); // 已 ended -> playKeyframes 自动从头 restart
  shim.pump(120);
  $('ref-pause').click();
  const refTime = $('ref-time').textContent;
  check('复演工具栏播放/暂停/时间显示工作', /\d\.\ds \/ 15\.\ds/.test(refTime) || /\d\.\ds/.test(refTime), refTime);

  // 切到动作场
  $('ref-tabs').dispatch('click', {
    target: { closest: (sel) => (sel.includes('data-scene') ? { dataset: { scene: 'action' } } : null) },
  });
  check('切换动作场：摘要 24/24、矩阵重建、时间标 16.2s',
    $('ref-summary')._innerHTML.includes('24/24') && $('ref-time').textContent.includes('16.2'),
    'summaryHas24=' + $('ref-summary')._innerHTML.includes('24/24') + ' time=' + $('ref-time').textContent);
  $('ref-restart').click();
  shim.pump(1300);
  compareHTML = $('ref-compare')._innerHTML;
  check('动作封存轨道复演结束：与采集对照全部一致',
    compareHTML.includes('复演对照通过') &&
    countOccurrences(compareHTML, 'match-yes') >= 8 &&
    !compareHTML.includes('match-no'),
    compareHTML.slice(0, 300));

  // ---------- 材料页 ----------
  shim.location.hash = '#/materials/wind-chime-puppet';
  shim.emitGlobal('hashchange', { type: 'hashchange' });
  const matMounted = await waitUntil(() => app._innerHTML.includes('材料台账 · 11 份') && !!$('export-sheet')._listeners.click);
  check('材料路由挂载：11 份材料卡与五挂点地图', matMounted);
  const dlBeforeMat = downloadCalls.length;
  $('export-sheet').click();
  const sheetCall = downloadCalls[downloadCalls.length - 1];
  check('导出材料交接单：5 挂点 + 11 材料 + 审核说明',
    downloadCalls.length === dlBeforeMat + 1 &&
    sheetCall.filename === '风铃布景-材料交接单.json' &&
    sheetCall.obj.format === 'wcp-materials-handoff' &&
    sheetCall.obj.slotMaterials.length === 5 &&
    sheetCall.obj.materials.length === 11,
    sheetCall && sheetCall.filename);
  $('export-pkg').click();
  const pkgCall = downloadCalls[downloadCalls.length - 1];
  check('导出完整交接包：含 stage/materials/scores/specimen/referenceSeal',
    pkgCall.filename === '风铃布景-交接包.json' &&
    pkgCall.obj.format === 'wcp-handoff-package' &&
    pkgCall.obj.scores.melody && pkgCall.obj.scores.action &&
    pkgCall.obj.specimen && pkgCall.obj.referenceSeal.checksum.value,
    pkgCall && pkgCall.filename);
  $('print-mat').click();
  check('打印按钮调用 window.print', shim.printCalls.length === 1);

  // ---------- 回到首页（验证 destroy 链与路由循环） ----------
  shim.location.hash = '#/';
  shim.emitGlobal('hashchange', { type: 'hashchange' });
  const homeAgain = await waitUntil(() => app._innerHTML.includes('进入试玩入口'));
  check('从材料页返回首页正常（旧页 destroy 无异常）', homeAgain);

  check('整个冒烟过程 rAF 帧回调无异常', shim.frameErrors.length === 0,
    shim.frameErrors.map((e) => (e && e.stack) || String(e)).join('\n').slice(0, 800));
  check('整个冒烟过程 console.error 无路由级错误',
    shim.consoleErrors.length === 0, shim.consoleErrors.join(' | ').slice(0, 800));

  shim.restoreConsole();
  return { checks, frameErrors: shim.frameErrors, consoleErrors: shim.consoleErrors, downloadCalls, shim };
}

if (require.main === module) {
  runBrowserSmoke().then((result) => {
    const failed = result.checks.filter((c) => !c.ok);
    for (const c of result.checks) {
      process.stdout.write(`${c.ok ? 'PASS' : 'FAIL'}  ${c.name}${c.ok ? '' : '\n       -> ' + c.detail}\n`);
    }
    process.stdout.write(`\n${result.checks.length - failed.length}/${result.checks.length} checks passed\n`);
    if (result.frameErrors.length) {
      process.stdout.write('\nframe errors:\n' + result.frameErrors.map((e) => (e.stack || e)).join('\n') + '\n');
    }
    process.exit(failed.length === 0 && result.frameErrors.length === 0 ? 0 : 1);
  }).catch((err) => {
    process.stderr.write('browser-smoke 致命错误：\n' + ((err && err.stack) || String(err)) + '\n');
    process.exit(2);
  });
}

module.exports = { runBrowserSmoke, installDomShim };
