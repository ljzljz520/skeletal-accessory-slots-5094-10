/*
 * StageView：Canvas 2D 舞台 + 指针实际操作 + 固定步物理循环。
 * 两种驱动：
 *   manual     —— 指针拖偶身位/手臂、拖铃片、移挂点夹；物理自由演化（试玩页）
 *   keyframes  —— applyKeyframes 驱动同一内核（编辑器预览 / 参照复演）
 * editMode 下暂停时，画布拖拽直接改写关键帧轨道（编辑器用）。
 */
(function (root) {
  'use strict';
  const CORE = root.WCP_CORE;
  const { STAGE, RULES } = CORE;

  if (typeof CanvasRenderingContext2D !== 'undefined' &&
      !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const rr = Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.moveTo(x + rr, y);
      this.arcTo(x + w, y, x + w, y + h, rr);
      this.arcTo(x + w, y + h, x, y + h, rr);
      this.arcTo(x, y + h, x, y, rr);
      this.arcTo(x, y, x + w, y, rr);
      this.closePath();
      return this;
    };
  }

  const MAT_COLORS = {
    'mat-brass': { base: '#d9b25c', light: '#f6e2a6', dark: '#8a6428', text: '#5a3d12' },
    'mat-bronze': { base: '#b07a45', light: '#ddb27e', dark: '#6e4523', text: '#3f2712' },
    'mat-bamboo': { base: '#b3b368', light: '#dedb9c', dark: '#71703a', text: '#3c3d1c' },
    'mat-cupronickel': { base: '#c6ccd3', light: '#f4f7fa', dark: '#7c848d', text: '#333a42' },
    'mat-steel': { base: '#aeb9c4', light: '#f0f5fa', dark: '#64717e', text: '#2c343d' },
  };

  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-6;
    let k = ((px - ax) * dx + (py - ay) * dy) / len2;
    k = Math.max(0, Math.min(1, k));
    const qx = ax + k * dx, qy = ay + k * dy;
    return Math.hypot(px - qx, py - qy);
  }

  class StageView {
    constructor(canvas, opts) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.pkg = opts.pkg;
      this.audio = opts.audio || null;
      this.mode = opts.mode || 'manual';
      this.tracks = opts.tracks || null;
      this.duration = opts.duration != null ? opts.duration : (this.pkg.scene.duration || 15);
      this.editMode = !!opts.editMode;
      this.onStrike = opts.onStrike || null;
      this.onTick = opts.onTick || null;
      this.onEnd = opts.onEnd || null;
      this.onEditKey = opts.onEditKey || null;

      this.padPoint = opts.padPoint || null;
      this.playing = false;
      this.ended = false;
      this.acc = 0;
      this.last = 0;
      this.tickAcc = 0;
      this.floaters = [];
      this.drag = null;
      this.hoverKind = null;
      this.curtain = this.mode === 'keyframes' ? 1 : 0;
      this.curtainTarget = this.mode === 'keyframes' ? 1 : 0;
      this._destroyed = false;

      this.world = CORE.createWorld({
        layout: this.pkg.layout,
        materials: this.pkg.materials,
        padPoint: this.padPoint,
        hooks: { onStrike: (ev, w) => this._strikeHook(ev, w) },
      });

      this._resize();
      this._ro = new root.ResizeObserver(() => this._resize());
      this._ro.observe(canvas);

      this._onPointerDown = (e) => this._pointerDown(e);
      this._onPointerMove = (e) => this._pointerMove(e);
      this._onPointerUp = (e) => this._pointerUp(e);
      canvas.addEventListener('pointerdown', this._onPointerDown);
      root.addEventListener('pointermove', this._onPointerMove);
      root.addEventListener('pointerup', this._onPointerUp);
      root.addEventListener('pointercancel', this._onPointerUp);

      this._raf = root.requestAnimationFrame((t) => this._frame(t));
    }

    _resize() {
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      const w = this.canvas.clientWidth || 1000;
      const h = this.canvas.clientHeight || 640;
      this.canvas.width = Math.max(1, Math.round(w * dpr));
      this.canvas.height = Math.max(1, Math.round(h * dpr));
    }

    destroy() {
      this._destroyed = true;
      root.cancelAnimationFrame(this._raf);
      if (this._ro) this._ro.disconnect();
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      root.removeEventListener('pointermove', this._onPointerMove);
      root.removeEventListener('pointerup', this._onPointerUp);
      root.removeEventListener('pointercancel', this._onPointerUp);
    }

    // ---------- 会话/播放控制 ----------
    startManual(padPoint) {
      this.padPoint = padPoint || null;
      CORE.resetWorldForSession(this.world, this.padPoint);
      this.floaters = [];
      this.ended = false;
      this.acc = 0;
      this.curtainTarget = 1;
      this.playing = true;
      this._emitTick();
    }

    stop() { this.playing = false; this._emitTick(); }

    playKeyframes() {
      if (this.ended || this.world.t >= this.duration - 0.01) this.restartKeyframes();
      this.playing = true;
      this._emitTick();
    }

    pauseKeyframes() { this.playing = false; this._emitTick(); }

    restartKeyframes() {
      CORE.resetWorldForSession(this.world, this.padPoint);
      this.floaters = [];
      this.ended = false;
      this.acc = 0;
      this.curtain = 1; this.curtainTarget = 1;
      this.playing = true;
      this._emitTick();
    }

    seek(t) {
      t = Math.max(0, Math.min(this.duration, t));
      CORE.resetWorldForSession(this.world, this.padPoint);
      const dt = STAGE.fixedDt;
      const steps = Math.round(t / dt);
      for (let i = 0; i < steps; i++) {
        CORE.applyKeyframes(this.world, this.tracks, this.world.t);
        CORE.stepWorld(this.world, dt);
      }
      this.ended = false;
      this._render();
      this._emitTick();
    }

    setTracks(tracks, duration) {
      this.tracks = tracks;
      if (duration != null) this.duration = duration;
      this.seek(0);
    }

    getReport() {
      return CORE.evaluate({
        scene: this.pkg.scene,
        padPoint: this.world.padPoint,
        events: this.world.events,
        crossings: this.world.crossings,
        materials: this.pkg.materials,
        layout: this.pkg.layout,
      });
    }

    snapshot() {
      const w = this.world;
      return {
        t: w.t, duration: this.duration, playing: this.playing,
        events: w.events.length,
        crossings: w.crossings.slice(),
        lastEvent: w.events[w.events.length - 1] || null,
        padPoint: w.padPoint,
      };
    }

    _emitTick() { if (this.onTick) this.onTick(this.snapshot()); }

    _strikeHook(ev, world) {
      const slot = this.pkg.layout.slots.find((s) => s.id === ev.chime);
      const mat = (slot && this.pkg.materials.find((m) => m.id === slot.materialId)) || null;
      if (this.audio) this.audio.strike(ev, slot, mat, ev.chime === world.padPoint);
      const c = world.chimes[ev.chime];
      const g = CORE.chimeGeometry(c);
      const note = slot ? slot.note : ev.chime;
      this.floaters.push({ x: g.center.x, y: g.center.y - 40, t: world.t, text: note, strength: ev.strength });
      if (this.floaters.length > 26) this.floaters.shift();
      if (this.onStrike) this.onStrike(ev, world);
    }

    // ---------- 主循环 ----------
    _frame(now) {
      if (this._destroyed) return;
      this._raf = root.requestAnimationFrame((t) => this._frame(t));
      if (!this.last) this.last = now;
      let wall = (now - this.last) / 1000;
      this.last = now;
      wall = Math.min(wall, 0.05);

      if (this.playing) {
        this.acc += wall;
        const dt = STAGE.fixedDt;
        let guard = 0;
        while (this.acc >= dt && guard < 12) {
          if (this.mode === 'keyframes') CORE.applyKeyframes(this.world, this.tracks, this.world.t);
          CORE.stepWorld(this.world, dt);
          this.acc -= dt;
          guard++;
          if (this.mode === 'keyframes' && this.world.stepCount >= Math.round(this.duration / dt)) {
            this._finishKeyframes();
            break;
          }
        }
        if (guard >= 12) this.acc = 0;
        this.tickAcc += wall;
        if (this.tickAcc >= 0.1) { this.tickAcc = 0; this._emitTick(); }
      }
      this.curtain += (this.curtainTarget - this.curtain) * Math.min(1, wall * 3.2);
      this._render();
    }

    _finishKeyframes() {
      this.playing = false;
      if (this.ended) return;
      this.ended = true;
      this._emitTick();
      if (this.onEnd) this.onEnd(this.getReport(), this.world);
    }

    // ---------- 指针坐标 / 命中 ----------
    _toLogical(e) {
      const r = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - r.left) / r.width) * STAGE.W,
        y: ((e.clientY - r.top) / r.height) * STAGE.H,
      };
    }

    _hit(x, y) {
      const w = this.world;
      // 挂点夹（横梁上的小夹）
      for (const c of Object.values(w.chimes)) {
        if (Math.hypot(x - c.x, y - STAGE.railY) <= 22) return { kind: 'clip', id: c.id };
      }
      // 偶手 / 手臂
      for (const p of Object.values(w.puppets)) {
        if (Math.hypot(x - p.hand.x, y - p.hand.y) <= 27) return { kind: 'arm', pid: p.id };
        const sx = p.x, sy = STAGE.shoulderY;
        if (distToSegment(x, y, sx, sy, p.hand.x, p.hand.y) <= 17) return { kind: 'arm', pid: p.id };
      }
      // 铃片胶囊
      for (const c of Object.values(w.chimes)) {
        const g = CORE.chimeGeometry(c);
        const q = this._closestAxis(g, x, y);
        if (Math.hypot(x - q.x, y - q.y) <= g.radius + 12) return { kind: 'plate', id: c.id };
      }
      // 偶身
      for (const p of Object.values(w.puppets)) {
        if (Math.abs(x - p.x) <= 32 && y >= 300 && y <= STAGE.groundY + 6) return { kind: 'body', pid: p.id };
      }
      return null;
    }

    _closestAxis(g, px, py) {
      const rx = px - g.pivot.x, ry = py - g.pivot.y;
      let s = rx * g.d.x + ry * g.d.y;
      s = Math.max(g.Lc - g.half, Math.min(g.Lc + g.half, s));
      return { x: g.pivot.x + g.d.x * s, y: g.pivot.y + g.d.y * s, s };
    }

    _angleTo(pivotX, pivotY, x, y) {
      // 与内核角约定一致：d=(sin a, cos a)，故 a=atan2(dx,dy)
      return Math.atan2(x - pivotX, y - pivotY);
    }

    _pointerDown(e) {
      if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
      this.audio && this.audio.unlock && this.audio.unlock();
      const { x, y } = this._toLogical(e);
      const hit = this._hit(x, y);
      if (!hit) return;
      e.preventDefault();
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      const now = performance.now();
      this.drag = Object.assign({}, hit, {
        startX: x, startY: y, lastX: x, lastY: y,
        moved: false, downAt: now, lastAngle: null,
      });
      this.canvas.classList.add('dragging');

      if (this.editMode && !this.playing) {
        this._editDrag(x, y, true);
      } else if (this.mode === 'manual') {
        this._manualDrag(x, y, true);
      }
    }

    _pointerMove(e) {
      const { x, y } = this._toLogical(e);
      if (!this.drag) {
        const hit = this._hit(x, y);
        this.canvas.style.cursor = hit ? (hit.kind === 'body' ? 'move' : 'grab') : 'default';
        return;
      }
      const d = this.drag;
      if (Math.hypot(x - d.startX, y - d.startY) > 7) d.moved = true;
      d.lastX = x; d.lastY = y;
      if (this.editMode && !this.playing) this._editDrag(x, y, false);
      else if (this.mode === 'manual') this._manualDrag(x, y, false);
    }

    _pointerUp(e) {
      if (!this.drag) return;
      const d = this.drag;
      const { x, y } = this._toLogical(e);
      this.canvas.classList.remove('dragging');
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (_) {}

      if (this.mode === 'manual') {
        const c = d.id ? this.world.chimes[d.id] : null;
        if (d.kind === 'plate' && c) {
          c.dragTarget = null; // 交还自由摆动力学
          const quickTap = !d.moved && performance.now() - d.downAt < 380;
          if (quickTap) this._directFlick(c, x >= c.x ? 1 : -1, 0.78);
          else if (Math.abs(c.angVel) > 1.1 && this.world.t >= c.cooldownUntil) {
            this._directFlick(c, c.angVel >= 0 ? 1 : -1, Math.max(0.3, Math.min(1, Math.abs(c.angVel) / 4.5)));
          }
        }
      } else if (this.editMode && !this.playing) {
        this._editDrag(x, y, false, true);
      }
      this.drag = null;
      this._emitTick();
    }

    _directFlick(c, dir, strength) {
      CORE.pushChime(this.world, c.id, strength, dir);
      if (this.world.t >= c.cooldownUntil) {
        CORE.emitStrike(this.world, c, strength, 'pointer', null, { node: null, speed: Math.round(strength * 620) });
      }
    }

    // 试玩页：驱动弹簧跟随目标 / 拖拽目标
    _manualDrag(x, y, isDown) {
      const d = this.drag;
      const w = this.world;
      if (d.kind === 'body') {
        const p = w.puppets[d.pid];
        p.xTarget = CORE.clamp(x, 18, STAGE.W - 18);
      } else if (d.kind === 'arm') {
        const p = w.puppets[d.pid];
        p.armTarget = this._angleTo(p.x, STAGE.shoulderY, x, y);
      } else if (d.kind === 'plate') {
        const c = w.chimes[d.id];
        c.dragTarget = this._angleTo(c.x, STAGE.pivotY, x, y);
      } else if (d.kind === 'clip') {
        const c = w.chimes[d.id];
        c.x = CORE.clamp(x, STAGE.railX0 + 24, STAGE.railX1 - 24);
      }
    }

    // 编辑器：暂停拖拽直接写姿态并 upsert 关键帧
    _editDrag(x, y, isDown, isUp) {
      const d = this.drag;
      const w = this.world;
      const t = Math.round(w.t * 1000) / 1000;
      if (d.kind === 'body') {
        const p = w.puppets[d.pid];
        p.x = CORE.clamp(x, 18, STAGE.W - 18);
        p.xTarget = p.x;
        if (this.onEditKey) this.onEditKey(d.pid + '.x', t, Math.round(p.x * 10) / 10);
      } else if (d.kind === 'arm') {
        const p = w.puppets[d.pid];
        const a = this._angleTo(p.x, STAGE.shoulderY, x, y);
        p.armAngle = a; p.armTarget = a;
        if (this.onEditKey) this.onEditKey(d.pid + '.arm', t, Math.round(a * 1000) / 1000);
      } else if (d.kind === 'plate') {
        const c = w.chimes[d.id];
        const a = this._angleTo(c.x, STAGE.pivotY, x, y);
        c.angle = a; c.angVel = 0;
        if (this.onEditKey) this.onEditKey('chime.' + d.id + '.a', t, Math.round(a * 1000) / 1000);
      }
      if (isUp && this.onEditKey) this.onEditKey(null, null, null); // 通知刷新时间轴
    }

    // ---------- 渲染 ----------
    _render() {
      const ctx = this.ctx;
      if (!this.canvas.width) return;
      ctx.setTransform(this.canvas.width / STAGE.W, 0, 0, this.canvas.height / STAGE.H, 0, 0);
      ctx.clearRect(0, 0, STAGE.W, STAGE.H);
      this._drawBackdrop(ctx);
      this._drawStageMarks(ctx);
      this._drawRail(ctx);
      Object.values(this.world.chimes).forEach((c) => this._drawChime(ctx, c));
      Object.values(this.world.puppets).forEach((p) => this._drawPuppet(ctx, p));
      this._drawFloaters(ctx);
      this._drawCurtain(ctx);
    }

    _drawBackdrop(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, STAGE.groundY);
      g.addColorStop(0, '#47231b');
      g.addColorStop(0.55, '#331712');
      g.addColorStop(1, '#24100c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, STAGE.W, STAGE.groundY);
      // 背景柔光圆窗
      const rg = ctx.createRadialGradient(500, 250, 30, 500, 250, 330);
      rg.addColorStop(0, 'rgba(227,195,119,0.16)');
      rg.addColorStop(1, 'rgba(227,195,119,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, STAGE.W, STAGE.groundY);
      // 地板
      const fg = ctx.createLinearGradient(0, STAGE.groundY, 0, STAGE.H);
      fg.addColorStop(0, '#7a5230');
      fg.addColorStop(1, '#432b17');
      ctx.fillStyle = fg;
      ctx.fillRect(0, STAGE.groundY, STAGE.W, STAGE.H - STAGE.groundY);
      ctx.strokeStyle = 'rgba(30,18,8,.5)';
      ctx.lineWidth = 2;
      for (let y = STAGE.groundY + 14; y < STAGE.H; y += 16) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(STAGE.W, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(227,195,119,.35)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, STAGE.groundY); ctx.lineTo(STAGE.W, STAGE.groundY); ctx.stroke();
    }

    _pill(ctx, x, y, text, bg, fg, font) {
      ctx.font = font || '700 13px "Songti SC", serif';
      const w = ctx.measureText(text).width + 16;
      ctx.fillStyle = bg;
      const r = 8;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - 12, w, 22, r);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 1);
      return w;
    }

    _drawStageMarks(ctx) {
      // 入场阈值线
      const marks = [
        { x: STAGE.enterLeftX, text: '左场入场线', color: 'rgba(227,195,119,.8)' },
        { x: STAGE.enterRightX, text: '右场入场线', color: 'rgba(227,195,119,.8)' },
      ];
      ctx.save();
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 2;
      marks.forEach((m) => {
        ctx.strokeStyle = m.color;
        ctx.beginPath(); ctx.moveTo(m.x, 470); ctx.lineTo(m.x, STAGE.groundY); ctx.stroke();
        this._pill(ctx, m.x, 462, m.text, 'rgba(28,12,9,.78)', '#e3c377');
      });
      ctx.restore();
      // 演员标记位
      const pdefs = this.pkg.layout.puppets || [];
      pdefs.forEach((p) => {
        ctx.save();
        ctx.strokeStyle = p.side === 'left' ? 'rgba(200,68,60,.55)' : 'rgba(63,111,181,.55)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(p.markX, STAGE.groundY + 8, 26, 7, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(246,236,216,.75)';
        ctx.font = '12px "Songti SC", serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.name + '位', p.markX, STAGE.groundY + 26);
        ctx.restore();
      });
    }

    _drawRail(ctx) {
      const x0 = STAGE.railX0 - 20, x1 = STAGE.railX1 + 20, y = STAGE.railY - 17, h = 34;
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#a9794a'); g.addColorStop(0.5, '#7a5230'); g.addColorStop(1, '#4e3420');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, h, 8); ctx.fill();
      ctx.strokeStyle = '#2e1d0e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,225,170,.25)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const gy = y + 7 + i * 6;
        ctx.beginPath(); ctx.moveTo(x0 + 14, gy);
        ctx.bezierCurveTo(x0 + 200, gy - 3, x1 - 220, gy + 3, x1 - 14, gy);
        ctx.stroke();
      }
      // 梁端金帽
      [x0 + 6, x1 - 6].forEach((x) => {
        ctx.fillStyle = '#c9a24b';
        ctx.beginPath(); ctx.arc(x, STAGE.railY, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6e521f'; ctx.lineWidth = 1.5; ctx.stroke();
      });
      ctx.fillStyle = 'rgba(246,236,216,.85)';
      ctx.font = '700 13px "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('烘干松木横梁 · 挂点夹可沿梁移动', 500, y - 8);
    }

    _drawChime(ctx, c) {
      const g = CORE.chimeGeometry(c);
      const slot = c.slot;
      const col = MAT_COLORS[slot.materialId] || { base: '#c9a24b', light: '#f4df9e', dark: '#8a6428', text: '#4a3410' };

      // 挂点夹 + 吊线
      ctx.strokeStyle = '#d8c9a8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(c.x, STAGE.railY + 14); ctx.lineTo(c.x, STAGE.pivotY); ctx.stroke();
      ctx.fillStyle = '#9aa2ab';
      ctx.beginPath(); ctx.roundRect(c.x - 9, STAGE.railY - 9, 18, 14, 3); ctx.fill();
      ctx.strokeStyle = '#4d555d'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#c9ced4';
      ctx.beginPath(); ctx.arc(c.x, STAGE.railY - 2, 3, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(g.pivot.x, g.pivot.y);
      ctx.rotate(-c.angle);

      // 涟漪
      c.ripples.forEach((r) => {
        const age = this.world.t - r.t;
        const k = age / 1.1;
        if (k < 0 || k > 1) return;
        ctx.strokeStyle = `rgba(227,195,119,${(1 - k) * 0.55 * r.strength})`;
        ctx.lineWidth = 2.5 * (1 - k) + 0.5;
        ctx.beginPath(); ctx.arc(0, g.Lc, 16 + k * 78, 0, Math.PI * 2); ctx.stroke();
      });

      // 软垫（包覆板身上段的羊毛毡套）
      if (c.padded) {
        const pg = ctx.createLinearGradient(-26, 0, 26, 0);
        pg.addColorStop(0, '#767b64'); pg.addColorStop(0.5, '#a7ab90'); pg.addColorStop(1, '#6f745e');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.roundRect(-25, g.Lc - g.half - 6, 50, 66, 22); ctx.fill();
        ctx.strokeStyle = '#565a45'; ctx.lineWidth = 2; ctx.stroke();
        ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(240,240,220,.7)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-20, g.Lc - g.half, 40, 54, 18); ctx.stroke();
        ctx.setLineDash([]);
      }

      // 铃片本体（胶囊）
      const plateG = ctx.createLinearGradient(-g.radius, 0, g.radius, 0);
      plateG.addColorStop(0, col.dark);
      plateG.addColorStop(0.28, col.base);
      plateG.addColorStop(0.55, col.light);
      plateG.addColorStop(0.8, col.base);
      plateG.addColorStop(1, col.dark);
      ctx.fillStyle = plateG;
      ctx.beginPath();
      ctx.roundRect(-g.radius, g.Lc - g.half, g.radius * 2, g.half * 2, g.radius);
      ctx.fill();
      ctx.strokeStyle = col.dark; ctx.lineWidth = 2.5; ctx.stroke();
      // 高光
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-g.radius * 0.45, g.Lc - g.half + 14);
      ctx.lineTo(-g.radius * 0.45, g.Lc + g.half - 18); ctx.stroke();
      // 音名
      ctx.fillStyle = col.text;
      ctx.font = '800 27px "Songti SC", "SimSun", serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(slot.note, 0, g.Lc + (c.padded ? 22 : -4));
      ctx.font = '700 11px ui-monospace, Menlo, monospace';
      ctx.fillText(slot.freq + 'Hz', 0, g.Lc + 30);

      // 击响闪光
      if (c.lastStrike && this.world.t - c.lastStrike.t < 0.22) {
        const a = 1 - (this.world.t - c.lastStrike.t) / 0.22;
        ctx.fillStyle = `rgba(255,246,214,${0.35 * a})`;
        ctx.beginPath(); ctx.roundRect(-g.radius, g.Lc - g.half, g.radius * 2, g.half * 2, g.radius); ctx.fill();
      }
      ctx.restore();

      // 挂点编号标签（不随摆转）
      this._pill(ctx, c.x, STAGE.pivotY + 8, slot.id.toUpperCase(), 'rgba(28,12,9,.7)', '#e3c377', '700 11px ui-monospace, monospace');
    }

    _drawPuppet(ctx, p) {
      const x = p.x;
      const facing = p.facing || 1;
      const walk = Math.sin(p.walkPhase * 7) * Math.min(1, Math.abs(p.vx) / 130) * 7;

      // 地面影
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      ctx.beginPath(); ctx.ellipse(x, STAGE.groundY + 6, 36, 8, 0, 0, Math.PI * 2); ctx.fill();

      // 腿
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 9, 508); ctx.lineTo(x - 12 + walk, 556); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 9, 508); ctx.lineTo(x + 12 - walk, 556); ctx.stroke();
      ctx.strokeStyle = '#2e1d0e'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(x - 12 + walk, 556); ctx.lineTo(x - 4 + walk, 558); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 12 - walk, 556); ctx.lineTo(x + 4 - walk, 558); ctx.stroke();

      // 纸偶袍身
      const robe = ctx.createLinearGradient(x - 30, 400, x + 30, 512);
      robe.addColorStop(0, p.color);
      robe.addColorStop(1, this._shade(p.color, -28));
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(x - 20, 398);
      ctx.quadraticCurveTo(x - 30, 452, x - 31, 510);
      ctx.lineTo(x + 31, 510);
      ctx.quadraticCurveTo(x + 30, 452, x + 20, 398);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,18,10,.55)'; ctx.lineWidth = 2; ctx.stroke();
      // 交领
      ctx.strokeStyle = '#f6ecd8'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 12, 402); ctx.lineTo(x + 2, 432); ctx.lineTo(x + 14, 402); ctx.stroke();
      // 腰带
      ctx.fillStyle = '#c9a24b';
      ctx.fillRect(x - 29, 468, 58, 9);
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(x - 6, 467, 12, 11);

      // 后手（静态）
      ctx.strokeStyle = this._shade(p.color, -12); ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - facing * 16, STAGE.shoulderY);
      ctx.lineTo(x - facing * 40, STAGE.shoulderY + 52);
      ctx.stroke();
      ctx.fillStyle = '#f2d6b4';
      ctx.beginPath(); ctx.arc(x - facing * 40, STAGE.shoulderY + 52, 6, 0, Math.PI * 2); ctx.fill();

      // 主臂（FK 到 p.hand）
      ctx.strokeStyle = p.color; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(x, STAGE.shoulderY); ctx.lineTo(p.hand.x, p.hand.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, STAGE.shoulderY - 2); ctx.lineTo(p.hand.x, p.hand.y - 2); ctx.stroke();
      // 手（竹圈）
      ctx.fillStyle = '#f2d6b4';
      ctx.beginPath(); ctx.arc(p.hand.x, p.hand.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(138,106,72,.8)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p.hand.x, p.hand.y, 10.5, 0.4, Math.PI * 1.7); ctx.stroke();

      // 丝带（Verlet 链平滑描边）
      this._drawRibbon(ctx, p);

      // 头
      const hy = 352;
      ctx.fillStyle = '#f2d6b4';
      ctx.beginPath(); ctx.arc(x, hy, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 2; ctx.stroke();
      // 发
      ctx.fillStyle = p.id === 'A' ? '#241612' : '#2c2118';
      ctx.beginPath(); ctx.arc(x, hy - 5, 21, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
      ctx.beginPath(); ctx.arc(x - facing * 15, hy - 12, 7, 0, Math.PI * 2); ctx.fill(); // 发髻
      ctx.fillStyle = p.ribbonColor;
      ctx.beginPath(); ctx.arc(x - facing * 15, hy - 12, 3.4, 0, Math.PI * 2); ctx.fill();
      // 五官
      ctx.fillStyle = '#2c1d16';
      ctx.beginPath(); ctx.arc(x - 7 + facing * 2, hy + 2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 7 + facing * 2, hy + 2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8e4a3c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x + facing * 2, hy + 8, 4, 0.15, Math.PI - 0.15); ctx.stroke();

      // 名牌
      this._pill(ctx, x, 296, p.name, p.id === 'A' ? 'rgba(142,47,43,.92)' : 'rgba(47,77,134,.92)', '#fff1d8', '800 14px "Songti SC", serif');

      // 拖拽高亮
      if (this.drag && this.drag.pid === p.id) {
        ctx.strokeStyle = 'rgba(227,195,119,.9)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(p.hand.x, p.hand.y, 16 + Math.sin(performance.now() / 120) * 2, 0, Math.PI * 2); ctx.stroke();
      }
    }

    _drawRibbon(ctx, p) {
      const n = p.ribbon;
      if (!n || n.length < 2) return;
      const path = new Path2D();
      path.moveTo(n[0].x, n[0].y);
      for (let i = 1; i < n.length - 1; i++) {
        const mx = (n[i].x + n[i + 1].x) / 2;
        const my = (n[i].y + n[i + 1].y) / 2;
        path.quadraticCurveTo(n[i].x, n[i].y, mx, my);
      }
      path.lineTo(n[n.length - 1].x, n[n.length - 1].y);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = p.ribbonColor;
      ctx.lineWidth = 7;
      ctx.globalAlpha = 0.92;
      ctx.stroke(path);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 2.2;
      ctx.stroke(path);
    }

    _drawFloaters(ctx) {
      const t = this.world.t;
      this.floaters = this.floaters.filter((f) => t - f.t < 1.1);
      this.floaters.forEach((f) => {
        const age = t - f.t;
        const k = age / 1.1;
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.font = '900 26px "Songti SC", serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(28,12,9,.8)';
        ctx.strokeText(f.text, f.x, f.y - k * 34);
        ctx.fillStyle = '#ffe9b0';
        ctx.fillText(f.text, f.x, f.y - k * 34);
        ctx.globalAlpha = 1;
      });
    }

    _drawCurtain(ctx) {
      const open = this.curtain;
      // 顶幔
      const vg = ctx.createLinearGradient(0, 0, 0, 64);
      vg.addColorStop(0, '#7c1f1a'); vg.addColorStop(1, '#5e1c19');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, STAGE.W, 40);
      ctx.fillStyle = '#8e2f2b';
      for (let x = 0; x < STAGE.W; x += 56) {
        ctx.beginPath(); ctx.arc(x + 28, 40, 28, 0, Math.PI); ctx.fill();
      }
      ctx.fillStyle = '#c9a24b';
      ctx.fillRect(0, 38, STAGE.W, 5);
      // 两侧幕腿（开场时向两侧收起）
      const w = 104 - open * 42;
      this._sideCurtain(ctx, 0, w, 1);
      this._sideCurtain(ctx, STAGE.W, w, -1);
    }

    _sideCurtain(ctx, edgeX, w, dir) {
      const x0 = dir === 1 ? edgeX : edgeX - w;
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0);
      g.addColorStop(0, '#4a1410'); g.addColorStop(0.5, '#8e2f2b'); g.addColorStop(1, '#5e1c19');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, 40);
      ctx.lineTo(x0 + w, 40);
      ctx.quadraticCurveTo(x0 + w - 10 * dir, 300, x0 + w * 0.82, STAGE.groundY);
      ctx.lineTo(x0, STAGE.groundY);
      ctx.closePath(); ctx.fill();
      // 褶
      ctx.strokeStyle = 'rgba(30,8,6,.4)'; ctx.lineWidth = 3;
      for (let i = 1; i < 4; i++) {
        const fx = x0 + (w * i) / 4;
        ctx.beginPath(); ctx.moveTo(fx, 46);
        ctx.quadraticCurveTo(fx + 6 * dir, 300, fx - 4 * dir, STAGE.groundY);
        ctx.stroke();
      }
      // 金色绑带
      ctx.fillStyle = '#c9a24b';
      const tieX = dir === 1 ? x0 + w * 0.78 : x0 + w * 0.22;
      ctx.fillRect(tieX - 6, 300, 12, 16);
    }

    _shade(hex, amt) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
      r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
      return `rgb(${r},${g},${b})`;
    }
  }

  root.WCPStage = { StageView };
})(typeof globalThis !== 'undefined' ? globalThis : this);
