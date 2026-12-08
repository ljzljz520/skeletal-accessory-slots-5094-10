// 编排构建器：把谱面节拍转成关键帧轨道。
// 轨道：数组 => smoothstep；{ keys, interp:'linear' } => 线性。
// 参照采集与开场试件共用这套“逐拍刺击手势 + 入场步行”编排。

function K(t, v) { return { t: Math.round(t * 1000) / 1000, v: Math.round(v * 1000) / 1000 }; }

function beatTimes(scene) {
  const beatSec = 60 / scene.bpm;
  const off = scene.startOffset != null ? scene.startOffset : 1.0;
  return { beatSec, off, tbOf: (k) => Math.round((off + k * beatSec) * 1000) / 1000 };
}

// 为一个拍点生成“低位蓄力 -> 快速扫过铃片 -> 回落”的臂角手势键。
// 几何定向：偶肩站在铃片轴外侧约 100px，快扫段越过 theta≈π/2
// （手与肩同高、正好扫过铃片胶囊下段），首次强接触落在 tb 附近。
// sign=+1 用于左场阿绫（向 +x 扫），sign=-1 用于右场小钟（镜像）。
function jabGesture(keys, tb, opts) {
  opts = opts || {};
  const sign = opts.sign || 1;
  // 紧凑快扫窗：拍距 0.5s 的动作戏也不会与相邻拍的键冲突；
  // 快扫斜率约 6+ rad/s，首次法向接触即可达 strength≈1。
  const pre = opts.pre != null ? opts.pre : 0.18;
  const windup = opts.windup != null ? opts.windup : 0.08;
  const strike = opts.strike != null ? opts.strike : 0.1;
  const post = opts.post != null ? opts.post : 0.16;
  const carry = opts.carry != null ? opts.carry : 0.35;
  const windAngle = opts.windAngle != null ? opts.windAngle : 0.55;
  const peak = opts.peak != null ? opts.peak : 1.7;
  const ang = (v) => Math.round(sign * v * 1000) / 1000;
  keys.push(K(tb - pre, ang(carry)));
  keys.push(K(tb - windup, ang(windAngle)));
  keys.push(K(tb + strike, ang(peak)));
  keys.push(K(tb + post, ang(carry)));
}

/**
 * 生成参照编排：A 偶沿铃列逐拍扫奏（开场第 0 拍即其入场 cue），
 * B 偶在尾声 cue 时刻从右场步行入场。
 * @param {object} pkg loadPackage 的结果
 * @param {string} sceneId
 * @param {object} [opts] { assignStriker?: (beat,slot)=>'A'|'B', gesture?:object }
 */
function buildReferenceTracks(pkg, sceneId, opts) {
  opts = opts || {};
  const scene = pkg.scene;
  const layout = pkg.layout;
  const slotById = {};
  layout.slots.forEach((s) => { slotById[s.id] = s; });
  const puppetById = {};
  layout.puppets.forEach((p) => { puppetById[p.id] = p; });
  const { tbOf } = beatTimes(scene);

  const tracks = {
    'A.x': [K(0, puppetById.A.wingX)],
    'A.arm': { interp: 'linear', keys: [K(0, puppetById.A.side === 'left' ? -0.18 : 0.18)] },
    'B.x': [K(0, puppetById.B.wingX)],
    'B.arm': { interp: 'linear', keys: [K(0, puppetById.B.side === 'left' ? -0.18 : 0.18)] },
  };
  // 铃片角轨道：参照编排把五片铃保持在竖直位（每个谱面拍点一个 0 关键帧），
  // 使逐拍手势的丝带-胶囊接触不被前一拍余摆带出路径；编辑器可载入后自由改写。
  layout.slots.forEach((s) => { tracks['chime.' + s.id + '.a'] = [K(0, 0)]; });

  const offset = opts.standOffset != null ? opts.standOffset : 100;
  const gestureOpts = Object.assign(
    scene.kind === 'action'
      ? { pre: 0.18, windup: 0.08, strike: 0.1, post: 0.16, peak: 1.7 }
      : {},
    opts.gesture || {}
  );

  scene.beats.forEach((b) => {
    const s = slotById[b.chime];
    const tb = tbOf(b.k);
    const pid = opts.assignStriker ? opts.assignStriker(b, s) : 'A';
    const p = puppetById[pid];
    const side = p.side === 'left' ? -1 : 1;
    const swingSign = p.side === 'left' ? 1 : -1;
    // 站位：在铃片靠偶一侧 100px，使水平挥扫位正好穿过胶囊下段
    tracks[pid + '.x'].push(K(tb, s.x + side * offset));
    tracks['chime.' + b.chime + '.a'].push(K(tb, 0));
    jabGesture(tracks[pid + '.arm'].keys, tb, Object.assign({ sign: swingSign }, gestureOpts));
  });

  // 入场步行轨道：cue 前留在翼侧，cue 后走到标记位（过阈值时刻落在 cue 响应窗内）。
  // 开场即入（scheduledBeat=0）的演员由逐拍站位轨道自然完成入场，不再叠加步行键。
  (scene.entrances || []).forEach((e) => {
    if (e.scheduledBeat === 0) return;
    const tc = tbOf(e.cue.beat);
    const p = puppetById[e.actor];
    const xt = tracks[e.actor + '.x'];
    xt.push(K(Math.max(0, tc - 0.7), p.wingX));
    xt.push(K(tc + 1.9, p.markX));
    xt.push(K(scene.duration, p.markX));
  });

  // 排序并去重同刻键（保留后者）
  Object.keys(tracks).forEach((tk) => {
    const tr = tracks[tk];
    if (Array.isArray(tr)) {
      tr.sort((a, b) => a.t - b.t);
    } else if (tr.keys) {
      tr.keys.sort((a, b) => a.t - b.t);
      const dedup = [];
      tr.keys.forEach((k) => {
        if (dedup.length && dedup[dedup.length - 1].t === k.t) dedup[dedup.length - 1] = k;
        else dedup.push(k);
      });
      tr.keys = dedup;
    }
  });

  return tracks;
}

// 开场试件：只取开场前若干拍（默认到第 8 拍后一点），用于编辑器重编
function buildOpeningSpecimen(pkg, sceneId, maxBeatK) {
  const full = buildReferenceTracks(pkg, sceneId);
  const scene = pkg.scene;
  const { tbOf } = beatTimes(scene);
  const endT = tbOf(maxBeatK != null ? maxBeatK : 8) + 1.2;
  const trim = (tr) => {
    if (Array.isArray(tr)) return tr.filter((k) => k.t <= endT);
    return { interp: tr.interp, keys: tr.keys.filter((k) => k.t <= endT) };
  };
  const tracks = {};
  Object.keys(full).forEach((k) => { tracks[k] = trim(full[k]); });
  return { tracks, duration: Math.round(endT * 1000) / 1000 };
}

module.exports = { K, beatTimes, jabGesture, buildReferenceTracks, buildOpeningSpecimen };
