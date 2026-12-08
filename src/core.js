/*
 * 纸偶伴奏的风铃布景 —— 纯逻辑内核（无 DOM 依赖）
 * 浏览器挂到 window.WCP_CORE；Node 下 module.exports。
 * 包含：舞台几何、风铃摆动力学、纸偶丝带 Verlet 碰撞、
 *       封谱调度、观众可听清节拍判定、入场信号/误判结算、关键帧驱动。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.WCP_CORE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, k) => a + (b - a) * k;
  const wrapAngle = (a) => {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  };
  const dist2 = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // ---- 舞台逻辑坐标系（Canvas 按比例缩放）----
  const STAGE = {
    W: 1000,
    H: 640,
    groundY: 560,
    railY: 112,        // 横梁中心 y
    pivotY: 120,       // 风铃挂点（横梁下沿）
    railX0: 96,
    railX1: 904,
    enterLeftX: 118,   // 左演员入场阈值
    enterRightX: 882,  // 右演员入场阈值
    shoulderY: 402,    // 纸偶肩高
    armLen: 106,       // 手臂长度
    ribbonNodes: 9,
    ribbonSeg: 17,     // 丝带段长（总长 136）
    gravity: 1500,
    fixedDt: 1 / 120,
  };

  // ---- 结算常量（与 UI 文案一致的判定口径）----
  const RULES = {
    beatWindowMelody: 0.36,
    beatWindowAction: 0.27,
    clearClarity: 0.40,     // 观众能听清的最低清晰度
    cueClarity: 0.55,       // 入场信号被 cue-ear 采信的最低清晰度
    padGain: 0.50,          // 单挂点软垫：音量/清晰度折减
    padDamping: 2.4,        // 软垫附加摆阻尼
    echoDelay: 0.27,        // 回音延迟（秒）
    echoGain: 0.45,         // 回音相对强度
    echoMinClarity: 0.16,
    contactSpeed: 70,       // 产生碰响的最小接近速度 px/s
    strikeCooldown: 0.22,
    ontimeTol: 0.75,        // （保留）过场相对预期的容差
    enterEarly: 0.95,        // 实际过场早于 cue 时刻的可容差
    enterLate: 1.5,          // 实际过场晚于 cue 时刻的可容差（反应+步行）
    earlyTol: 0.9,          // 信号早于谱面 cue 超过此值 => 误 cue
    falseCueHorizon: 7.0,   // cue 之前多久内的游离同音碰响可被误读为入场信号
    lateTol: 1.5,           // cue 信号晚于谱面 cue 的宽限
    walkSec: 0.95,          // 听到信号后走过入场阈值的预计时间
    reaction: 0.35,
    noiseAudible: 0.30,     // 观众能察觉的噪声误触阈值
    contactSeparate: 26,    // 同一偶-片组合再次触发所需的分离距离
  };

  // 挂点布局（与 attachments/.../stage.json 同源；此处为缺省值）
  const DEFAULT_LAYOUT = {
    slots: [
      { id: 'p1', x: 170, note: '宫', solfege: 'do', freq: 523.25, materialId: 'mat-brass' },
      { id: 'p2', x: 330, note: '商', solfege: 're', freq: 587.33, materialId: 'mat-bronze' },
      { id: 'p3', x: 490, note: '角', solfege: 'mi', freq: 659.25, materialId: 'mat-bamboo' },
      { id: 'p4', x: 650, note: '徵', solfege: 'sol', freq: 783.99, materialId: 'mat-cupronickel' },
      { id: 'p5', x: 810, note: '羽', solfege: 'la', freq: 880.0, materialId: 'mat-steel' },
    ],
    puppets: [
      { id: 'A', name: '阿绫', side: 'left', color: '#c8443c', ribbonColor: '#e85d75', wingX: 34, markX: 262 },
      { id: 'B', name: '小钟', side: 'right', color: '#3f6fb5', ribbonColor: '#8f7be0', wingX: 966, markX: 738 },
    ],
  };

  const DEFAULT_MATERIALS = [
    { id: 'mat-brass', name: '黄铜铃片', category: '铃片', source: '苏州铜器坊 · 2026-11 锻打批次', batch: 'BR-1107', gain: 1.0, decay: 2.6, bright: 0.9, clarity: 1.0, partials: [1, 2.01, 2.72, 4.16] },
    { id: 'mat-bronze', name: '青铜铃片', category: '铃片', source: '临安铸铜作坊 · 旧藏料', batch: 'BZ-0930', gain: 0.95, decay: 3.1, bright: 0.7, clarity: 0.98, partials: [1, 1.98, 2.61, 3.92] },
    { id: 'mat-bamboo', name: '竹片铃', category: '铃片', source: '安吉毛竹 · 三年生竹龄', batch: 'ZB-0812', gain: 0.8, decay: 0.9, bright: 0.35, clarity: 0.9, partials: [1, 2.4, 3.6] },
    { id: 'mat-cupronickel', name: '白铜铃片（徵位）', category: '铃片', source: '云南白铜 · 手工削片', batch: 'CN-1021', gain: 1.0, decay: 2.2, bright: 0.85, clarity: 1.02, partials: [1, 2.02, 2.78, 5.1] },
    { id: 'mat-steel', name: '弹簧钢片', category: '铃片', source: '旧钟表发条钢 · 回收再锻', batch: 'ST-0715', gain: 1.05, decay: 1.8, bright: 1.0, clarity: 1.05, partials: [1, 2.76, 5.4, 8.9] },
    { id: 'mat-felt', name: '羊毛毡软垫', category: '软垫（唯一挂点）', source: '内蒙羊毛毡 · 3mm', batch: 'FT-0602', gain: 0.5, decay: 0.45, bright: 0.15, clarity: 1.0 },
    { id: 'mat-silk', name: '真丝缎带', category: '偶手丝带', source: '杭州丝绸 · 茜红/藕紫两色', batch: 'SL-1003' },
    { id: 'mat-paper', name: '宣纸纸偶身', category: '纸偶', source: '泾县宣纸 · 双层裱糊', batch: 'PP-0918' },
    { id: 'mat-bamboo-frame', name: '竹篾偶骨架', category: '纸偶', source: '安吉竹篾 · 0.8mm', batch: 'BF-0822' },
    { id: 'mat-hemp', name: '麻布幕布', category: '布景', source: '余杭麻布 · 植物染', batch: 'HP-0511' },
    { id: 'mat-pine', name: '松木横梁', category: '布景', source: '东北松 · 烘干料', batch: 'PN-0408' },
  ];

  function materialMap(materials) {
    const list = materials && materials.length ? materials : DEFAULT_MATERIALS;
    const m = {};
    list.forEach((x) => { m[x.id] = x; });
    return m;
  }

  function layoutMap(layout) {
    const L = layout || DEFAULT_LAYOUT;
    const slots = {};
    L.slots.forEach((s) => { slots[s.id] = s; });
    const puppets = {};
    (L.puppets || DEFAULT_LAYOUT.puppets).forEach((p) => { puppets[p.id] = p; });
    return { slots, puppets, raw: L };
  }

  // 风铃板胶囊几何（摆角 a：0 为竖直向下，正向摆向 +x）
  function chimeGeometry(chime) {
    const a = chime.angle || 0;
    const px = chime.x;
    const py = STAGE.pivotY;
    const d = { x: Math.sin(a), y: Math.cos(a) }; // 沿板向下方向
    const Lc = 250; // 挂点到板中心
    const half = 60; // 板半长
    const radius = 19; // 碰撞半径（板半宽+余量）
    const center = { x: px + d.x * Lc, y: py + d.y * Lc };
    const top = { x: px + d.x * (Lc - half), y: py + d.y * (Lc - half) };
    const bottom = { x: px + d.x * (Lc + half), y: py + d.y * (Lc + half) };
    return { a, pivot: { x: px, y: py }, d, center, top, bottom, radius, Lc, half };
  }

  // 手臂 FK：肩 -> 手
  function handPosition(puppet) {
    const a = puppet.armAngle || 0;
    return {
      x: puppet.x + Math.sin(a) * STAGE.armLen,
      y: STAGE.shoulderY + Math.cos(a) * STAGE.armLen,
    };
  }

  function createPuppet(def) {
    return {
      id: def.id,
      name: def.name,
      side: def.side,
      color: def.color,
      ribbonColor: def.ribbonColor,
      wingX: def.wingX,
      markX: def.markX,
      x: def.wingX,
      xTarget: def.wingX,
      driveX: null,
      vx: 0,
      facing: def.side === 'left' ? 1 : -1,
      armAngle: def.side === 'left' ? -0.18 : 0.18,
      armTarget: def.side === 'left' ? -0.18 : 0.18,
      armVel: 0,
      hand: null,
      prevHand: null,
      handVx: 0,
      handVy: 0,
      ribbon: [],
      crossed: false,
      crossT: null,
      walkPhase: 0,
    };
  }

  function createRibbon(hand) {
    const nodes = [];
    for (let i = 0; i < STAGE.ribbonNodes; i++) {
      nodes.push({ x: hand.x, y: hand.y + i * STAGE.ribbonSeg, vx: 0, vy: 0 });
    }
    return nodes;
  }

  function createWorld(opts) {
    opts = opts || {};
    const lm = layoutMap(opts.layout);
    const mats = materialMap(opts.materials);
    const padPoint = opts.padPoint || null;

    const chimes = {};
    lm.raw.slots.forEach((s) => {
      chimes[s.id] = {
        id: s.id,
        slot: s,
        x: s.x,
        angle: 0,
        angVel: 0,
        dragTarget: null, // 指针拖板时的目标角
        driveAngle: null, // 关键帧驱动的直接角度
        cooldownUntil: -1,
        ripples: [],
        padded: s.id === padPoint,
        lastStrike: null,
      };
    });

    const puppets = {};
    (lm.raw.puppets || DEFAULT_LAYOUT.puppets).forEach((def) => {
      const p = createPuppet(def);
      p.hand = handPosition(p);
      p.prevHand = { ...p.hand };
      p.ribbon = createRibbon(p.hand);
      puppets[p.id] = p;
    });

    return {
      t: 0,
      stepCount: 0,
      padPoint,
      chimes,
      puppets,
      events: [],
      crossings: [],
      mats,
      layout: lm.raw,
      hooks: opts.hooks || {},
      strikeCount: 0,
      latch: {}, // `${puppetId}:${chimeId}` -> true：一次接触未分离前不重复触发
    };
  }

  // 开场重置：回到两侧候场，清空记录；保留软垫选择
  function resetWorldForSession(world, padPoint) {
    world.t = 0;
    world.stepCount = 0;
    world.events = [];
    world.crossings = [];
    world.strikeCount = 0;
    world.latch = {};
    world.padPoint = padPoint || null;
    Object.values(world.chimes).forEach((c) => {
      c.angle = 0; c.angVel = 0; c.dragTarget = null; c.driveAngle = null;
      c.cooldownUntil = -1; c.ripples = []; c.lastStrike = null;
      c.padded = c.id === world.padPoint;
      c.x = c.slot.x;
    });
    Object.values(world.puppets).forEach((p) => {
      p.x = p.wingX; p.xTarget = p.wingX; p.vx = 0; p.driveX = null;
      p.armAngle = p.side === 'left' ? -0.18 : 0.18;
      p.armTarget = p.armAngle; p.armVel = 0; p.driveArm = null;
      p.hand = handPosition(p); p.prevHand = { ...p.hand };
      p.handVx = 0; p.handVy = 0;
      p.ribbon = createRibbon(p.hand);
      p.crossed = false; p.crossT = null; p.walkPhase = 0;
    });
  }

  function emitStrike(world, chime, strength, via, puppetId, contact) {
    const ev = {
      id: 'e' + (world.strikeCount + 1) + '-' + Math.round(world.t * 1000),
      t: Math.round(world.t * 1000) / 1000,
      chime: chime.id,
      strength: clamp(strength, 0.12, 1),
      via: via || 'ribbon',
      puppet: puppetId || null,
      contact: contact || null,
    };
    world.strikeCount += 1;
    world.events.push(ev);
    chime.lastStrike = ev;
    chime.cooldownUntil = world.t + RULES.strikeCooldown;
    chime.ripples.push({ t: world.t, strength: ev.strength });
    if (chime.ripples.length > 6) chime.ripples.shift();
    if (world.hooks && typeof world.hooks.onStrike === 'function') world.hooks.onStrike(ev, world);
    return ev;
  }

  // 对板胶囊求最近点（返回参数 s：沿 d 距挂点的距离）
  function closestOnCapsule(geom, px, py) {
    const rx = px - geom.pivot.x;
    const ry = py - geom.pivot.y;
    let s = rx * geom.d.x + ry * geom.d.y;
    s = clamp(s, geom.Lc - geom.half, geom.Lc + geom.half);
    const qx = geom.pivot.x + geom.d.x * s;
    const qy = geom.pivot.y + geom.d.y * s;
    return { s, x: qx, y: qy };
  }

  // 推铃片（按钮/外部输入等价于一次拨片冲量）
  function pushChime(world, chimeId, strength, dir) {
    const c = world.chimes[chimeId];
    if (!c) return null;
    const s = clamp(strength == null ? 0.7 : strength, 0.1, 1);
    c.angVel += (dir == null ? 1 : dir) * s * 5.2;
    return c;
  }

  function stepWorld(world, dt) {
    dt = dt || STAGE.fixedDt;
    world.t += dt;
    world.stepCount = (world.stepCount || 0) + 1;

    // ---- 纸偶位移（关键帧直接驱动；手动输入走弹簧跟随）----
    Object.values(world.puppets).forEach((p) => {
      if (p.driveX != null) {
        const prevX = p.x;
        p.x = clamp(p.driveX, 18, 982);
        p.vx = (p.x - prevX) / dt;
        p.xTarget = p.x;
        p.driveX = null;
      } else {
        const ax = (p.xTarget - p.x) * 60 - p.vx * 12;
        p.vx += ax * dt;
        p.x += p.vx * dt;
        p.x = clamp(p.x, 18, 982);
      }
      if (Math.abs(p.vx) > 8) p.facing = p.vx > 0 ? 1 : -1;
      p.walkPhase += Math.abs(p.vx) * dt * 0.05;

      // 入场过阈值记录（实际操作结算依据）
      if (p.side === 'left' && !p.crossed && p.x >= STAGE.enterLeftX) {
        p.crossed = true; p.crossT = world.t;
        world.crossings.push({ actor: p.id, t: Math.round(world.t * 1000) / 1000 });
      }
      if (p.side === 'right' && !p.crossed && p.x <= STAGE.enterRightX) {
        p.crossed = true; p.crossT = world.t;
        world.crossings.push({ actor: p.id, t: Math.round(world.t * 1000) / 1000 });
      }

      // ---- 手臂角度（弹簧跟随目标；关键帧可直接驱动 driveArm）----
      if (p.driveArm != null) {
        const prev = p.armAngle;
        p.armAngle = p.driveArm;
        p.armVel = (p.armAngle - prev) / dt;
        p.driveArm = null;
      } else {
        const aa = (p.armTarget - p.armAngle) * 120 - p.armVel * 20;
        p.armVel += aa * dt;
        p.armAngle += p.armVel * dt;
      }

      const h = handPosition(p);
      p.handVx = (h.x - p.prevHand.x) / dt;
      p.handVy = (h.y - p.prevHand.y) / dt;
      p.hand = h;
      p.prevHand = { x: h.x, y: h.y };

      // ---- 丝带 Verlet（速度积分 + 距离约束 + 固定于手）----
      const rib = p.ribbon;
      rib[0].x = h.x; rib[0].y = h.y;
      rib[0].vx = clamp(p.handVx, -2600, 2600);
      rib[0].vy = clamp(p.handVy, -2600, 2600);
      for (let i = 1; i < rib.length; i++) {
        const n = rib[i];
        n.vy += STAGE.gravity * dt;
        n.vx *= 0.992;
        n.vy *= 0.998;
        n.vx = clamp(n.vx, -2200, 2200);
        n.vy = clamp(n.vy, -2200, 2200);
        n.x += n.vx * dt;
        n.y += n.vy * dt;
      }
      for (let iter = 0; iter < 8; iter++) {
        for (let i = 1; i < rib.length; i++) {
          const a = rib[i - 1];
          const b = rib[i];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1e-6;
          const diff = (d - STAGE.ribbonSeg) / d;
          if (i === 1) {
            b.x -= dx * diff; b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5; a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5;
          }
        }
        for (let i = 1; i < rib.length; i++) {
          const n = rib[i];
          if (n.y > STAGE.groundY - 8) {
            n.y = STAGE.groundY - 8;
            if (n.vy > 0) n.vy *= -0.18;
            n.vx *= 0.82;
          }
          if (n.x < 8) { n.x = 8; n.vx = Math.abs(n.vx) * 0.3; }
          if (n.x > 992) { n.x = 992; n.vx = -Math.abs(n.vx) * 0.3; }
        }
      }
    });

    // ---- 风铃摆动力学 / 指针拖拽 / 关键帧驱动 ----
    Object.values(world.chimes).forEach((c) => {
      if (c.driveAngle != null) {
        const prev = c.angle;
        c.angle = c.driveAngle;
        c.angVel = clamp((c.angle - prev) / dt, -9, 9);
        c.driveAngle = null;
      } else if (c.dragTarget != null) {
        const target = c.dragTarget;
        const na = c.angle + wrapAngle(target - c.angle) * Math.min(1, dt * 24);
        c.angVel = clamp((na - c.angle) / dt, -9, 9);
        c.angle = na;
      } else {
        const damp = 0.9 + (c.padded ? RULES.padDamping : 0);
        const acc = -9.0 * Math.sin(c.angle) - damp * c.angVel;
        c.angVel += acc * dt;
        c.angle += c.angVel * dt;
        c.angle = wrapAngle(c.angle);
      }
      // 涟漪寿命
      c.ripples = c.ripples.filter((r) => world.t - r.t < 1.1);
    });

    // ---- 丝带 vs 铃片胶囊碰撞（同一偶-片接触加锁，分离后才可再次触发）----
    Object.values(world.puppets).forEach((p) => {
      Object.values(world.chimes).forEach((c) => {
      const latchKey = p.id + ':' + c.id;
      const g0 = chimeGeometry(c);
      if (world.latch[latchKey]) {
        const age = world.t - world.latch[latchKey].t;
        let minGap = Infinity;
        for (let i = 0; i < p.ribbon.length; i++) {
          const n = p.ribbon[i];
          const q = closestOnCapsule(g0, n.x, n.y);
          minGap = Math.min(minGap, Math.hypot(n.x - q.x, n.y - q.y) - g0.radius);
        }
        // 分离即解锁；持续接触超过 0.5s 也允许再次触发（板的余摆/丝带再擦）
        if (minGap > RULES.contactSeparate || age > 0.5) delete world.latch[latchKey];
      }
      if (world.t < c.cooldownUntil || world.latch[latchKey]) return;
      const g = g0;
      for (let i = 0; i < p.ribbon.length; i++) {
        const n = p.ribbon[i];
        const q = closestOnCapsule(g, n.x, n.y);
        let dx = n.x - q.x;
          let dy = n.y - q.y;
          let d = Math.hypot(dx, dy);
          const hitR = g.radius + 6;
          if (d >= hitR) continue;
          let nx, ny;
          if (d < 1e-4) { nx = 1; ny = 0; d = 1e-4; }
          else { nx = dx / d; ny = dy / d; }

          // 板上接触点速度：q = pivot + d*s，dq/da = s*(cos a, -sin a) = s*(d.y, -d.x)
          const pvx = g.d.y * q.s * c.angVel;
          const pvy = -g.d.x * q.s * c.angVel;
          const rvx = n.vx - pvx;
          const rvy = n.vy - pvy;
          const relNormal = rvx * nx + rvy * ny; // 沿“板->丝带”法向的相对速度
          const relSpeed = Math.hypot(rvx, rvy); // 含扫掠滑动：丝带擦过板片同样发声

          // 位置修正，避免穿透（锚点节点固定在手上，不做位移修正）
          const overlap = hitR - d;
          if (i !== 0) {
            n.x += nx * overlap * 0.8;
            n.y += ny * overlap * 0.8;
          }
          const striking = relNormal < -RULES.contactSpeed || relSpeed > RULES.contactSpeed * 1.6;
          if (striking) {
            const speed = Math.max(-relNormal, relSpeed * 0.7);
            const strength = clamp(speed / 620, 0.18, 1);
            // 冲量作用于板：角坐标 a 的切向为 s*(d.y,-d.x)，
            // 丝带对板的冲量方向为 -n，广义冲量 = (-n)·切向
            const torque = q.s * (-nx * g.d.y + ny * g.d.x);
            c.angVel = clamp(c.angVel + torque * strength * 0.006, -6, 6);
            // 丝带节点反弹/减速
            const vn = n.vx * nx + n.vy * ny;
            if (vn < 0) {
              n.vx -= 1.25 * vn * nx;
              n.vy -= 1.25 * vn * ny;
            }
            emitStrike(world, c, strength, 'ribbon', p.id, {
              node: i, speed: Math.round(relSpeed),
            });
            world.latch[latchKey] = { t: world.t };
            break; // 同一铃片本步只记一次
          }
        }
      });
    });
  }

  // ---- 关键帧采样与驱动（试件 / 参照复演共用）----
  function sampleTrack(track, t) {
    let keys = Array.isArray(track) ? track : track && track.keys;
    if (!keys || !keys.length) return null;
    const interp = !Array.isArray(track) && track.interp === 'linear' ? 'linear' : 'smooth';
    if (t <= keys[0].t) return keys[0].v;
    const last = keys[keys.length - 1];
    if (t >= last.t) return last.v;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (t >= a.t && t <= b.t) {
        const k = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
        if (interp === 'linear') return lerp(a.v, b.v, k);
        const ease = k * k * (3 - 2 * k); // smoothstep，动作更自然
        return lerp(a.v, b.v, ease);
      }
    }
    return last.v;
  }

  function applyKeyframes(world, tracks, t) {
    tracks = tracks || {};
    ['A', 'B'].forEach((pid) => {
      const p = world.puppets[pid];
      if (!p) return;
      const xk = tracks[pid + '.x'];
      if (xk) {
        const v = sampleTrack(xk, t);
        if (v != null) p.driveX = v;
      }
      const ak = tracks[pid + '.arm'];
      if (ak) {
        const v = sampleTrack(ak, t);
        if (v != null) p.driveArm = v;
      }
    });
    Object.keys(world.chimes).forEach((cid) => {
      const k = tracks['chime.' + cid + '.a'];
      if (k) {
        const v = sampleTrack(k, t);
        if (v != null) world.chimes[cid].driveAngle = v;
      }
    });
  }

  // 跑一段关键帧编排到结束（Node 采集 / 编辑器预览 / 参照复演）
  function runKeyframes(pkg, tracks, opts) {
    opts = opts || {};
    const world = createWorld({
      layout: pkg.layout,
      materials: pkg.materials,
      padPoint: opts.padPoint != null ? opts.padPoint : (pkg.scene && pkg.scene.padPoint || null),
      hooks: opts.hooks,
    });
    const duration = opts.duration || pkg.scene.duration || 12;
    const dt = STAGE.fixedDt;
    const steps = Math.round(duration / dt);
    for (let i = 0; i < steps; i++) {
      applyKeyframes(world, tracks, world.t);
      stepWorld(world, dt);
    }
    const report = evaluate({
      scene: pkg.scene,
      padPoint: world.padPoint,
      events: world.events,
      crossings: world.crossings,
      materials: pkg.materials,
      layout: pkg.layout,
    });
    return { world, report };
  }

  // ---- 谱面调度 ----
  function buildSchedule(scene) {
    const beatSec = 60 / scene.bpm;
    const offset = scene.startOffset != null ? scene.startOffset : 1.0;
    const beats = (scene.beats || []).map((b, i) => ({
      k: b.k != null ? b.k : i,
      chime: b.chime,
      t: Math.round((offset + (b.k != null ? b.k : i) * beatSec) * 1000) / 1000,
    }));
    const cueTime = (beatK) => {
      const b = beats.find((x) => x.k === beatK);
      return b ? b.t : Math.round((offset + beatK * beatSec) * 1000) / 1000;
    };
    return { beatSec, offset, beats, cueTime };
  }

  // 事件携带挂点 id（p1..p5），材料系数经布局的 slot.materialId 解析
  function chimeMaterialMap(layout, mats) {
    const lm = layoutMap(layout);
    const map = {};
    lm.raw.slots.forEach((s) => { map[s.id] = mats[s.materialId] || mats[s.id] || {}; });
    return map;
  }

  function clarityOf(ev, padPoint, mats, allEvents, chimeMats) {
    const m = (chimeMats && chimeMats[ev.chime]) || mats[ev.chime] || {};
    const padded = ev.chime === padPoint;
    let c = ev.strength * (padded ? RULES.padGain : 1) * (m.clarity != null ? m.clarity : 1);
    let mask = 0;
    for (const e2 of allEvents) {
      if (e2 === ev || e2.chime === ev.chime) continue;
      if (Math.abs(e2.t - ev.t) <= 0.12) mask += 1;
    }
    c *= Math.max(0.62, 1 - 0.16 * mask);
    return clamp(c, 0, 1);
  }

  // ---- 结算：按观众听清的节拍 + 演员准时出场 ----
  function evaluate(opts) {
    const scene = opts.scene;
    if (!scene) throw new Error('evaluate 需要 scene');
    const padPoint = opts.padPoint || null;
    const events = (opts.events || []).slice().sort((a, b) => a.t - b.t);
    const crossings = opts.crossings || [];
    const mats = materialMap(opts.materials);
    const lm = layoutMap(opts.layout);
    const chimeMats = chimeMaterialMap(opts.layout, mats);
    const schedule = buildSchedule(scene);
    const windowSec = scene.kind === 'action' ? RULES.beatWindowAction : RULES.beatWindowMelody;

    const enriched = events.map((ev) => ({
      ...ev,
      clarity: clarityOf(ev, padPoint, mats, events, chimeMats),
    }));

    // 1) 节拍匹配（同一事件至多匹配一个节拍，取综合质量最优）
    const beatResults = schedule.beats.map((b) => ({
      k: b.k, t: b.t, chime: b.chime, status: 'miss',
      clarity: 0, dt: null, eventId: null, credit: 0,
    }));
    const assigned = new Set();
    const candidates = [];
    beatResults.forEach((br) => {
      enriched.forEach((ev) => {
        if (ev.chime !== br.chime) return;
        const dt = ev.t - br.t;
        if (Math.abs(dt) > windowSec) return;
        const timing = Math.max(0, 1 - Math.abs(dt) / windowSec);
        const q = ev.clarity * (0.55 + 0.45 * timing);
        candidates.push({ br, ev, dt, q });
      });
    });
    candidates.sort((a, b) => b.q - a.q);
    candidates.forEach((cand) => {
      if (cand.br.eventId || assigned.has(cand.ev.id)) return;
      if (cand.ev.clarity < RULES.clearClarity) return; // 听不清 => 不算该节拍
      assigned.add(cand.ev.id);
      cand.br.status = 'clear';
      cand.br.clarity = Math.round(cand.ev.clarity * 100) / 100;
      cand.br.dt = Math.round(cand.dt * 1000) / 1000;
      cand.br.eventId = cand.ev.id;
      cand.br.credit = clamp(cand.ev.clarity * (0.55 + 0.45 * Math.max(0, 1 - Math.abs(cand.dt) / windowSec)), 0, 1);
    });
    // 落在节拍窗内但清晰度不足 => 被软垫/力度闷掉的 intended hit
    const muffled = [];
    enriched.forEach((ev) => {
      if (assigned.has(ev.id)) return;
      const near = beatResults.find((br) => br.chime === ev.chime && Math.abs(ev.t - br.t) <= windowSec);
      if (near && ev.clarity < RULES.clearClarity) {
        muffled.push({ eventId: ev.id, t: ev.t, chime: ev.chime, clarity: Math.round(ev.clarity * 100) / 100, beatK: near.k });
      }
    });
    // 窗外事件 => 误触
    const accidental = enriched.filter((ev) => {
      if (assigned.has(ev.id)) return false;
      const near = beatResults.some((br) => br.chime === ev.chime && Math.abs(ev.t - br.t) <= windowSec);
      return !near;
    });
    const audibleAccidental = accidental.filter((e) => e.clarity >= RULES.noiseAudible);

    // 2) 入场信号：指定 cue 节拍的清晰度决定信号是否成立；
    //    只有未被谱面节拍占用的游离同音碰响（偶然误触及其回音）才可能被误读为提前入场 cue。
    const entranceResults = (scene.entrances || []).map((ent) => {
      const tc = schedule.cueTime(ent.cue.beat);
      const cueChime = ent.cue.chime;
      const cueBeatResult = beatResults.find((b) => b.k === ent.cue.beat && b.chime === cueChime);
      let cue = null;
      const cueMatched = cueBeatResult && cueBeatResult.eventId
        ? enriched.find((e) => e.id === cueBeatResult.eventId)
        : null;
      // 入场信号就是谱面指定的那个 cue 拍：其事件清晰度必须达到 cue 采信线
      if (cueMatched && cueMatched.clarity >= RULES.cueClarity) {
        cue = { t: cueMatched.t, c: cueMatched.clarity, kind: 'direct', eventId: cueMatched.id };
      }

      // 误 cue：cue 之前武装窗内、谱面外的强游离碰响（丝带偶然碰响/回音被当成入场提示）
      let falseCue = null;
      const armedFrom = Math.max(0, tc - RULES.falseCueHorizon);
      const stray = enriched
        .filter((ev) => ev.chime === cueChime && !assigned.has(ev.id)
          && ev.clarity >= RULES.cueClarity && ev.t >= armedFrom && ev.t < tc - 0.45)
        .sort((a, b) => a.t - b.t)[0];
      if (stray) {
        falseCue = {
          actor: ent.actor, name: ent.name, chime: cueChime,
          at: Math.round(stray.t * 1000) / 1000, scheduledCue: tc,
          kind: 'ribbon', clarity: Math.round(stray.clarity * 100) / 100,
          eventId: stray.id, echoAt: Math.round((stray.t + RULES.echoDelay) * 1000) / 1000,
        };
      }

      const crossing = crossings.find((c) => c.actor === ent.actor);
      const crossT = crossing ? crossing.t : null;
      let status = 'missing';
      let reason = 'no-crossing';
      if (!cue) {
        status = 'cueLost';
        reason = padPoint === cueChime ? 'pad-muted-cue' : 'no-clear-cue';
      } else if (crossT == null) {
        status = 'missing';
        reason = 'actor-not-entered';
      } else {
        const delta = crossT - tc; // 过场相对 cue 时刻
        if (delta < -RULES.enterEarly) { status = 'early'; reason = falseCue ? 'false-cue' : 'early-walk'; }
        else if (delta > RULES.enterLate) { status = 'late'; reason = 'late-walk'; }
        else { status = 'ontime'; reason = falseCue ? 'stray-before-cue-but-walk-on-time' : 'cue-ok'; }
      }
      return {
        actor: ent.actor, name: ent.name, side: ent.side || (lm.puppets[ent.actor] || {}).side,
        cueChime, cueBeat: ent.cue.beat, cueTime: tc,
        expectedCrossT: Math.round(tc * 1000) / 1000,
        cue: cue ? { t: Math.round(cue.t * 1000) / 1000, kind: cue.kind, clarity: Math.round(cue.c * 100) / 100, eventId: cue.eventId } : null,
        falseCue,
        crossT: crossT != null ? Math.round(crossT * 1000) / 1000 : null,
        crossDelta: crossT != null ? Math.round((crossT - tc) * 1000) / 1000 : null,
        status, reason,
      };
    });

    const falseCues = entranceResults.map((e) => e.falseCue).filter(Boolean);

    // 3) 回音余韵与入场信号窗口重叠（“把回音当成另一位演员进场提示”的风险记录）
    const echoTrails = [];
    enriched.forEach((ev) => {
      const m = chimeMats[ev.chime] || {};
      const decay = m.decay || 1.6;
      const from = ev.t + 0.12;
      const until = ev.t + decay * 0.55 + RULES.echoDelay;
      scene.entrances.forEach((ent) => {
        const tc = schedule.cueTime(ent.cue.beat);
        if (tc >= from && tc <= until) {
          echoTrails.push({
            eventId: ev.id, chime: ev.chime, t: ev.t,
            actor: ent.actor, cueTime: tc,
            overlap: Math.round((until - tc) * 100) / 100,
          });
        }
      });
    });

    // 4) 汇总分数
    const totalBeats = beatResults.length;
    const clearBeats = beatResults.filter((b) => b.status === 'clear').length;
    const beatCreditSum = beatResults.reduce((s, b) => s + b.credit, 0);
    const beatScore = Math.round((100 * beatCreditSum) / Math.max(1, totalBeats));

    const statusWeight = { ontime: 1, early: 0.35, late: 0.55, missing: 0, cueLost: 0 };
    const entrScore = entranceResults.reduce((s, e) => s + (statusWeight[e.status] || 0), 0) / Math.max(1, entranceResults.length);
    const noisePenalty = Math.min(22, audibleAccidental.length * 2 + falseCues.length * 9);
    const score = clamp(Math.round(100 * (0.6 * (clearBeats / Math.max(1, totalBeats)) + 0.4 * entrScore) - noisePenalty), 0, 100);

    const finale = entranceResults.find((e) => e.actor === 'B') || entranceResults[entranceResults.length - 1];
    const flags = [];
    if (finale && (finale.status === 'cueLost')) {
      flags.push('finale-signal-lost');
    }
    if (falseCues.length) flags.push('false-entrance-cue');
    if (audibleAccidental.length >= 3) flags.push('noise-heavy');
    if (clearBeats < totalBeats * 0.6) flags.push('beats-unclear');

    let grade, headline;
    if (score >= 90 && !flags.includes('finale-signal-lost')) { grade = '满堂彩'; headline = '节拍听清、演员准时，风铃与纸偶合成一台好戏。'; }
    else if (score >= 75) { grade = '登台有成'; headline = '主体节拍成立，个别误触或入场偏差需要再排。'; }
    else if (score >= 55) { grade = '尚可一演'; headline = '能看完全场，但观众会听到杂音或察觉入场迟疑。'; }
    else { grade = '尚需排演'; headline = '关键节拍或入场信号没有成立，请调整挂点软垫与挥偶时机。'; }
    if (flags.includes('finale-signal-lost')) {
      headline = '尾声的入场信号被软垫闷掉，末位演员无法接到 cue——这正是只垫一个挂点的代价。';
    }

    // 5) 软垫取舍分析 + 同一份操作的“撤垫对照”
    const padAffectedBeats = beatResults.filter((b) => b.chime === padPoint && b.status !== 'clear');
    const padCueLost = entranceResults.filter((e) => e.status === 'cueLost' && e.cueChime === padPoint);
    let counterfactual = null;
    if (padPoint) {
      counterfactual = evaluate({ scene, padPoint: null, events, crossings, materials: opts.materials, layout: opts.layout, _counter: true });
    }

    return {
      kind: 'settlement',
      sceneId: scene.id,
      sceneTitle: scene.title,
      padPoint,
      duration: scene.duration,
      windowSec,
      beats: beatResults,
      clearBeats, totalBeats, beatScore,
      accidental: accidental.map((e) => ({ id: e.id, t: e.t, chime: e.chime, strength: e.strength, clarity: Math.round(e.clarity * 100) / 100, via: e.via, puppet: e.puppet })),
      audibleAccidentalCount: audibleAccidental.length,
      muffled,
      muffledCount: muffled.length,
      entrances: entranceResults,
      falseCues,
      echoTrails,
      echoOverlapCount: echoTrails.length,
      score, grade, headline, flags,
      padAnalysis: {
        padPoint,
        mutedBeatCount: muffled.filter((m) => m.chime === padPoint).length,
        affectedBeatKs: padAffectedBeats.map((b) => b.k),
        cueLostActors: padCueLost.map((e) => e.actor),
        audibleAccidentalAfterPad: audibleAccidental.length,
      },
      counterfactual: counterfactual ? {
        score: counterfactual.score, grade: counterfactual.grade,
        clearBeats: counterfactual.clearBeats, totalBeats: counterfactual.totalBeats,
        audibleAccidentalCount: counterfactual.audibleAccidentalCount,
        entrances: counterfactual.entrances.map((e) => ({ actor: e.actor, status: e.status, crossT: e.crossT, cue: e.cue })),
        falseCues: counterfactual.falseCues,
      } : null,
      eventCount: events.length,
    };
  }

  // ---- 校验和（参照封存用，浏览器/Node 一致的规范化 JSON）----
  function canonicalString(obj) {
    if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
    if (Array.isArray(obj)) return '[' + obj.map(canonicalString).join(',') + ']';
    return '{' + Object.keys(obj).sort().map((k) => JSON.stringify(k) + ':' + canonicalString(obj[k])).join(',') + '}';
  }

  return {
    VERSION: 1,
    clamp, lerp, wrapAngle, dist2,
    STAGE, RULES,
    DEFAULT_LAYOUT, DEFAULT_MATERIALS,
    materialMap, layoutMap,
    chimeGeometry, handPosition,
    createWorld, resetWorldForSession, stepWorld, pushChime, emitStrike,
    sampleTrack, applyKeyframes, runKeyframes,
    buildSchedule, clarityOf, chimeMaterialMap, evaluate,
    canonicalString,
  };
});
