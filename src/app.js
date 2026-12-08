/*
 * WCP 附件插槽主应用：hash 路由 + 首页插槽架（试玩入口）+
 * 试玩页（选场/选垫 -> 开场发谱 -> 幕前操作 -> 结算与撤垫对照）+ 材料回看页。
 * 编辑器与参照页分别由 WCPEditor / WCPReference 挂载。
 */
(function (root) {
  'use strict';
  const CORE = root.WCP_CORE;
  const Slot = root.WCPSlot;
  const { toast, openModal, escapeHtml: esc } = Slot;
  const audio = new root.WCPAudio.ChimeAudio();
  root.WCP_AUDIO = audio;

  const ATTACHMENT_ID = 'wind-chime-puppet';
  let pkgPromise = null;
  function getPkg() {
    if (!pkgPromise) pkgPromise = Slot.loadPackage(ATTACHMENT_ID);
    return pkgPromise;
  }

  // ---------- 外壳导航 ----------
  function navHTML(active) {
    const item = (hash, label, key) =>
      `<a href="#${hash}" class="${active === key ? 'active' : ''}">${label}</a>`;
    return `
      <nav class="topnav">
        <a class="brand" href="#/">
          <span class="brand-mark">铃</span>
          <span class="brand-text"><b>附件插槽</b><small>ATTACHMENT SLOT · 纸偶剧场</small></span>
        </a>
        <div class="nav-links">
          ${item('/', '插槽首页', 'home')}
          ${item('/play/' + ATTACHMENT_ID, '试玩入口', 'play')}
          ${item('/editor/' + ATTACHMENT_ID, '动画编辑器', 'editor')}
          ${item('/materials/' + ATTACHMENT_ID, '材料回看', 'materials')}
          ${item('/reference/' + ATTACHMENT_ID, '参照揭晓', 'reference')}
        </div>
      </nav>`;
  }

  function pageHead(crumb, title, sub) {
    return `<div class="page-head">
      <div class="crumb">${crumb}</div>
      <h1>${title}</h1>
      ${sub ? `<div class="sub">${sub}</div>` : ''}
    </div>`;
  }

  // ---------- 首页 ----------
  function mountHome(app, pkg) {
    const a = pkg.attachment;
    const chimePercents = [12, 30, 49, 68, 87];
    const chimeColors = ['#d9b25c', '#b07a45', '#b3b368', '#c6ccd3', '#aeb9c4'];
    const miniChimes = chimePercents.map((p, i) =>
      `<span class="mini-chime" style="left:calc(${p}% - 5px);height:${46 + (i % 2) * 10}px;background:linear-gradient(180deg,${chimeColors[i]},#6e521f);animation-delay:${i * 0.35}s"></span>`).join('');
    app.innerHTML = navHTML('home') + `
      <main class="container">
        ${pageHead('附件插槽 / 已装载附件 1 件', '纸偶伴奏的风铃布景',
          '一排活动风铃、两位纸偶、手上的丝带。在幕前实际挥偶与移动铃片，按观众能听清的节拍与演员是否准时出场结算；导演只批准一个挂点加软垫，取舍由你在开场前决定。')}
        <div class="slot-rack">
          <section class="slot-card">
            <span class="slot-status"><span class="loaded-badge">已装载</span></span>
            <div class="slot-art">
              <div class="mini-stage">
                <div class="mini-rail"></div>
                ${miniChimes}
                <div class="mini-puppet" style="left:6%;">
                  <div class="head"></div><div class="body" style="background:linear-gradient(180deg,#c8443c,#7e211d)"></div>
                </div>
                <div class="mini-puppet" style="right:6%;">
                  <div class="head"></div><div class="body" style="background:linear-gradient(180deg,#3f6fb5,#23447a)"></div>
                </div>
              </div>
            </div>
            <div class="slot-body">
              <div class="slot-id">${esc(a.id)} · v${esc(a.version)}</div>
              <h2>${esc(a.name)}</h2>
              <div>
                ${a.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
              </div>
              <p class="desc">${esc(a.description)}</p>
              <div class="slot-actions">
                <a class="btn btn-primary" href="#/play/${ATTACHMENT_ID}">▶ 进入试玩入口</a>
                <a class="btn" href="#/editor/${ATTACHMENT_ID}">载入编辑器重编</a>
                <a class="btn" href="#/materials/${ATTACHMENT_ID}">材料回看 / 交接</a>
                <a class="btn" href="#/reference/${ATTACHMENT_ID}">封存参照 · 揭晓复演</a>
              </div>
            </div>
          </section>
        </div>
        <div class="card rack-note">
          <h2>这台布景里有什么</h2>
          <div class="mat-grid" style="margin-top:6px">
            <div><span class="tag red">重旋律</span><b>《铃谱·序》</b> · bpm 90 · 16 拍 · 五声音阶，阿绫开场宫音 cue、小钟尾声徵音 cue。</div>
            <div><span class="tag blue">重动作</span><b>《丝带逐铃》</b> · bpm 120 · 24 拍 · 快速逐铃扫奏，两个入场 cue 同样挂在 p1 / p4。</div>
            <div><span class="tag gold">真实操作</span> 指针拖偶身位、拖手挥臂（Verlet 丝带）、拖铃片摆动、拖挂点夹移位；碰撞真实合成铃音与回音。</div>
            <div><span class="tag jade">可重编 / 可交接</span> 开场试件可在动画编辑器载入改关键帧并保存；11 份材料台账支持导出交接单；另行采集的参照校验后可复演对照。</div>
          </div>
        </div>
      </main>`;
    return null;
  }

  // ---------- 材料回看页 ----------
  function mountMaterials(app, pkg) {
    const docs = pkg.materialsDoc;
    const matById = {};
    docs.materials.forEach((m) => { matById[m.id] = m; });
    const dotColor = (id) => {
      const map = {
        'mat-brass': '#d9b25c', 'mat-bronze': '#b07a45', 'mat-bamboo': '#b3b368',
        'mat-cupronickel': '#c6ccd3', 'mat-steel': '#aeb9c4', 'mat-felt': '#8b9078',
        'mat-silk': '#e85d75', 'mat-paper': '#f0e2c4', 'mat-bamboo-frame': '#c9a24b',
        'mat-hemp': '#8e2f2b', 'mat-pine': '#7a5230',
      };
      return map[id] || '#999';
    };
    const acouBar = (label, v, max) => `
      <div class="acou-row"><span>${label}</span><span class="acou-bar"><i style="width:${Math.round(Math.min(1, v / max) * 100)}%"></i></span><span>${Number(v).toFixed(2)}</span></div>`;

    const slotMap = pkg.layout.slots.map((s) => {
      const m = matById[s.materialId];
      return `<div class="slot-map-item" title="${esc(s.role)}">
        <div class="sx">${s.id} · x${s.x}</div>
        <div class="sn">${esc(s.note)}</div>
        <div>${esc(m ? m.name.split('铃')[0] : s.materialId)}</div>
      </div>`;
    }).join('');

    const cards = docs.materials.map((m) => {
      const ac = m.acoustics || {};
      const isPad = m.id === 'mat-felt';
      const isChime = !!ac.partials;
      return `<article class="mat-card ${isPad ? 'pad-mat' : isChime ? 'chime-mat' : ''}">
        <h3><span class="mat-dot" style="background:${dotColor(m.id)}"></span>${esc(m.name)}</h3>
        <div class="mat-meta"><b>${esc(m.category || '')}</b></div>
        <div class="mat-meta">使用位置：${esc(m.usedAt || '—')}</div>
        <div class="mat-meta">来源：${esc(m.source || '—')}<br/>批次：${esc(m.batch || '—')} · 规格：${esc(m.spec || '—')}</div>
        ${isChime ? `<div>
          ${acouBar('增益', ac.gain != null ? ac.gain : 1, 1.1)}
          ${acouBar('清晰度', ac.clarity != null ? ac.clarity : 1, 1.1)}
          ${acouBar('延音', ac.decay != null ? ac.decay : 1.5, 3.2)}
          <div class="mat-meta" style="margin-top:4px">泛音列：${(ac.partials || []).map((p) => p.toFixed(2)).join(' / ')}</div>
        </div>` : ''}
        <div class="mat-note">${esc(m.note || '')}</div>
      </article>`;
    }).join('');

    app.innerHTML = navHTML('materials') + `
      <main class="container">
        ${pageHead('附件插槽 / ' + esc(pkg.attachment.name) + ' / 材料台账', '材料回看与交接',
          '交给对方者可在此核对本布景实际使用的每一份材料：来源、批次、规格与声学参数。试玩结算报告也会列出本次碰响实际触发的铃片材料。')}
        <div class="mat-hero">
          <section class="card">
            <h2>五挂点材料分布</h2>
            <div class="slot-map">${slotMap}</div>
            <p class="muted" style="margin-top:10px">横梁：${esc(matById['mat-pine'].name)}（${esc(matById['mat-pine'].batch)}）；幕布：${esc(matById['mat-hemp'].name)}；
            唯一软垫配额：${esc(matById['mat-felt'].name)}（${esc(matById['mat-felt'].batch)}）；
            双偶丝带：${esc(matById['mat-silk'].name)}（阿绫茜红 / 小钟藕紫）。</p>
          </section>
          <section class="card handoff-box">
            <h2>交接给对方</h2>
            <p class="muted">导出含全部台账、挂点映射与声学参数的交接单，或包含附件清单、谱面与开场试件的交接包；也可直接打印本页。</p>
            <button class="btn btn-primary" id="export-sheet">导出材料交接单（JSON）</button>
            <button class="btn btn-gold" id="export-pkg">导出完整交接包（JSON）</button>
            <button class="btn" id="print-mat">打印 / 另存 PDF</button>
            <a class="btn btn-dark" href="#/play/${ATTACHMENT_ID}">带著材料知识去试玩 →</a>
          </section>
        </div>
        <h2 style="margin:22px 0 4px;color:var(--crimson-deep);letter-spacing:2px">材料台账 · ${docs.materials.length} 份</h2>
        <div class="mat-grid">${cards}</div>
        <section class="card rack-note">
          <h2>交接说明</h2>
          <p class="muted">${esc(docs.materialReview.howToCheck)}</p>
          <p class="muted">${esc(docs.materialReview.handoffExport)}</p>
        </section>
      </main>`;

    document.getElementById('export-sheet').addEventListener('click', () => {
      Slot.downloadJson('风铃布景-材料交接单.json', Slot.materialsSheet(pkg));
      toast('材料交接单已导出');
    });
    document.getElementById('export-pkg').addEventListener('click', () => {
      Slot.downloadJson('风铃布景-交接包.json', Slot.handoffPackage(pkg));
      toast('交接包已导出（参照仍单独封存）');
    });
    document.getElementById('print-mat').addEventListener('click', () => root.print());
    return null;
  }

  // ---------- 试玩页 ----------
  function mountPlay(app, pkg) {
    const sceneIds = ['melody', 'action'];
    const state = {
      sceneId: 'melody',
      padPoint: null,
      phase: 'setup', // setup | live | settled
      view: null,
      report: null,
      liveTimer: 0,
    };

    const padOptions = [
      { id: null, name: '不垫', desc: '完整原声 · 撤垫基线', cls: '' },
      ...pkg.layout.slots.map((s) => ({
        id: s.id, name: `${s.id.toUpperCase()} ${s.note}`,
        desc: `${s.materialId.replace('mat-', '')} · x${s.x}`,
        cls: s.id === 'p4' ? 'danger' : (s.id === 'p1' ? 'danger' : 'safe'),
      })),
    ];

    app.innerHTML = navHTML('play') + `
      <main class="container">
        ${pageHead('附件插槽 / ' + esc(pkg.attachment.name) + ' / 试玩', '幕前试玩 · 实际挥偶与移铃',
          '先选戏与唯一软垫位；谱面在开场前封存，点「开场·发谱」后才显示节拍与入场 cue，软垫同时锁定。用指针在舞台上操作，收幕后按听清的节拍与准时过场结算。')}
        <div class="play-layout">
          <div class="stage-col">
            <div class="stage-frame">
              <div class="stage-wrap">
                <canvas id="play-canvas" aria-label="风铃布景舞台，可拖拽操作"></canvas>
                <div class="stage-hud">
                  <span class="hud-chip">幕钟 <b id="hud-time">0.0s</b></span>
                  <span class="hud-chip">碰响 <b id="hud-events">0</b></span>
                  <span class="hud-chip">清晰拍 <b id="hud-clear">0/0</b></span>
                  <span class="hud-spacer"></span>
                  <button class="icon-btn hud-btn" id="mute-btn" title="静音/取消静音" aria-label="静音切换" aria-pressed="false"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></button>
                </div>
              </div>
            </div>
            <div class="stage-hint-bar">
              <span><span class="hint-key">拖偶身</span> 移动位</span>
              <span><span class="hint-key">拖偶手/臂</span> 挥丝带</span>
              <span><span class="hint-key">拖铃片</span> 摆铃</span>
              <span><span class="hint-key">拖顶部夹</span> 移挂点</span>
              <span><span class="hint-key">点铃片</span> 拨响</span>
            </div>
          </div>
          <aside class="side-col">
            <section class="card" id="setup-card">
              <div class="panel-tabs" id="scene-tabs">
                ${sceneIds.map((id, i) => {
                  const sc = pkg.scenes[id];
                  return `<button data-scene="${id}" class="${i === 0 ? 'active' : ''}">${esc(sc.title)}<small>${esc(sc.style)} · ${sc.bpm}bpm · ${sc.beats.length}拍</small></button>`;
                }).join('')}
              </div>
              <h3>导演配额：全场只准一个挂点加羊毛毡</h3>
              <div class="pad-grid" id="pad-grid">
                ${padOptions.map((o) => `
                  <button type="button" class="pad-opt ${o.cls} ${o.id === null ? 'active' : ''}" data-pad="${o.id === null ? '' : o.id}">
                    <div class="pname">${esc(o.name)}</div>
                    <div class="pdesc">${esc(o.desc)}</div>
                  </button>`).join('')}
              </div>
              <div class="pad-lock-note" id="pad-note">当前选择：<b>不垫软垫</b>。提示：p1 是阿绫开场 cue 位，p4 是小钟尾声 cue 位；垫在 cue 位可能让入场信号低于采信线。</div>
              <div class="seal-panel seal-card" id="seal-panel">
                <div class="seal-envelope">
                  <div class="wax-seal">封谱</div>
                  <div class="seal-title" id="seal-title">《铃谱·序》</div>
                  <div class="seal-sub">谱面已火漆封存 · 开场时才发谱<br/>发谱后软垫选择锁定，不可更改</div>
                </div>
                <button class="btn btn-primary" id="open-curtain-btn">开场 · 发谱</button>
              </div>
            </section>

            <section class="card" id="score-card" hidden>
              <div class="score-head">
                <span class="score-title" id="score-title"></span>
                <span class="score-meta" id="score-meta"></span>
              </div>
              <div class="beat-grid" id="beat-grid"></div>
              <div class="beat-legend">
                <span><i style="background:#dcefe0;border-color:#3f7d52"></i>清晰</span>
                <span><i style="background:#f3e2dc;border-color:#a63a32"></i>未听清/漏拍</span>
                <span><i style="background:#ece7d4;border-color:#8b9078"></i>闷音</span>
                <span><i style="background:transparent;border-color:#c8443c"></i>阿绫 cue</span>
                <span><i style="background:transparent;border-color:#3f6fb5"></i>小钟 cue</span>
              </div>
            </section>

            <section class="card" id="live-card" hidden>
              <div class="live-stats">
                <div class="stat-box"><div class="sv" id="st-clear">0</div><div class="sl">清晰节拍</div></div>
                <div class="stat-box"><div class="sv" id="st-events">0</div><div class="sl">碰响</div></div>
                <div class="stat-box"><div class="sv" id="st-acc">0</div><div class="sl">可闻误触</div></div>
                <div class="stat-box"><div class="sv" id="st-entr">—</div><div class="sl">入场</div></div>
              </div>
              <div class="live-actions">
                <button class="btn btn-gold" id="settle-btn">收幕 · 结算</button>
              </div>
              <p class="muted" style="margin-top:8px">建议演完整个谱面再收幕；提前收幕将按已发生的操作结算。</p>
            </section>
            <div id="report-slot"></div>
          </aside>
        </div>
      </main>`;

    const canvas = document.getElementById('play-canvas');
    const playPkg = Object.assign({}, pkg, { scene: pkg.scenes[state.sceneId] });
    state.view = new root.WCPStage.StageView(canvas, {
      pkg: playPkg, audio, mode: 'manual', padPoint: null,
      duration: pkg.scenes[state.sceneId].duration,
      onTick: (snap) => updateHud(snap),
    });

    const $ = (id) => document.getElementById(id);
    const padNote = $('pad-note');

    function padLabel(p) {
      if (!p) return '不垫软垫';
      const s = pkg.layout.slots.find((x) => x.id === p);
      return `${p.toUpperCase()} ${s ? s.note : ''} 位羊毛毡`;
    }
    function padWarning(p) {
      if (p === 'p4') return '警告：p4 徵位是小钟尾声入场 cue。软垫使该点清晰度上限约 0.51，低于 cue 采信线 0.55——节拍仍可听见，但尾声信号可能不成立。';
      if (p === 'p1') return '警告：p1 宫位是阿绫开场入场 cue。垫此点后 cue 清晰度约 0.50，同样可能低于 0.55 采信线。';
      if (p === 'p3') return 'p3 角位是中音旋律柱（参照采集选定的软垫位）：强奏清晰度约 0.45，仍过 0.40 节拍线，但余量很小。';
      if (p === 'p2' || p === 'p5') return '该点不是入场 cue 位；软垫会压低该音柱的清晰度，弱擦误触被消去，强拍仍应可听清。';
      return '当前选择：不垫软垫，作为完整原声基线；可在开场前改选一个挂点。';
    }

    document.getElementById('scene-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-scene]');
      if (!btn || state.phase !== 'setup') return;
      state.sceneId = btn.dataset.scene;
      document.querySelectorAll('#scene-tabs button').forEach((b) => b.classList.toggle('active', b === btn));
      $('seal-title').textContent = pkg.scenes[state.sceneId].title;
    });

    $('pad-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('button.pad-opt');
      if (!btn || state.phase !== 'setup') return;
      state.padPoint = btn.dataset.pad === '' ? null : btn.dataset.pad;
      document.querySelectorAll('.pad-opt').forEach((b) => b.classList.toggle('active', b === btn));
      padNote.innerHTML = '当前选择：<b>' + esc(padLabel(state.padPoint)) + '</b>。' + esc(padWarning(state.padPoint));
    });

    const muteBtn = $('mute-btn');
    const speakerSVG = (muted) => muted
      ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><line x1="16" y1="9" x2="22" y2="15"/><line x1="22" y1="9" x2="16" y2="15"/></svg>'
      : '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
    muteBtn.addEventListener('click', () => {
      audio.setMuted(!audio.muted);
      muteBtn.innerHTML = speakerSVG(audio.muted);
      muteBtn.title = audio.muted ? '取消静音' : '静音';
      muteBtn.setAttribute('aria-pressed', String(!!audio.muted));
    });

    $('open-curtain-btn').addEventListener('click', () => {
      audio.unlock();
      state.phase = 'live';
      const scene = pkg.scenes[state.sceneId];
      playPkg.scene = scene;
      // 锁定软垫选择
      document.querySelectorAll('.pad-opt').forEach((b) => {
        b.classList.add('locked');
        b.disabled = true;
      });
      document.querySelectorAll('#scene-tabs button').forEach((b) => { b.disabled = true; });
      padNote.innerHTML = '软垫已锁定：<b>' + esc(padLabel(state.padPoint)) + '</b>。' + esc(padWarning(state.padPoint));
      $('seal-panel').style.display = 'none';
      renderScore(scene);
      $('score-card').hidden = false;
      $('live-card').hidden = false;
      state.view.startManual(state.padPoint);
      toast(`开场：${scene.title}，软垫 ${padLabel(state.padPoint)}`);
    });

    $('settle-btn').addEventListener('click', () => {
      if (state.phase !== 'live') return;
      state.view.stop();
      state.report = state.view.getReport();
      state.phase = 'settled';
      $('report-slot').innerHTML = renderReportCard(state.report, { pkg, onReplay: () => restartSame(), onSetup: () => backToSetup() });
      wireReportActions();
      toast(`结算完成：${state.report.score} 分 · ${state.report.grade}`, state.report.score >= 75 ? 'ok' : 'error', 3200);
      $('report-slot').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    function restartSame() {
      $('report-slot').innerHTML = '';
      state.report = null; state.phase = 'live';
      state.view.startManual(state.padPoint);
      toast('同场重排，操作记录已清空');
    }
    function backToSetup() {
      state.phase = 'setup'; state.report = null;
      $('report-slot').innerHTML = '';
      $('score-card').hidden = true;
      $('live-card').hidden = true;
      $('seal-panel').style.display = '';
      document.querySelectorAll('.pad-opt').forEach((b) => { b.classList.remove('locked'); b.disabled = false; });
      document.querySelectorAll('#scene-tabs button').forEach((b) => { b.disabled = false; });
      $('seal-title').textContent = pkg.scenes[state.sceneId].title;
      state.view.stop();
    }

    function renderScore(scene) {
      $('score-title').textContent = scene.title;
      $('score-meta').textContent = `${scene.style} · ${scene.bpm} BPM · 窗 ±${scene.beatWindow || (scene.kind === 'action' ? 0.27 : 0.36)}s`;
      const grid = $('beat-grid');
      grid.innerHTML = scene.beats.map((b) => {
        const cueCls = b.cue === 'A' ? 'cue-a' : b.cue === 'B' ? 'cue-b' : '';
        return `<div class="beat-cell ${cueCls}" data-k="${b.k}" data-chime="${b.chime}">
          <div class="bk">${String(b.k).padStart(2, '0')}</div>
          <div class="bn">${esc(b.song || b.chime.toUpperCase())}</div>
          <div class="bc">${b.chime.toUpperCase()}</div>
        </div>`;
      }).join('');
    }

    function updateHud(snap) {
      const tEl = $('hud-time');
      if (!tEl) return;
      tEl.textContent = snap.t.toFixed(1) + 's';
      $('hud-events').textContent = snap.events;
      if (state.phase === 'live') {
        const rep = state.view.getReport();
        $('hud-clear').textContent = `${rep.clearBeats}/${rep.totalBeats}`;
        $('st-clear').textContent = rep.clearBeats;
        $('st-events').textContent = rep.eventCount;
        $('st-acc').textContent = rep.audibleAccidentalCount;
        const entOk = rep.entrances.filter((e) => e.status === 'ontime').length;
        $('st-entr').textContent = `${entOk}/${rep.entrances.length}`;
        rep.beats.forEach((b) => {
          const cell = document.querySelector(`.beat-cell[data-k="${b.k}"]`);
          if (!cell) return;
          cell.classList.remove('clear', 'miss', 'muffled');
          if (b.status === 'clear') cell.classList.add('clear');
          else {
            const muff = rep.muffled.find((m) => m.beatK === b.k);
            cell.classList.add(muff ? 'muffled' : 'miss');
          }
          const bc = cell.querySelector('.bc');
          if (b.status === 'clear') bc.textContent = `c${b.clarity}`;
          else if (rep.muffled.some((m) => m.beatK === b.k)) bc.textContent = '闷';
          else bc.textContent = b.chime.toUpperCase();
        });
        // 当前拍高亮
        const sched = CORE.buildSchedule(pkg.scenes[state.sceneId]);
        let nearest = null, nd = 1e9;
        sched.beats.forEach((b) => {
          const d = Math.abs(snap.t - b.t);
          if (d < nd) { nd = d; nearest = b; }
        });
        document.querySelectorAll('.beat-cell.live-now').forEach((c) => c.classList.remove('live-now'));
        if (nearest && nd < 0.22) {
          const cell = document.querySelector(`.beat-cell[data-k="${nearest.k}"]`);
          if (cell) cell.classList.add('live-now');
        }
      }
    }

    function wireReportActions() {
      const dl = document.getElementById('report-download');
      if (dl) dl.addEventListener('click', () => {
        Slot.downloadJson(`风铃结算-${state.sceneId}-${state.padPoint || 'nopad'}.json`, state.report);
        toast('结算报告已导出');
      });
      const again = document.getElementById('report-again');
      if (again) again.addEventListener('click', restartSame);
      const setup = document.getElementById('report-setup');
      if (setup) setup.addEventListener('click', backToSetup);
    }

    return () => { if (state.view) state.view.destroy(); };
  }

  // ---------- 结算报告卡片（试玩页用） ----------
  function statusChip(e) {
    const map = { ontime: 'st-ontime', early: 'st-early', late: 'st-late', cueLost: 'st-cueLost', missing: 'st-missing' };
    const label = { ontime: '准时', early: '过早', late: '过晚', cueLost: '信号丢失', missing: '未过场' };
    return `<span class="status-chip ${map[e.status] || ''}">${label[e.status] || e.status}</span>`;
  }

  function renderReportCard(rep, ctx) {
    const pct = rep.score;
    const gradeCls = rep.score >= 90 ? 'g90' : rep.score >= 75 ? 'g75' : rep.score >= 55 ? 'g55' : 'g0';
    const entRows = rep.entrances.map((e) => `
      <tr>
        <td><b>${esc(e.name)}</b> <span class="tag ${e.actor === 'A' ? 'red' : 'blue'}">${e.actor}</span></td>
        <td>${e.cueChime.toUpperCase()}·k${e.cueBeat}<br/><span class="muted">t=${e.cueTime}s</span></td>
        <td class="num">${e.cue ? e.cue.clarity : '—'}</td>
        <td class="num">${e.crossT != null ? e.crossT + 's' : '无'}</td>
        <td class="num">${e.crossDelta != null ? (e.crossDelta > 0 ? '+' : '') + e.crossDelta + 's' : '—'}</td>
        <td>${statusChip(e)}<div class="muted" style="margin-top:3px">${esc(e.reason)}</div>
          ${e.falseCue ? `<div class="tag red" style="margin-top:4px">误 cue @${e.falseCue.at}s c=${e.falseCue.clarity}</div>` : ''}
        </td>
      </tr>`).join('');

    const beatRows = rep.beats.map((b) => `
      <tr>
        <td>k${b.k}</td><td>${b.t}s</td><td>${b.chime.toUpperCase()}</td>
        <td>${b.status === 'clear' ? '<span class="status-chip st-ontime">清晰</span>' : '<span class="status-chip st-cueLost">未计</span>'}</td>
        <td class="num"><span class="clarity-bar ${b.clarity >= CORE.RULES.cueClarity ? 'cue' : ''}"><i style="width:${Math.round((b.clarity || 0) * 100)}%"></i></span> ${b.clarity || 0}</td>
        <td class="num">${b.dt != null ? (b.dt > 0 ? '+' : '') + b.dt : '—'}</td>
      </tr>`).join('');

    const accRows = rep.accidental.length ? rep.accidental.map((e) =>
      `<tr><td>${e.t}s</td><td>${e.chime.toUpperCase()}</td><td class="num">${e.strength.toFixed(2)}</td><td class="num">${e.clarity}</td><td>${esc(e.puppet || e.via)}</td></tr>`).join('')
      : '<tr><td colspan="5" class="muted">无谱面外碰响。</td></tr>';

    let tradeoff = '';
    if (rep.padPoint) {
      const cf = rep.counterfactual;
      const curEnt = rep.entrances.map((e) => `${e.actor}:${e.status}`).join(' / ');
      const cfEnt = cf ? cf.entrances.map((e) => `${e.actor}:${e.status}`).join(' / ') : '';
      tradeoff = `
        <div class="report-section">
          <h3>软垫取舍 · 同一份操作记录的撤垫对照</h3>
          <div class="tradeoff-grid">
            <div class="tradeoff-card current">
              <h4>本次：软垫在 ${rep.padPoint.toUpperCase()}</h4>
              <div class="mini-metric"><span>总分 / 评级</span><b>${rep.score} · ${rep.grade}</b></div>
              <div class="mini-metric"><span>清晰节拍</span><b>${rep.clearBeats}/${rep.totalBeats}</b></div>
              <div class="mini-metric"><span>可闻误触 / 闷音</span><b>${rep.audibleAccidentalCount} / ${rep.muffledCount}</b></div>
              <div class="mini-metric"><span>入场状态</span><b>${esc(curEnt)}</b></div>
              <div class="mini-metric"><span>被闷节拍 k</span><b>${rep.padAnalysis.affectedBeatKs.join(', ') || '无'}</b></div>
            </div>
            <div class="tradeoff-card counter">
              <h4>撤垫对照：同一批事件重算</h4>
              ${cf ? `
              <div class="mini-metric"><span>总分 / 评级</span><b>${cf.score} · ${cf.grade}</b></div>
              <div class="mini-metric"><span>清晰节拍</span><b>${cf.clearBeats}/${cf.totalBeats}</b></div>
              <div class="mini-metric"><span>可闻误触</span><b>${cf.audibleAccidentalCount}</b></div>
              <div class="mini-metric"><span>入场状态</span><b>${esc(cfEnt)}</b></div>
              <p class="muted" style="margin-top:6px">撤垫后事件时刻与力度不变，仅移除软垫折减重新结算——这就是「改后消除误触，却可能丢尾声信号」的同一记录对照。</p>` : '<p class="muted">无对照。</p>'}
            </div>
          </div>
        </div>`;
    } else {
      tradeoff = `
        <div class="report-section card" style="box-shadow:none;background:rgba(255,248,232,.5)">
          <h3>软垫配额尚未使用</h3>
          <p class="muted">本场未加软垫。想验证导演的两难：回到选场，把唯一的软垫放到 <b>p4 徵位（小钟尾声 cue）</b>再演一次——节拍仍听得见，但 cue 清晰度会跌破 0.55 采信线，尾声将 cueLost；放到 p3 则能在保住全部 cue 的同时压低轻擦。</p>
        </div>`;
    }

    return `
      <section class="card report-card">
        <div class="report-hero">
          <div class="score-ring" style="--p:${pct}">
            <div class="ring-inner"><div class="num">${rep.score}</div><div class="lbl">总分</div></div>
          </div>
          <div class="grow">
            <div class="grade-badge ${gradeCls}">${rep.grade}</div>
            <div class="report-headline">${esc(rep.headline)}</div>
            <div class="flag-row">${rep.flags.map((f) => `<span class="tag red">${esc(f)}</span>`).join('')}</div>
          </div>
        </div>
        <div class="live-stats" style="margin-top:14px">
          <div class="stat-box"><div class="sv">${rep.clearBeats}/${rep.totalBeats}</div><div class="sl">清晰节拍</div></div>
          <div class="stat-box"><div class="sv">${rep.beatScore}</div><div class="sl">节拍质量分</div></div>
          <div class="stat-box"><div class="sv">${rep.audibleAccidentalCount}</div><div class="sl">可闻误触</div></div>
          <div class="stat-box"><div class="sv">${rep.echoOverlapCount}</div><div class="sl">回音重叠风险</div></div>
        </div>

        <div class="report-section">
          <h3>演员入场结算（cue 采信线 c≥${CORE.RULES.cueClarity}）</h3>
          <table class="data-table">
            <thead><tr><th>演员</th><th>cue</th><th class="num">cue清晰度</th><th>过场时刻</th><th class="num">Δ</th><th>判定</th></tr></thead>
            <tbody>${entRows}</tbody>
          </table>
        </div>

        ${tradeoff}

        <details class="report-section" open>
          <summary style="cursor:pointer;font-weight:700;color:var(--wood-dark);letter-spacing:1px">节拍明细（${rep.clearBeats}/${rep.totalBeats} 清晰，判定窗 ±${rep.windowSec}s，清晰线 ${CORE.RULES.clearClarity}）</summary>
          <table class="data-table">
            <thead><tr><th>拍</th><th>谱时</th><th>片</th><th>状态</th><th class="num">清晰度</th><th class="num">时差</th></tr></thead>
            <tbody>${beatRows}</tbody>
          </table>
        </details>

        <details class="report-section">
          <summary style="cursor:pointer;font-weight:700;color:var(--wood-dark);letter-spacing:1px">误触与闷音（${rep.accidental.length} 事件 / 闷音 ${rep.muffledCount}）</summary>
          <table class="data-table">
            <thead><tr><th>时刻</th><th>铃片</th><th class="num">力度</th><th class="num">清晰度</th><th>来源</th></tr></thead>
            <tbody>${accRows}</tbody>
          </table>
          ${rep.muffled.length ? `<p class="muted" style="margin-top:8px">闷音（落在拍窗内但清晰度不足）：${rep.muffled.map((m) => `k${m.beatK}@${m.t}s ${m.chime}(c${m.clarity})`).join('；')}</p>` : ''}
        </details>

        <div class="report-actions">
          <button class="btn btn-primary" id="report-again">重排本场</button>
          <button class="btn" id="report-setup">换戏 / 重选软垫</button>
          <button class="btn btn-gold" id="report-download">导出结算 JSON</button>
          <a class="btn btn-dark" href="#/editor/${ATTACHMENT_ID}">去编辑器重编</a>
          <a class="btn" href="#/reference/${ATTACHMENT_ID}">看封存参照复演</a>
        </div>
      </section>`;
  }

  // ---------- 路由启动 ----------
  let currentDestroy = null;
  async function route() {
    if (currentDestroy) {
      try { currentDestroy(); } catch (e) { console.error('page destroy error', e); }
      currentDestroy = null;
    }
    const hash = root.location.hash || '#/';
    const app = document.getElementById('app');
    app.innerHTML = '<div class="boot-splash"><div><div class="boot-seal">铃</div><p>正在载入布景…</p></div></div>';
    root.scrollTo(0, 0);
    try {
      const pkg = await getPkg();
      if (hash.indexOf('#/play/') === 0) currentDestroy = mountPlay(app, pkg);
      else if (hash.indexOf('#/editor/') === 0) currentDestroy = root.WCPEditor.mount(app, pkg, audio);
      else if (hash.indexOf('#/materials/') === 0) currentDestroy = mountMaterials(app, pkg);
      else if (hash.indexOf('#/reference/') === 0) currentDestroy = root.WCPReference.mount(app, pkg, audio);
      else currentDestroy = mountHome(app, pkg);
    } catch (err) {
      console.error(err);
      app.innerHTML = navHTML('home') + `<main class="container"><div class="card">
        <h2>附件装载失败</h2><p class="muted">${esc(err.message)}</p>
        <button class="btn btn-primary" onclick="location.reload()">重新装载</button></div></main>`;
    }
  }

  root.addEventListener('hashchange', route);
  root.WCPApp = { route, renderReportCard, navHTML };
  route();
})(typeof globalThis !== 'undefined' ? globalThis : this);
