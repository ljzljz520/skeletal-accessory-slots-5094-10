/*
 * 纸偶动画编辑器：载入可编辑试件（工厂开场试件 / 浏览器试件库 / JSON 导入），
 * 9 条关键帧轨道时间轴 + 画布暂停拖拽直接记录关键帧，
 * 预览走同一个 StageView（同一物理 / 碰撞 / WebAudio / evaluate 结算），
 * 支持下载 .specimen.json、收入 localStorage 试件库、导入与送试玩。
 */
(function (root) {
  'use strict';
  const CORE = root.WCP_CORE;
  const Slot = root.WCPSlot;
  const { toast, escapeHtml: esc } = Slot;

  const LANES = [
    { key: 'A.x', label: 'A · 位移', cls: 'a' },
    { key: 'A.arm', label: 'A · 挥臂', cls: 'a' },
    { key: 'B.x', label: 'B · 位移', cls: 'b' },
    { key: 'B.arm', label: 'B · 挥臂', cls: 'b' },
    { key: 'chime.p1.a', label: 'P1 · 宫角', cls: 'ch' },
    { key: 'chime.p2.a', label: 'P2 · 商角', cls: 'ch' },
    { key: 'chime.p3.a', label: 'P3 · 角', cls: 'ch' },
    { key: 'chime.p4.a', label: 'P4 · 徵角', cls: 'ch' },
    { key: 'chime.p5.a', label: 'P5 · 羽角', cls: 'ch' },
  ];

  const STATUS_LABEL = { ontime: '准时', early: '过早', late: '过晚', cueLost: '信号丢失', missing: '未过场' };
  const STATUS_CLS = { ontime: 'st-ontime', early: 'st-early', late: 'st-late', cueLost: 'st-cueLost', missing: 'st-missing' };

  function deepClone(o) { return JSON.parse(JSON.stringify(o)); }

  // 开场试件只覆盖 k0..k9 与阿绫入场：预览结算用裁剪后的谱面，
  // 否则 evaluate 会按完整 16 拍（含未编排的 B 尾声 cue）扣分。
  function buildPreviewScene(pkg, spec) {
    const base = pkg.scenes[spec.sceneId || 'melody'] || pkg.scenes.melody;
    const scene = deepClone(base);
    const ks = new Set((spec.cueMarkers || []).map((m) => m.k));
    if (ks.size) {
      scene.beats = scene.beats.filter((b) => ks.has(b.k));
      scene.entrances = (scene.entrances || []).filter((e) => ks.has(e.cue.beat));
    }
    scene.duration = spec.duration;
    return scene;
  }

  function mount(app, pkg, audio) {
    const nav = root.WCPApp && root.WCPApp.navHTML ? root.WCPApp.navHTML('editor') : '';

    let spec = deepClone(pkg.specimen);
    let tracks = spec.keyframeTracks;
    let duration = spec.duration;
    let padPoint = spec.padPoint || 'p3';
    let currentT = 0;
    let sel = null;
    let view = null;
    let destroyed = false;
    let tlQueued = false;

    const previewPkg = Object.assign({}, pkg, { scene: buildPreviewScene(pkg, spec) });

    app.innerHTML = nav + `
      <main class="container">
        <div class="page-head">
          <div class="crumb">附件插槽 / ${esc(pkg.attachment.name)} / 纸偶动画编辑器</div>
          <h1>纸偶动画编辑器 · 重编开场</h1>
          <div class="sub">载入「开场试件」后可改 9 条轨道：在画布暂停状态下直接拖偶身、拖手挥臂、拖铃片，
          会在当前幕钟时刻写入关键帧；点时间轴菱形可选中删除。预览与结算走与试玩完全相同的物理、碰撞、合成音与结算管线。</div>
        </div>
        <div class="editor-layout">
          <div class="editor-main">
            <section class="editor-canvas-frame">
              <span class="editor-badge tag gold">编辑模式 · 暂停时拖画布即记录关键帧</span>
              <div class="editor-canvas-wrap"><canvas id="editor-canvas"></canvas></div>
            </section>
            <div class="editor-toolbar">
              <button class="btn btn-primary btn-sm" id="ed-play">▶ 预览</button>
              <button class="btn btn-sm" id="ed-restart">↻ 从头预览并结算</button>
              <button class="btn btn-sm" id="ed-seek0">回到起点</button>
              <span class="tag" id="ed-time">0.00s / ${duration.toFixed(2)}s</span>
              <span class="grow"></span>
              <button class="btn btn-danger btn-sm" id="ed-delkey">删除选中帧</button>
            </div>
            <section class="card timeline-card">
              <div class="timeline-head">
                <h2 style="margin:0">关键帧时间轴</h2>
                <span class="muted" style="font-size:12px">点菱形选中 · 点标尺/轨道定位 · Delete 删帧</span>
              </div>
              <div class="tl-ruler" id="tl-ruler" title="拖动定位幕钟"></div>
              <div class="tl-lanes" id="tl-lanes"></div>
            </section>
            <section class="card" id="ed-report-card" style="margin-top:14px">
              <h2 style="margin-top:0">预览结算</h2>
              <p class="muted">点「从头预览并结算」，试件播完后在此显示与试玩页同口径的结算；也可在预览途中暂停后用当前状态结算。</p>
              <button class="btn btn-gold btn-sm" id="ed-settle-now">按当前轨道重放并结算</button>
            </section>
          </div>
          <aside class="editor-side">
            <section class="card">
              <h2>试件</h2>
              <label class="field-label" for="ed-title">试件标题</label>
              <input class="text-input" id="ed-title" value="${esc(spec.title || '')}">
              <div class="keyinfo" id="ed-spec-info"></div>
              <div class="row" style="margin-top:10px">
                <button class="btn btn-primary btn-sm" id="ed-save">保存试件 JSON</button>
                <button class="btn btn-gold btn-sm" id="ed-libsave">存入试件库</button>
              </div>
              <div class="row" style="margin-top:8px">
                <button class="btn btn-sm" id="ed-import">导入试件 JSON</button>
                <input type="file" id="ed-file" accept=".json,application/json" hidden>
                <a class="btn btn-dark btn-sm" href="#/play/${pkg.id}">去试玩页手演 →</a>
              </div>
            </section>
            <section class="card">
              <h2>选中关键帧</h2>
              <div class="keyinfo" id="ed-keyinfo">未选中。点时间轴上的菱形，或在画布上拖动姿态自动写入。</div>
            </section>
            <section class="card">
              <h2>浏览器试件库</h2>
              <div id="ed-lib"></div>
            </section>
          </aside>
        </div>
      </main>`;

    const $ = (id) => document.getElementById(id);

    // ---------- 时间轴模型 ----------
    function keysOf(trackKey) {
      const tr = tracks[trackKey];
      return Array.isArray(tr) ? tr : (tr && tr.keys) || [];
    }
    function pct(t) { return Math.max(0, Math.min(1, t / duration)); }

    function renderRuler() {
      const ruler = $('tl-ruler');
      if (!ruler) return;
      let html = '';
      for (let t = 0; t <= duration + 0.001; t += 1) {
        html += `<span class="tl-tick" style="left:${(pct(t) * 100).toFixed(3)}%">${t | 0}s</span>`;
      }
      ruler.innerHTML = html;
    }

    function updatePlayhead() {
      const timeEl = $('ed-time');
      if (timeEl) timeEl.textContent = `${currentT.toFixed(2)}s / ${duration.toFixed(2)}s`;
      const ph = $('tl-playhead');
      const track0 = document.querySelector('.tl-track');
      if (!ph || !track0) return;
      ph.style.left = (track0.offsetLeft + pct(currentT) * track0.offsetWidth) + 'px';
    }

    function updateKeyInfo() {
      const el = $('ed-keyinfo');
      if (!el) return;
      if (!sel) {
        el.textContent = '未选中。点时间轴上的菱形，或在画布上拖动姿态自动写入。';
        return;
      }
      const ks = keysOf(sel.track);
      const k = ks.find((x) => Math.abs(x.t - sel.t) < 0.02) || ks[0];
      const lane = LANES.find((l) => l.key === sel.track);
      el.innerHTML = `<b>${esc(lane ? lane.label : sel.track)}</b><br>
        时刻 t = <b>${k ? k.t : sel.t}s</b><br>
        数值 v = <b>${k ? k.v : '—'}</b>${sel.track.indexOf('.arm') >= 0 ? '（弧度，0 为垂向下，正角向右摆）' : sel.track.indexOf('.a') >= 0 ? '（铃片角弧度）' : '（舞台逻辑坐标 px）'}<br>
        <button class="btn btn-danger btn-sm" id="ed-delete-sel" style="margin-top:6px">删除此帧</button>`;
      const b = $('ed-delete-sel');
      if (b) b.addEventListener('click', deleteSelected);
    }

    function renderTimeline() {
      const lanes = $('tl-lanes');
      if (!lanes) return;
      lanes.innerHTML = LANES.map((lane) => {
        const ks = keysOf(lane.key);
        const diamonds = ks.map((k) => {
          const isSel = sel && sel.track === lane.key && Math.abs(sel.t - k.t) < 0.02;
          return `<button type="button" class="tl-key ${lane.cls} ${isSel ? 'selected' : ''}"
            style="left:${(pct(k.t) * 100).toFixed(3)}%"
            data-track="${lane.key}" data-t="${k.t}"
            title="${esc(lane.label)} · t=${k.t}s · v=${k.v}"></button>`;
        }).join('');
        return `<div class="tl-lane">
          <div class="tl-label">${esc(lane.label)}</div>
          <div class="tl-track" data-track="${lane.key}">${diamonds}</div>
        </div>`;
      }).join('') + '<div class="tl-playhead" id="tl-playhead"></div>';
      updatePlayhead();
      updateKeyInfo();
    }

    function scheduleTimelineRender() {
      if (tlQueued || destroyed) return;
      tlQueued = true;
      root.requestAnimationFrame(() => {
        tlQueued = false;
        if (!destroyed) renderTimeline();
      });
    }

    function upsertKey(trackKey, t, v) {
      const arr = keysOf(trackKey);
      const hit = arr.find((k) => Math.abs(k.t - t) < 0.02);
      if (hit) hit.v = v;
      else arr.push({ t, v });
      arr.sort((a, b) => a.t - b.t);
      sel = { track: trackKey, t };
    }

    function deleteSelected() {
      if (!sel) { toast('请先点选一个关键帧'); return; }
      const tr = tracks[sel.track];
      const arr = Array.isArray(tr) ? tr : tr.keys;
      const idx = arr.findIndex((k) => Math.abs(k.t - sel.t) < 0.02);
      if (idx >= 0) arr.splice(idx, 1);
      if (tr && !Array.isArray(tr)) arr.sort((a, b) => a.t - b.t);
      sel = null;
      renderTimeline();
      seekTo(currentT);
      toast('关键帧已删除');
    }

    function seekTo(t) {
      currentT = Math.max(0, Math.min(duration, t));
      if (view) view.seek(currentT);
      updatePlayhead();
    }

    // ---------- 舞台 ----------
    view = new root.WCPStage.StageView($('editor-canvas'), {
      pkg: previewPkg,
      audio,
      mode: 'keyframes',
      tracks,
      duration,
      editMode: true,
      padPoint,
      onTick: (snap) => {
        currentT = snap.t;
        updatePlayhead();
        const pb = $('ed-play');
        if (pb) pb.textContent = snap.playing ? '⏸ 暂停' : '▶ 预览';
      },
      onEnd: (rep) => renderEditorReport(rep),
      onEditKey: (k, t, v) => {
        if (k === null) {
          renderTimeline();
          try { view.seek(view.world.t); } catch (_) { /* 刷新烘焙失败不阻塞编辑 */ }
        } else {
          upsertKey(k, t, v);
          scheduleTimelineRender();
        }
      },
    });
    view.seek(0.01);

    // ---------- 标尺 / 时间轴交互 ----------
    const ruler = $('tl-ruler');
    let scrubbing = false;
    const seekFromRuler = (e) => {
      const r = ruler.getBoundingClientRect();
      seekTo(((e.clientX - r.left) / r.width) * duration);
    };
    ruler.addEventListener('pointerdown', (e) => {
      scrubbing = true;
      try { ruler.setPointerCapture(e.pointerId); } catch (_) {}
      seekFromRuler(e);
    });
    ruler.addEventListener('pointermove', (e) => { if (scrubbing) seekFromRuler(e); });
    ruler.addEventListener('pointerup', () => { scrubbing = false; });
    ruler.addEventListener('pointercancel', () => { scrubbing = false; });

    $('tl-lanes').addEventListener('click', (e) => {
      const keyEl = e.target.closest('.tl-key');
      if (keyEl) {
        e.stopPropagation();
        sel = { track: keyEl.dataset.track, t: parseFloat(keyEl.dataset.t) };
        renderTimeline();
        return;
      }
      const tr = e.target.closest('.tl-track');
      if (tr) {
        const r = tr.getBoundingClientRect();
        seekTo(((e.clientX - r.left) / r.width) * duration);
      }
    });

    function onKeyDown(e) {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (sel) { e.preventDefault(); deleteSelected(); }
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (view.playing) view.pauseKeyframes(); else { audio.unlock(); view.playKeyframes(); }
      }
    }
    root.addEventListener('keydown', onKeyDown);

    // ---------- 工具栏 ----------
    $('ed-play').addEventListener('click', () => {
      audio.unlock();
      if (view.playing) view.pauseKeyframes();
      else view.playKeyframes();
    });
    $('ed-restart').addEventListener('click', () => {
      audio.unlock();
      $('ed-report-card').innerHTML = reportCardShell('正在从头复演并结算…');
      view.restartKeyframes();
    });
    $('ed-seek0').addEventListener('click', () => { view.pauseKeyframes(); sel = null; renderTimeline(); seekTo(0); });
    $('ed-delkey').addEventListener('click', deleteSelected);
    $('ed-settle-now').addEventListener('click', () => {
      audio.unlock();
      $('ed-report-card').innerHTML = reportCardShell('正在按当前轨道重放并结算…');
      view.restartKeyframes();
    });

    // ---------- 试件信息 / 保存 / 导入 / 库 ----------
    function renderSpecInfo() {
      const trackCount = Object.keys(tracks).length;
      const keyCount = LANES.reduce((s, l) => s + keysOf(l.key).length, 0);
      $('ed-spec-info').innerHTML =
        `来源：<b>${esc(spec.sceneTitle || spec.sceneId || '试件')}</b>（${esc(spec.sceneId || 'melody')}）<br>` +
        `时长 <b>${duration.toFixed(3)}s</b> · 软垫位 <b>${padPoint.toUpperCase()}</b> · ` +
        `轨道 <b>${trackCount}</b> · 关键帧 <b>${keyCount}</b><br>` +
        `格式 ${esc(spec.format || 'wcp-puppet-specimen')} v${spec.formatVersion || 1}`;
    }

    function buildSpecimenObject() {
      return {
        format: 'wcp-puppet-specimen',
        formatVersion: 1,
        id: spec.id || ('spec-' + Date.now()),
        title: $('ed-title').value.trim() || spec.title || '未命名试件',
        attachmentId: pkg.id,
        sceneId: spec.sceneId || 'melody',
        sceneTitle: spec.sceneTitle,
        kind: 'edited-specimen',
        padPoint,
        duration: Math.round(duration * 1000) / 1000,
        bpm: spec.bpm,
        startOffset: spec.startOffset,
        beatWindow: spec.beatWindow,
        camera: spec.camera || { width: CORE.STAGE.W, height: CORE.STAGE.H },
        keyframeTracks: tracks,
        cueMarkers: spec.cueMarkers || [],
        entrances: spec.entrances || [],
        editorHints: spec.editorHints || [],
        editedAt: new Date().toISOString(),
      };
    }

    $('ed-save').addEventListener('click', () => {
      const out = buildSpecimenObject();
      Slot.downloadJson(out.id + '.specimen.json', out);
      toast('试件 JSON 已下载：' + out.id);
    });
    $('ed-libsave').addEventListener('click', () => {
      const out = buildSpecimenObject();
      const rec = Slot.saveSpecimenToLibrary(out);
      renderLibrary();
      renderSpecInfo();
      toast('已存入浏览器试件库：' + rec.title, 'ok');
    });
    $('ed-import').addEventListener('click', () => $('ed-file').click());
    $('ed-file').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const obj = JSON.parse(await file.text());
        if (obj.format !== 'wcp-puppet-specimen' || !obj.keyframeTracks) {
          throw new Error('缺少 wcp-puppet-specimen 轨道');
        }
        loadSpecimen(obj);
        toast('已导入试件：' + (obj.title || file.name), 'ok');
      } catch (err) {
        toast('导入失败：' + err.message, 'error', 3800);
      }
      e.target.value = '';
    });

    function renderLibrary() {
      const host = $('ed-lib');
      if (!host) return;
      const list = Slot.listSpecimens();
      if (!list.length) {
        host.innerHTML = '<p class="muted">试件库为空。点「存入试件库」把当前编辑结果保存在本浏览器（localStorage，最多 30 件）。</p>';
        return;
      }
      host.innerHTML = list.map((rec) => `
        <div class="lib-item">
          <span class="lib-name" title="${esc(rec.title)}">${esc(rec.title)}
            <br><small class="muted">${esc(rec.sceneId || '')} · ${rec.duration || '?'}s · ${new Date(rec.savedAt).toLocaleString()}</small>
          </span>
          <button class="btn btn-sm" data-lib-load="${esc(rec.id)}">载入</button>
          <button class="btn btn-sm btn-danger" data-lib-del="${esc(rec.id)}">删</button>
        </div>`).join('');
    }
    $('ed-lib').addEventListener('click', (e) => {
      const loadBtn = e.target.closest('[data-lib-load]');
      const delBtn = e.target.closest('[data-lib-del]');
      if (loadBtn) {
        const rec = Slot.listSpecimens().find((x) => x.id === loadBtn.dataset.libLoad);
        if (rec && rec.spec) loadSpecimen(rec.spec);
      } else if (delBtn) {
        Slot.deleteSpecimen(delBtn.dataset.libDel);
        renderLibrary();
        toast('已从试件库删除');
      }
    });

    function loadSpecimen(obj) {
      spec = obj;
      tracks = obj.keyframeTracks;
      duration = obj.duration || 7.5;
      padPoint = obj.padPoint || 'p3';
      sel = null;
      currentT = 0;
      $('ed-title').value = obj.title || '未命名试件';
      previewPkg.scene = buildPreviewScene(pkg, obj);
      view.pkg = previewPkg;
      view.padPoint = padPoint;
      view.setTracks(tracks, duration);
      renderRuler();
      renderTimeline();
      renderSpecInfo();
      $('ed-report-card').innerHTML = reportCardShell('试件已载入，点「从头预览并结算」查看结果。');
    }

    // ---------- 预览结算（紧凑版） ----------
    function gradeCls(score) {
      return score >= 90 ? 'g90' : score >= 75 ? 'g75' : score >= 55 ? 'g55' : 'g0';
    }
    function reportCardShell(loadingText) {
      return `<h2 style="margin-top:0">预览结算</h2><p class="muted">${esc(loadingText)}</p>`;
    }
    function renderEditorReport(rep) {
      const entRows = rep.entrances.map((e) => `
        <tr>
          <td><b>${esc(e.name)}</b> <span class="tag ${e.actor === 'A' ? 'red' : 'blue'}">${e.actor}</span></td>
          <td>${e.cueChime.toUpperCase()}·k${e.cueBeat} · c=${e.cue ? e.cue.clarity : '—'}</td>
          <td class="num">${e.crossT != null ? e.crossT + 's' : '无'}</td>
          <td class="num">${e.crossDelta != null ? (e.crossDelta > 0 ? '+' : '') + e.crossDelta + 's' : '—'}</td>
          <td><span class="status-chip ${STATUS_CLS[e.status] || ''}">${STATUS_LABEL[e.status] || e.status}</span>
            <div class="muted">${esc(e.reason)}</div></td>
        </tr>`).join('');
      $('ed-report-card').innerHTML = `
        <h2 style="margin-top:0">预览结算 · ${esc(rep.sceneTitle)}（裁剪开场谱面）</h2>
        <div class="report-hero">
          <div class="score-ring" style="--p:${rep.score}">
            <div class="ring-inner"><div class="num">${rep.score}</div><div class="lbl">总分</div></div>
          </div>
          <div class="grow">
            <div class="grade-badge ${gradeCls(rep.score)}">${rep.grade}</div>
            <div class="report-headline">${esc(rep.headline)}</div>
            <div class="flag-row">${rep.flags.map((f) => `<span class="tag red">${esc(f)}</span>`).join('') || '<span class="tag jade">无风险标记</span>'}</div>
          </div>
        </div>
        <div class="live-stats" style="margin-top:12px">
          <div class="stat-box"><div class="sv">${rep.clearBeats}/${rep.totalBeats}</div><div class="sl">清晰节拍</div></div>
          <div class="stat-box"><div class="sv">${rep.eventCount}</div><div class="sl">碰响事件</div></div>
          <div class="stat-box"><div class="sv">${rep.audibleAccidentalCount}</div><div class="sl">可闻误触</div></div>
          <div class="stat-box"><div class="sv">${rep.muffledCount}</div><div class="sl">闷音</div></div>
        </div>
        <table class="data-table">
          <thead><tr><th>演员</th><th>cue</th><th class="num">过场</th><th class="num">Δ</th><th>判定</th></tr></thead>
          <tbody>${entRows || '<tr><td colspan="5" class="muted">该裁剪谱面不含入场 cue。</td></tr>'}</tbody>
        </table>
        <div class="report-actions">
          <button class="btn btn-gold btn-sm" id="ed-report-again">再预览一次</button>
          <button class="btn btn-sm" id="ed-report-export">导出预览结算 JSON</button>
          <a class="btn btn-dark btn-sm" href="#/play/${pkg.id}">带著这版编排去完整试玩</a>
        </div>`;
      const again = $('ed-report-again');
      if (again) again.addEventListener('click', () => { audio.unlock(); view.restartKeyframes(); });
      const exp = $('ed-report-export');
      if (exp) exp.addEventListener('click', () => Slot.downloadJson(`编辑器预览结算-${spec.id}.json`, rep));
    }

    renderRuler();
    renderTimeline();
    renderSpecInfo();
    renderLibrary();

    return function destroy() {
      destroyed = true;
      root.removeEventListener('keydown', onKeyDown);
      if (view) view.destroy();
    };
  }

  root.WCPEditor = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
