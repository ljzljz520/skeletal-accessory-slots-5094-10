// 临时追踪：缺失拍窗口内 A 与目标铃片的几何/锁/冷却状态
const { loadPackage } = require('./pkg');
const { buildReferenceTracks } = require('./choreo');
const CORE = require('../src/core.js');

const sceneId = process.argv[2] || 'melody';
const targets = (process.argv[3] || '4').split(',').map(Number); // 缺失 k 列表
const pkg = loadPackage(sceneId);
const tracks = buildReferenceTracks(pkg, sceneId);
const world = CORE.createWorld({ layout: pkg.layout, materials: pkg.materials, padPoint: null });
const dt = CORE.STAGE.fixedDt;
const sch = CORE.buildSchedule(pkg.scene);
const windows = targets.map((k) => {
  const b = sch.beats.find((x) => x.k === k);
  return { k, t: b.t, chime: b.chime, lo: b.t - 0.45, hi: b.t + 0.45, lastLog: 0 };
});

for (let i = 0; i < Math.round(pkg.scene.duration / dt); i++) {
  CORE.applyKeyframes(world, tracks, world.t);
  CORE.stepWorld(world, dt);
  for (const w of windows) {
    if (world.t >= w.lo && world.t <= w.hi) {
      const c = world.chimes[w.chime];
      const p = world.puppets.A;
      const key = 'A:' + w.chime;
      const g = CORE.chimeGeometry(c);
      let minD = Infinity, minI = -1;
      p.ribbon.forEach((n, i) => {
        const q = CORE.chimeGeometry ? closest(g, n) : null;
        const d = Math.hypot(n.x - q.x, n.y - q.y);
        if (d < minD) { minD = d; minI = i; }
      });
      if (world.t - w.lastLog > 0.05) {
        w.lastLog = world.t;
        const hand = CORE.handPosition(p);
        console.log(
          `k${w.k} t=${world.t.toFixed(3)} c=${w.chime} a=${c.angle.toFixed(2)} av=${c.angVel.toFixed(2)} ` +
          `A.x=${p.x.toFixed(0)} arm=${p.armAngle.toFixed(2)} hand=(${hand.x.toFixed(0)},${hand.y.toFixed(0)}) ` +
          `minNode=${minI} d=${minD.toFixed(1)} latch=${world.latch[key] ? world.latch[key].t.toFixed(2) : '-'} ` +
          `cd=${(c.cooldownUntil - world.t).toFixed(2)}`
        );
      }
    }
  }
}
function closest(g, n) {
  const rx = n.x - g.pivot.x, ry = n.y - g.pivot.y;
  let s = rx * g.d.x + ry * g.d.y;
  s = Math.max(g.Lc - g.half, Math.min(g.Lc + g.half, s));
  return { x: g.pivot.x + g.d.x * s, y: g.pivot.y + g.d.y * s };
}
console.log('events in windows:', world.events.filter((e) => targets.some((k) => {
  const b = sch.beats.find((x) => x.k === k);
  return e.chime === b.chime && Math.abs(e.t - b.t) < 0.5;
})).map((e) => `${e.t}/${e.chime}/${e.strength.toFixed(2)}`));
