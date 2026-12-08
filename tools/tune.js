const { loadPackage } = require('./pkg');
const { buildReferenceTracks } = require('./choreo');

const sceneId = process.argv[2] || 'melody';
const padArg = process.argv[3];
const pad = padArg === 'none' || padArg === undefined ? null : padArg;
const pkg = loadPackage(sceneId);
const CORE = pkg.CORE;

const tracks = buildReferenceTracks(pkg, sceneId);
const { world, report } = CORE.runKeyframes(pkg, tracks, { padPoint: pad });

console.log('=== scene', sceneId, 'pad', pad, '===');
console.log('events:', world.events.length, 'crossings:', JSON.stringify(world.crossings));
world.events.forEach((e) => {
  console.log(
    `  t=${e.t.toFixed(3)} ${e.chime} str=${e.strength.toFixed(2)} node=${e.contact && e.contact.node} spd=${e.contact && e.contact.speed}`
  );
});
console.log('--- beats ---');
report.beats.forEach((b) => {
  console.log(`  k=${String(b.k).padStart(2)} t=${b.t.toFixed(2)} ${b.chime} ${b.status.padEnd(6)} c=${b.clarity} dt=${b.dt}`);
});
console.log('--- entrances ---');
report.entrances.forEach((e) => console.log(' ', JSON.stringify({
  actor: e.actor, status: e.status, tc: e.cueTime, cueC: e.cue && e.cue.clarity,
  crossT: e.crossT, delta: e.crossDelta, falseCue: e.falseCue && (e.falseCue.at + '/' + e.falseCue.chime), reason: e.reason,
})));
console.log('accidental:', report.accidental.length, 'audible:', report.audibleAccidentalCount, 'muffled:', report.muffledCount, 'echoTrails:', report.echoOverlapCount);
console.log('score:', report.score, report.grade, report.flags.join(','));
console.log('counterfactual:', report.counterfactual ? report.counterfactual.score + ' clear=' + report.counterfactual.clearBeats + '/' + report.counterfactual.totalBeats + ' audAcc=' + report.counterfactual.audibleAccidentalCount : '-');
