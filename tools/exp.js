const { loadPackage } = require('./pkg');
const CORE = require('../src/core.js');
const pkg = loadPackage('melody');

function run(label, tracks, dur) {
  const world = CORE.createWorld({ layout: pkg.layout, materials: pkg.materials, padPoint: null });
  const dt = CORE.STAGE.fixedDt;
  const steps = Math.round((dur || 4) / dt);
  for (let i = 0; i < steps; i++) {
    CORE.applyKeyframes(world, tracks, world.t);
    CORE.stepWorld(world, dt);
  }
  console.log('---', label, '---');
  world.events.forEach((e) => console.log(`  t=${e.t.toFixed(3)} ${e.chime} str=${e.strength.toFixed(2)} node=${e.contact && e.contact.node} spd=${e.contact && e.contact.speed}`));
  console.log('  crossings', JSON.stringify(world.crossings));
}

// 实验 1：A 固定在 x=100，对 p1/p2/p3 各做一次大幅线性挥臂
function armSweepTrack(targetAngleAtMid) {
  return { interp: 'linear', keys: [
    { t: 0.2, v: -0.4 },
    { t: 0.9, v: targetAngleAtMid },
    { t: 1.6, v: -0.4 },
  ] };
}
const xHold = [{ t: 0, v: 100 }, { t: 4, v: 100 }];
run('A@100 sweep arm through 2.6 (overhead)', { 'A.x': xHold, 'A.arm': { interp: 'linear', keys: [
  { t: 0.2, v: 0.4 }, { t: 1.0, v: 2.6 }, { t: 1.8, v: 0.4 },
] } }, 2.2);

// 实验 2：A@100，快速水平挥臂（角度从 -1.2 到 +1.2 经过 0，手在肩下方扫）
run('A@100 horizontal whip', { 'A.x': xHold, 'A.arm': { interp: 'linear', keys: [
  { t: 0.2, v: -1.4 }, { t: 1.0, v: 1.4 }, { t: 1.8, v: -1.4 },
] } }, 2.2);

// 实验 3：A@60，p2 板自身大角度摆动扫向丝带（chime angle 驱动）
run('A@60 held arm, p2 plate swings', {
  'A.x': [{ t: 0, v: 60 }, { t: 4, v: 60 }],
  'A.arm': [{ t: 0, v: 1.2 }, { t: 4, v: 1.2 }],
  'chime.p2.a': { interp: 'linear', keys: [
    { t: 0.3, v: 0 }, { t: 0.9, v: -0.85 }, { t: 1.5, v: 0.85 }, { t: 2.1, v: 0 },
  ] },
}, 2.6);

// 实验 4：A@120 挥臂 + p2 板小幅摆动
run('A@120 arm sweep + p2 swing', {
  'A.x': [{ t: 0, v: 120 }, { t: 4, v: 120 }],
  'A.arm': { interp: 'linear', keys: [
    { t: 0.2, v: 0.2 }, { t: 0.8, v: 2.2 }, { t: 1.4, v: 0.2 },
  ] },
  'chime.p2.a': { interp: 'linear', keys: [
    { t: 0.5, v: 0 }, { t: 1.0, v: -0.5 }, { t: 1.6, v: 0 },
  ] },
}, 2.2);
