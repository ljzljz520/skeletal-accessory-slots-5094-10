const { loadPackage } = require('./pkg');
const { buildReferenceTracks } = require('./choreo');
const CORE = require('../src/core.js');
const pkg = loadPackage('melody');
const tracks = buildReferenceTracks(pkg, 'melody');
const world = CORE.createWorld({ layout: pkg.layout, materials: pkg.materials, padPoint: null });
const dt = CORE.STAGE.fixedDt;
for (let i = 0; i < Math.round(pkg.scene.duration / dt); i++) {
  CORE.applyKeyframes(world, tracks, world.t);
  CORE.stepWorld(world, dt);
}
const rep = CORE.evaluate({ scene: pkg.scene, padPoint: null, events: world.events, crossings: world.crossings, materials: pkg.materials, layout: pkg.layout });
console.log('events p3:', world.events.filter(e=>e.chime==='p3').map(e=>({id:e.id,t:e.t,s:e.strength})));
console.log('beat k5:', JSON.stringify(rep.beats.find(b=>b.k===5)));
console.log('beat k11:', JSON.stringify(rep.beats.find(b=>b.k===11)));
console.log('accidental:', JSON.stringify(rep.accidental));
console.log('muffled:', JSON.stringify(rep.muffled));
// 直接复算 k5 窗口候选
const sch = CORE.buildSchedule(pkg.scene);
console.log('schedule k5:', sch.beats.find(b=>b.k===5));
const w = pkg.scene.kind==='action'?CORE.RULES.beatWindowAction:CORE.RULES.beatWindowMelody;
world.events.filter(e=>e.chime==='p3').forEach(e=>{
  const b = sch.beats.find(x=>x.k===5);
  console.log('p3 ev', e.t, 'dt to k5', (e.t-b.t).toFixed(3), 'inWin', Math.abs(e.t-b.t)<=w);
});
