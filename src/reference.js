/*
 * 另行采集参照页：
 * 1) 默认火漆封存；揭晓时用与 Node 采集器相同的 canonicalString + SHA-256 复核 checksum；
 * 2) 展示两场戏主运行结算与 6 个软垫位的同轨对照矩阵；
 * 3) 揭晓后可用 capture.runs[scene].tracks 在同一个 StageView（同一 core）里复演，
 *    播完把浏览器实时结算与 Node 采集报告逐字段对照。
 */
(function (root) {
  'use strict';
  const CORE = root.WCP_CORE;
  const Slot = root.WCPSlot;
  const { toast, escapeHtml: esc } = Slot;

  const SCENE_IDS = ['melody', 'action'];
  const STATUS_LABEL = { ontime: '准时', early: '过早', late: '过晚', cueLost: '信号丢失', missing: '未过场' };
  const STATUS_CLS = { ontime: 'st-ontime', early: 'st-early', late: 'st-late', cueLost: 'st-cueLost', missing: 'st-missing' };

  function statusChip(s) {
    return `<span class="status-chip ${STATUS_CLS[s] || ''}">${STATUS_LABEL[s] || s}</span>`;
  }
  function gradeCls(score) {
    return score >= 90 ? 'g90' : score >= 75 ? 'g75' : score >= 55 ? 'g55' : 'g0';
  }

  async function verifyCapture(cap) {
    const { checksum, ...payload } = cap;
    const canonical = CORE.canonicalString(payload);
    if (!root.crypto || !root.crypto.subtle || !root.TextEncoder) {
      return { ok: false, hex: null, expected: checksum.value, reason: '当前环境不支持 crypto.subtle（需 localhost 或 https 安全上下文）' };
    }
    const buf = await root.crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
    const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    return { ok: hex === checksum.value, hex, expected: checksum.value, reason: null };
  }

  function mount(app, pkg, audio) {
    const nav = root.WCPApp && root.WCPApp.navHTML ? root.WCPApp.navHTML('reference') : '';
    const cap = pkg.reference;
    let verify = null;
    let activeScene = 'melody';
    let refView = null;
    let destroyed = false;

    app.innerHTML = nav + `
      <main class="container">
        <div class="page-head">
          <div class="crumb">附件插槽 / ${esc(pkg.attachment.name)} / 另行采集的参照</div>
          <h1>封存参照 · 揭晓与复演</h1>
          <div class="sub">这件参照由独立采集器 <b>tools/collect-reference.js</b> 用与本页完全相同的 <b>WCP_CORE</b>
          内核固定步长采集（无随机源），含两场戏的可复演轨道、事件、过场、完整结算与软垫对照实验。
          默认封存；揭晓先校验 sha256，通过后才可复演并与采集值逐项对照。</div>
        </div>
        <div class="ref-vault"><section class="card" id="vault-body"></section></div>
      </main>`;

    const body = document.getElementById('vault-body');

    function renderSealed() {
      body.innerHTML = `
        <div class="vault-sealed">
          <div class="vault-seal">参照<br>封存</div>
          <h2 style="color:var(--crimson-deep);letter-spacing:3px;margin:0">${esc(cap.title || '纸偶伴奏的风铃布景参照')}</h2>
          <p class="muted" style="max-width:680px;margin:12px auto 0">${esc(cap.description || '')}</p>
          <div class="verify-line" style="max-width:680px;margin:14px auto 0">
            封存校验值（${esc(cap.checksum.algorithm)} / ${esc(cap.checksum.canonicalization)}）：<br>
            ${esc(cap.checksum.value)}
          </div>
          <p class="muted" style="margin-top:12px">包含：${SCENE_IDS.map((id) => `《${esc(cap.runs[id].sceneTitle)}》${cap.runs[id].events.length} 事件 / ${cap.runs[id].steps} 步`).join('；')}；
          每场 6 个软垫位同轨对照。</p>
          <button class="btn btn-primary" id="ref-reveal" style="margin-top:16px;font-size:16px">揭晓参照并校验完整性</button>
          <div class="verify-line" id="ref-verify-line" style="display:none;max-width:680px;margin:14px auto 0;white-space:pre-line"></div>
        </div>`;
      document.getElementById('ref-reveal').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const line = document.getElementById('ref-verify-line');
        btn.disabled = true;
        line.style.display = 'block';
        line.className = 'verify-line';
        line.textContent = '正在按 wcp-canonical-v1 规范化全部字段并重算 SHA-256…';
        try {
          verify = await verifyCapture(cap);
          if (verify.hex) {
            line.className = 'verify-line ' + (verify.ok ? 'verify-ok' : 'verify-bad');
            line.textContent = (verify.ok ? '校验通过：浏览器重算值与封存值完全一致，参照记录完整未被改动。\n' : '校验失败：重算值与封存值不一致，参照可能被改动。\n') + verify.hex;
          } else {
            line.className = 'verify-line verify-bad';
            line.textContent = verify.reason + '\n封存值：' + verify.expected;
          }
          if (verify.ok) {
            toast('参照校验通过，已揭晓', 'ok');
            renderRevealed();
          } else if (verify.hex) {
            btn.disabled = false;
            toast('校验未通过，不予揭晓', 'error', 3600);
          } else {
            // 非安全上下文：允许查看但标记未校验
            toast('环境不支持摘要校验，已降级揭晓（仅供查看）', 'error', 3600);
            renderRevealed();
          }
        } catch (err) {
          btn.disabled = false;
          line.className = 'verify-line verify-bad';
          line.textContent = '校验异常：' + err.message;
        }
      });
    }

    function summaryHTML(run) {
      const r = run.report;
      const ent = r.entrances.map((e) => `
        <tr>
          <td><b>${esc(e.name)}</b> <span class="tag ${e.actor === 'A' ? 'red' : 'blue'}">${e.actor}</span></td>
          <td>${e.cueChime.toUpperCase()}·k${e.cueBeat} @${e.cueTime}s</td>
          <td class="num">${e.cue ? e.cue.clarity : '—'}</td>
          <td class="num">${e.crossT != null ? e.crossT + 's' : '无'}</td>
          <td class="num">${e.crossDelta != null ? (e.crossDelta > 0 ? '+' : '') + e.crossDelta : '—'}</td>
          <td>${statusChip(e.status)}</td>
        </tr>`).join('');
      return `
        <div class="report-hero">
          <div class="score-ring" style="--p:${r.score}">
            <div class="ring-inner"><div class="num">${r.score}</div><div class="lbl">采集总分</div></div>
          </div>
          <div class="grow">
            <div class="grade-badge ${gradeCls(r.score)}">${r.grade}</div>
            <div class="report-headline">${esc(r.headline)}</div>
            <div class="flag-row">${(r.flags || []).map((f) => `<span class="tag red">${esc(f)}</span>`).join('') || '<span class="tag jade">无风险标记</span>'}</div>
          </div>
        </div>
        <div class="live-stats" style="margin-top:12px">
          <div class="stat-box"><div class="sv">${r.clearBeats}/${r.totalBeats}</div><div class="sl">清晰节拍</div></div>
          <div class="stat-box"><div class="sv">${r.eventCount}</div><div class="sl">事件</div></div>
          <div class="stat-box"><div class="sv">${r.audibleAccidentalCount}</div><div class="sl">可闻误触</div></div>
          <div class="stat-box"><div class="sv">${r.echoOverlapCount}</div><div class="sl">回音重叠</div></div>
        </div>
        <table class="data-table" style="margin-top:12px">
          <thead><tr><th>演员</th><th>cue</th><th class="num">cue清晰度</th><th class="num">过场</th><th class="num">Δ</th><th>采集判定</th></tr></thead>
          <tbody>${ent}</tbody>
        </table>`;
    }

    function matrixHTML(sceneId) {
      const rows = cap.padExperiments[sceneId].map((s) => {
        const padLabel = s.padPoint ? s.padPoint.toUpperCase() : '不垫';
        const isMain = s.padPoint === cap.mainPadPoint;
        const ent = s.entrances.map((e) =>
          `<span style="display:inline-block;margin:1px 3px 1px 0">${e.actor}${statusChip(e.status)}</span>`).join('');
        return `<tr ${isMain ? 'style="background:rgba(201,162,75,.14)"' : ''}>
          <td><b>${padLabel}</b>${isMain ? ' <span class="tag gold">主运行</span>' : ''}</td>
          <td class="num"><b>${s.score}</b> · ${esc(s.grade)}</td>
          <td class="num">${s.clearBeats}/${s.totalBeats}</td>
          <td class="num">${s.eventCount}</td>
          <td class="num">${s.audibleAccidentalCount}</td>
          <td>${ent}</td>
        </tr>`;
      }).join('');
      const exp = cap.padExperiments[sceneId];
      const byPad = (p) => exp.find((s) => (s.padPoint || null) === p);
      const p4 = byPad('p4'), p1 = byPad('p1'), none = byPad(null), main = byPad(cap.mainPadPoint);
      const cueText = (s, actor) => {
        const e = s.entrances.find((x) => x.actor === actor);
        return e ? `${e.status}(cue c=${e.cueClarity == null ? '—' : e.cueClarity})` : '—';
      };
      return `
        <p class="muted" style="margin-top:0">同一套采集轨道、同一批事件，仅改变唯一软垫挂点后重算（物理由铃片角轨道保持一致，
        差异来自软垫的清晰度/阻尼/滤波口径）。关键对照：
        主选 <b>${cap.mainPadPoint.toUpperCase()}</b>：${main.score} 分，A ${cueText(main, 'A')}，B ${cueText(main, 'B')}；
        垫 <b>P4</b>（小钟尾声 cue 位）：${p4.score} 分，B ${cueText(p4, 'B')}；
        垫 <b>P1</b>（阿绫开场 cue 位）：${p1.score} 分，A ${cueText(p1, 'A')}；
        撤垫基线：${none.score} 分，A ${cueText(none, 'A')}，B ${cueText(none, 'B')}。</p>
        <table class="data-table">
          <thead><tr><th>软垫位</th><th class="num">总分 / 评级</th><th class="num">清晰拍</th><th class="num">事件</th><th class="num">可闻误触</th><th>入场状态</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`;
    }

    function renderCompare(fresh, run) {
      const host = document.getElementById('ref-compare');
      if (!host) return;
      const capRep = run.report;
      const byActor = (r) => Object.fromEntries((r.entrances || []).map((e) => [e.actor, e]));
      const f = byActor(fresh), c = byActor(capRep);
      const cell = (label, fv, cv) => {
        const ok = String(fv) === String(cv);
        return `<div class="compare-cell">
          <div class="cv ${ok ? 'match-yes' : 'match-no'}">${esc(String(fv))}</div>
          <div class="cl">${label}<br>采集：${esc(String(cv))} ${ok ? '<span class="match-yes">✓ 一致</span>' : '<span class="match-no">✗ 差异</span>'}</div>
        </div>`;
      };
      const cueVal = (e) => (e && e.cue ? e.cue.clarity : null);
      const cueC = (e) => (e && e.cue ? e.cue.clarity : '—');
      const allOk = fresh.score === capRep.score &&
        fresh.clearBeats === capRep.clearBeats &&
        fresh.eventCount === capRep.eventCount &&
        (f.A && c.A && f.A.status === c.A.status) &&
        (f.B && c.B && f.B.status === c.B.status) &&
        cueVal(f.A) === cueVal(c.A) &&
        cueVal(f.B) === cueVal(c.B);
      host.innerHTML = `
        <div class="verify-line ${allOk ? 'verify-ok' : 'verify-bad'}" style="margin-top:12px">
          ${allOk
            ? '复演对照通过：浏览器 StageView 实时结算与 Node 采集报告在总分、清晰拍、事件数与双演员入场判定上完全一致（共用 src/core.js 同一内核）。'
            : '复演与采集存在差异，请查看下方逐项对照。'}
          ${verify && verify.ok ? '<br>参照件 sha256 校验：通过。' : '<br>参照件 sha256 校验：未通过/未执行。'}
        </div>
        <div class="compare-grid">
          ${cell('总分', fresh.score, capRep.score)}
          ${cell('清晰节拍', `${fresh.clearBeats}/${fresh.totalBeats}`, `${capRep.clearBeats}/${capRep.totalBeats}`)}
          ${cell('碰响事件数', fresh.eventCount, run.events.length)}
          ${cell('阿绫入场', f.A ? f.A.status : '—', c.A ? c.A.status : '—')}
          ${cell('小钟入场', f.B ? f.B.status : '—', c.B ? c.B.status : '—')}
          ${cell('A cue 清晰度', cueC(f.A), cueC(c.A))}
          ${cell('B cue 清晰度', cueC(f.B), cueC(c.B))}
          ${cell('可闻误触', fresh.audibleAccidentalCount, capRep.audibleAccidentalCount)}
        </div>`;
    }

    function mountScene(sceneId) {
      activeScene = sceneId;
      if (refView) { try { refView.destroy(); } catch (_) {} refView = null; }
      const run = cap.runs[sceneId];
      document.querySelectorAll('#ref-tabs button').forEach((b) => {
        b.className = 'btn btn-sm ' + (b.dataset.scene === sceneId ? 'btn-primary' : '');
      });
      const summaryHost = document.getElementById('ref-summary');
      if (summaryHost) summaryHost.innerHTML = summaryHTML(run);
      const matrixHost = document.getElementById('ref-matrix');
      if (matrixHost) matrixHost.innerHTML = matrixHTML(sceneId);
      const compareHost = document.getElementById('ref-compare');
      if (compareHost) compareHost.innerHTML = '<p class="muted" style="margin-top:12px">点「复演本场参照」，用封存轨道在同一舞台与音频中完整演一遍；结束后自动给出与采集值的逐项对照。</p>';
      const timeEl = document.getElementById('ref-time');
      if (timeEl) timeEl.textContent = `0.0s / ${run.duration}s`;

      const scenePkg = Object.assign({}, pkg, { scene: pkg.scenes[sceneId] });
      const canvas = document.getElementById('ref-canvas');
      if (!canvas) return;
      refView = new root.WCPStage.StageView(canvas, {
        pkg: scenePkg,
        audio,
        mode: 'keyframes',
        tracks: run.tracks,
        duration: run.duration,
        editMode: false,
        padPoint: run.mainPadPoint,
        onTick: (snap) => {
          const t = document.getElementById('ref-time');
          if (t) t.textContent = `${snap.t.toFixed(1)}s / ${run.duration}s${snap.playing ? ' · 复演中' : ''}`;
        },
        onEnd: (rep) => { if (!destroyed) renderCompare(rep, run); },
      });
    }

    function renderRevealed() {
      body.innerHTML = `
        <div class="verify-line ${verify && verify.ok ? 'verify-ok' : 'verify-bad'}">
          ${verify && verify.ok
            ? 'SHA-256 校验通过 · ' + esc(verify.hex) + ' — 参照封存记录完整。'
            : '未通过完整性校验（或当前环境无法校验），以下内容仅供查看。封存值：' + esc(cap.checksum.value)}
        </div>
        <section class="card" style="margin-top:14px;box-shadow:none;background:rgba(255,248,232,.55)">
          <h2 style="margin-top:0">${esc(cap.title)}</h2>
          <p class="muted">${esc(cap.description || '')}</p>
          <div class="row">
            <span class="tag gold">内核 ${esc(CORE.VERSION || 'wcp-core')}</span>
            <span class="tag">固定步长 ${cap.collector ? cap.collector.fixedDt : CORE.STAGE.fixedDt}s</span>
            <span class="tag">确定性 · 无随机源</span>
            <span class="tag jade">主软垫 ${esc(cap.mainPadPoint)}</span>
            <span class="tag">采集器 ${esc(cap.collector ? cap.collector.script : 'tools/collect-reference.js')}</span>
          </div>
        </section>
        <div class="ref-scene-tabs" id="ref-tabs">
          ${SCENE_IDS.map((id) => `<button type="button" class="btn btn-sm ${id === activeScene ? 'btn-primary' : ''}" data-scene="${id}">
            《${esc(cap.runs[id].sceneTitle)}》${cap.runs[id].kind === 'action' ? '重动作' : '重旋律'} · ${cap.runs[id].bpm}bpm</button>`).join('')}
        </div>
        <section class="card">
          <div id="ref-summary"></div>
          <div class="ref-replay-frame" style="margin-top:14px">
            <div class="ref-replay-wrap"><canvas id="ref-canvas"></canvas></div>
          </div>
          <div class="editor-toolbar">
            <button class="btn btn-primary btn-sm" id="ref-play">▶ 复演本场参照</button>
            <button class="btn btn-sm" id="ref-pause">暂停</button>
            <button class="btn btn-sm" id="ref-restart">↻ 从头复演</button>
            <span class="tag" id="ref-time">0.0s</span>
            <span class="grow"></span>
            <button class="btn btn-gold btn-sm" id="ref-compare-now">立即比对当前结算</button>
          </div>
          <div id="ref-compare"></div>
        </section>
        <section class="card" style="margin-top:14px">
          <h2 style="margin-top:0">软垫取舍实验矩阵（采集值 · 同轨对照）</h2>
          <div id="ref-matrix"></div>
        </section>`;

      document.getElementById('ref-tabs').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-scene]');
        if (b) mountScene(b.dataset.scene);
      });
      document.getElementById('ref-play').addEventListener('click', () => { audio.unlock(); if (refView) refView.playKeyframes(); });
      document.getElementById('ref-pause').addEventListener('click', () => { if (refView) refView.pauseKeyframes(); });
      document.getElementById('ref-restart').addEventListener('click', () => { audio.unlock(); if (refView) refView.restartKeyframes(); });
      document.getElementById('ref-compare-now').addEventListener('click', () => {
        if (!refView) return;
        const rep = refView.getReport();
        renderCompare(rep, cap.runs[activeScene]);
        toast('已按当前世界状态结算并对照');
      });

      mountScene(activeScene);
    }

    renderSealed();

    return function destroy() {
      destroyed = true;
      if (refView) { try { refView.destroy(); } catch (_) {} refView = null; }
    };
  }

  root.WCPReference = { mount, verifyCapture };
})(typeof globalThis !== 'undefined' ? globalThis : this);
