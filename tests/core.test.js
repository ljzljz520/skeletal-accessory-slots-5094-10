/*
 * 纸偶伴奏的风铃布景 —— 内核 / 数据工件 / 参照校验 / 编排 / 结算语义测试。
 * 运行：npm test （node --test tests/）
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const CORE = require('../src/core.js');
const { loadPackage, DIR, ROOT } = require('../tools/pkg.js');
const choreo = require('../tools/choreo.js');
const BUNDLE = require('../src/attachment-bundle.js');

const REF = JSON.parse(fs.readFileSync(path.join(DIR, 'reference', 'reference-capture.json'), 'utf8'));
const SPEC = JSON.parse(fs.readFileSync(path.join(DIR, 'specimens', 'opening.specimen.json'), 'utf8'));
const SCENE_IDS = ['melody', 'action'];

function synthScene(beats, entrances, kind) {
  return {
    id: 'synth-test', title: '合成测试戏', bpm: kind === 'action' ? 120 : 90,
    startOffset: 1, kind: kind || 'melody', duration: 20,
    beats, entrances,
  };
}
function ev(id, t, chime, strength) {
  return { id, t, chime, strength, via: 'ribbon', puppet: 'A', contact: null };
}
function trimmedMelodyScene() {
  const pkg = loadPackage('melody');
  const scene = JSON.parse(JSON.stringify(pkg.scene));
  const ks = new Set(SPEC.cueMarkers.map((m) => m.k));
  scene.beats = scene.beats.filter((b) => ks.has(b.k));
  scene.entrances = scene.entrances.filter((e) => ks.has(e.cue.beat));
  scene.duration = SPEC.duration;
  return { pkg, scene };
}

// ---------- 1. 工件完整性与参照校验和 ----------
test('所有交付数据文件与前端脚本就位', () => {
  const files = [
    'index.html', 'styles.css', 'server.js', 'package.json',
    'src/core.js', 'src/attachment-bundle.js', 'src/audio.js', 'src/stage.js',
    'src/slot.js', 'src/editor.js', 'src/reference.js', 'src/app.js',
    'attachments/wind-chime-puppet/attachment.json',
    'attachments/wind-chime-puppet/stage.json',
    'attachments/wind-chime-puppet/materials.json',
    'attachments/wind-chime-puppet/scores/melody.json',
    'attachments/wind-chime-puppet/scores/action.json',
    'attachments/wind-chime-puppet/specimens/opening.specimen.json',
    'attachments/wind-chime-puppet/reference/reference-capture.json',
    'tools/collect-reference.js', 'tools/choreo.js', 'tools/bundle.js',
  ];
  for (const f of files) assert.ok(fs.existsSync(path.join(ROOT, f)), 'missing ' + f);

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
    const p = m[1].split('?')[0];
    if (p.startsWith('http')) continue;
    assert.ok(fs.existsSync(path.join(ROOT, p)), 'index.html references missing ' + p);
  }
});

test('参照件 sha256（canonical-v1，去掉 checksum）复核一致', () => {
  assert.equal(REF.format, 'wcp-reference-capture');
  assert.equal(REF.checksum.algorithm, 'sha256');
  const { checksum, ...payload } = REF;
  const hex = crypto.createHash('sha256')
    .update(CORE.canonicalString(payload), 'utf8').digest('hex');
  assert.equal(hex, REF.checksum.value);
  assert.match(hex, /^[0-9a-f]{64}$/);
});

test('内置 bundle 与磁盘 JSON 工件一致', () => {
  assert.equal(BUNDLE.format, 'wcp-attachment-bundle');
  const b = BUNDLE.attachments['wind-chime-puppet'];
  assert.ok(b);
  assert.deepEqual(b.specimen, SPEC);
  assert.equal(b.reference.checksum.value, REF.checksum.value);
  assert.deepEqual(b.scores.melody, JSON.parse(fs.readFileSync(path.join(DIR, 'scores', 'melody.json'), 'utf8')));
  assert.deepEqual(b.scores.action, JSON.parse(fs.readFileSync(path.join(DIR, 'scores', 'action.json'), 'utf8')));
  assert.deepEqual(b.materialsDoc, JSON.parse(fs.readFileSync(path.join(DIR, 'materials.json'), 'utf8')));
  assert.deepEqual(b.stage, JSON.parse(fs.readFileSync(path.join(DIR, 'stage.json'), 'utf8')));
});

// ---------- 2. 封存轨道可复演且与采集报告一致 ----------
for (const id of SCENE_IDS) {
  test(`参照复演 ${id}：封存轨道重跑 == 采集报告`, () => {
    const run = REF.runs[id];
    const pkg = loadPackage(id);
    const out = CORE.runKeyframes(pkg, run.tracks, { padPoint: run.mainPadPoint });
    const r = out.report;
    assert.equal(r.score, run.report.score, 'score');
    assert.equal(r.grade, run.report.grade);
    assert.equal(r.clearBeats, run.report.clearBeats, 'clearBeats');
    assert.equal(r.totalBeats, run.report.totalBeats);
    assert.equal(r.eventCount, run.report.eventCount, 'eventCount');
    assert.deepEqual(out.world.crossings, run.crossings, 'crossings');
    r.beats.forEach((b, i) => {
      const cb = run.report.beats[i];
      assert.equal(b.status, cb.status, `beat ${b.k} status`);
      assert.equal(b.clarity, cb.clarity, `beat ${b.k} clarity`);
      assert.equal(b.dt, cb.dt, `beat ${b.k} dt`);
    });
    r.entrances.forEach((e, i) => {
      const ce = run.report.entrances[i];
      assert.equal(e.actor, ce.actor);
      assert.equal(e.status, ce.status, `${id} ${e.actor} status`);
      assert.equal(e.crossT, ce.crossT);
      assert.equal(e.crossDelta, ce.crossDelta);
      assert.equal(e.cue ? e.cue.clarity : null, ce.cue ? ce.cue.clarity : null);
    });
  });
}

// ---------- 3. 软垫取舍矩阵（任务核心戏剧权衡） ----------
test('软垫矩阵：p3/撤垫/p2/p5 满堂彩；p1 丢 A cue、p4 丢 B cue（80 分）', () => {
  for (const id of SCENE_IDS) {
    const rows = REF.padExperiments[id];
    const row = (p) => rows.find((r) => (r.padPoint || null) === p);
    assert.ok(row(null));
    for (const p of [null, 'p2', 'p3', 'p5']) {
      assert.equal(row(p).score, 100, `${id} pad=${p} score=${row(p).score}`);
      assert.equal(row(p).grade, '满堂彩');
      for (const e of row(p).entrances) assert.equal(e.status, 'ontime', `${id} pad=${p} ${e.actor}`);
    }
    const p4 = row('p4');
    assert.equal(p4.score, 80);
    const b4 = p4.entrances.find((e) => e.actor === 'B');
    assert.equal(b4.status, 'cueLost');
    assert.equal(b4.cueClarity, null, 'cue 不成立时压缩摘要 cueClarity 为 null');
    assert.ok(p4.padAnalysis.cueLostActors.includes('B'));
    const p1 = row('p1');
    assert.equal(p1.score, 80);
    const a1 = p1.entrances.find((e) => e.actor === 'A');
    assert.equal(a1.status, 'cueLost');
    assert.equal(a1.cueClarity, null);
    assert.ok(p1.padAnalysis.cueLostActors.includes('A'));
  }
  assert.equal(REF.mainPadPoint, 'p3');
});

// ---------- 4. 工厂开场试件：裁剪谱面预览 10/10、A 准时、满分 ----------
test('开场试件在 k0–k9 裁剪谱面上预览：10/10 清晰、阿绫准时、100 分', () => {
  const { pkg, scene } = trimmedMelodyScene();
  const out = CORE.runKeyframes(
    { ...pkg, scene },
    SPEC.keyframeTracks,
    { padPoint: SPEC.padPoint, duration: SPEC.duration },
  );
  const r = out.report;
  assert.equal(r.totalBeats, 10);
  assert.equal(r.clearBeats, 10);
  assert.equal(r.score, 100);
  assert.equal(r.audibleAccidentalCount, 0);
  const A = r.entrances.find((e) => e.actor === 'A');
  assert.equal(A.status, 'ontime');
  assert.ok(A.cue && A.cue.clarity >= CORE.RULES.cueClarity);
  assert.equal(r.entrances.length, 1, '裁剪谱面只保留阿绫入场');
});

// ---------- 5. 编排源脚本本身产出双场满分（工件可再生） ----------
test('tools/choreo 参考编排：旋律 16/16、动作 24/24，双演员准时', () => {
  const expected = { melody: 16, action: 24 };
  for (const id of SCENE_IDS) {
    const pkg = loadPackage(id);
    const tracks = choreo.buildReferenceTracks(pkg, id);
    const out = CORE.runKeyframes(pkg, tracks, { padPoint: 'p3' });
    const r = out.report;
    assert.equal(r.totalBeats, expected[id]);
    assert.equal(r.clearBeats, expected[id], `${id} clear ${r.clearBeats}`);
    assert.equal(r.eventCount, expected[id], `${id} events ${r.eventCount}`);
    assert.equal(r.score, 100, `${id} score ${r.score} flags=${r.flags.join(',')}`);
    assert.equal(r.audibleAccidentalCount, 0);
    for (const e of r.entrances) assert.equal(e.status, 'ontime', `${id} ${e.actor} ${e.status} ${e.reason}`);
  }
});

// ---------- 6. 结算语义合成用例 ----------
test('材料按 slot.materialId 解析：p3 竹片 strength=1 -> clarity 0.9', () => {
  const pkg = loadPackage('melody');
  const matsMap = CORE.materialMap(pkg.materials);
  const chimeMats = CORE.chimeMaterialMap(pkg.layout, matsMap);
  assert.equal(chimeMats.p3.id, 'mat-bamboo');
  assert.equal(chimeMats.p4.id, 'mat-cupronickel');
  const c = CORE.clarityOf({ chime: 'p3', strength: 1 }, null, matsMap, [], chimeMats);
  assert.ok(Math.abs(c - 0.9) < 1e-9, 'clarity=' + c);
});

test('弱 p3 游离碰响：无垫可闻(≥0.30)，p3 加垫后降到噪声线以下', () => {
  const pkg = loadPackage('melody');
  const scene = synthScene(
    [{ k: 0, chime: 'p1' }],
    [{ actor: 'A', name: '阿绫', side: 'left', cue: { chime: 'p1', beat: 0 } }],
  );
  const events = [ev('weak1', 2.0, 'p3', 0.55)];
  const common = { scene, events, crossings: [], materials: pkg.materials, layout: pkg.layout };
  const noPad = CORE.evaluate({ ...common, padPoint: null });
  assert.equal(noPad.accidental.length, 1);
  assert.equal(noPad.audibleAccidentalCount, 1);
  assert.ok(noPad.accidental[0].clarity >= CORE.RULES.noiseAudible);

  const padded = CORE.evaluate({ ...common, padPoint: 'p3' });
  assert.equal(padded.audibleAccidentalCount, 0);
  assert.ok(padded.accidental[0].clarity < CORE.RULES.noiseAudible);
  // 同一记录的撤垫对照由结算自动给出
  assert.equal(padded.counterfactual.audibleAccidentalCount, 1);
});

test('p4 软垫强 cue：节拍仍清晰(c≈0.51≥0.40) 但 cue 线(0.55)不成立 -> B cueLost；撤垫对照准时', () => {
  const pkg = loadPackage('melody');
  const tc = CORE.buildSchedule(pkg.scene).cueTime(14);
  const events = [ev('cue-p4', tc, 'p4', 1)];
  const crossings = [{ actor: 'B', t: Math.round((tc + 0.38) * 1000) / 1000 }];
  const rep = CORE.evaluate({
    scene: pkg.scene, padPoint: 'p4', events, crossings,
    materials: pkg.materials, layout: pkg.layout,
  });
  const b14 = rep.beats.find((b) => b.k === 14);
  assert.equal(b14.status, 'clear');
  assert.ok(b14.clarity >= CORE.RULES.clearClarity, 'beat clarity ' + b14.clarity);
  assert.ok(b14.clarity < CORE.RULES.cueClarity, 'cue clarity ' + b14.clarity);
  const B = rep.entrances.find((e) => e.actor === 'B');
  assert.equal(B.status, 'cueLost');
  assert.equal(B.reason, 'pad-muted-cue');
  assert.equal(rep.padAnalysis.cueLostActors.includes('B'), true);
  const cfB = rep.counterfactual.entrances.find((e) => e.actor === 'B');
  assert.equal(cfB.status, 'ontime');
  assert.equal(cfB.cue.clarity, 1);
  // 同一条稀疏记录上，撤垫重算的总分必须高于软垫折减后的结算（软垫代价可见）
  assert.ok(rep.counterfactual.score > rep.score, `cf=${rep.counterfactual.score} cur=${rep.score}`);
});

test('cue 前 2s 的强 p4 游离碰响 + 提前过场 => B early 且标记 falseCue', () => {
  const scene = synthScene(
    [{ k: 20, chime: 'p4' }],
    [{ actor: 'B', name: '小钟', side: 'right', cue: { chime: 'p4', beat: 20 } }],
    'action',
  );
  const tc = CORE.buildSchedule(scene).cueTime(20);
  const events = [ev('stray-p4', tc - 2.0, 'p4', 1), ev('cue-p4', tc, 'p4', 1)];
  const crossings = [{ actor: 'B', t: tc - 1.2 }];
  const rep = CORE.evaluate({
    scene, padPoint: null, events, crossings,
    materials: loadPackage('action').materials, layout: loadPackage('action').layout,
  });
  const B = rep.entrances.find((e) => e.actor === 'B');
  assert.equal(B.status, 'early');
  assert.equal(B.reason, 'false-cue');
  assert.ok(B.falseCue, '应有误 cue 记录');
  assert.equal(B.falseCue.at, Math.round((tc - 2.0) * 1000) / 1000);
  assert.ok(rep.flags.includes('false-entrance-cue'));
});

test('入场时差边界：Δ 在 [-0.95,+1.5] 内为 ontime', () => {
  const pkg = loadPackage('melody');
  const tc = CORE.buildSchedule(pkg.scene).cueTime(0); // 1.0
  const events = [ev('cue-a', tc, 'p1', 1)];
  for (const delta of [-0.9, 0, 1.4]) {
    const crossings = [{ actor: 'A', t: Math.round((tc + delta) * 1000) / 1000 }];
    const rep = CORE.evaluate({
      scene: pkg.scene, padPoint: null, events, crossings,
      materials: pkg.materials, layout: pkg.layout,
    });
    const A = rep.entrances.find((e) => e.actor === 'A');
    assert.equal(A.status, 'ontime', `delta=${delta} -> ${A.status} ${A.reason}`);
  }
});

// ---------- 7. 物理方向与步计数 ----------
test('推铃冲量方向决定角速度符号；stepWorld 推进 t 与 stepCount', () => {
  const pkg = loadPackage('melody');
  const w1 = CORE.createWorld({ layout: pkg.layout, materials: pkg.materials });
  assert.equal(w1.stepCount, 0);
  const c1 = CORE.pushChime(w1, 'p1', 0.8, 1);
  assert.ok(c1.angVel > 0);
  CORE.stepWorld(w1);
  assert.equal(w1.stepCount, 1);
  assert.ok(w1.t > 0);

  const w2 = CORE.createWorld({ layout: pkg.layout, materials: pkg.materials });
  const c2 = CORE.pushChime(w2, 'p1', 0.8, -1);
  assert.ok(c2.angVel < 0);

  // 正向冲量后角度向 +x 演化
  const a0 = c1.angle;
  for (let i = 0; i < 20; i++) CORE.stepWorld(w1);
  assert.ok(w1.chimes.p1.angle > a0);
});

test('关键帧采样：数组平滑与 {interp:linear} 两种轨道都端点钳制', () => {
  const arr = [{ t: 0, v: 0 }, { t: 1, v: 2 }];
  assert.equal(CORE.sampleTrack(arr, -1), 0);
  assert.equal(CORE.sampleTrack(arr, 2), 2);
  assert.ok(Math.abs(CORE.sampleTrack(arr, 0.5) - 1) < 1e-9);
  const lin = { interp: 'linear', keys: [{ t: 0, v: 0 }, { t: 1, v: 2 }] };
  assert.equal(CORE.sampleTrack(lin, 0.25), 0.5);
});
