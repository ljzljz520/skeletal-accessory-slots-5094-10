/*
 * 参照采集器（独立 Node 脚本，与浏览器共用 src/core.js 同一内核）。
 * 用法：node tools/collect-reference.js
 * 产出：
 *   attachments/wind-chime-puppet/reference/reference-capture.json
 *   attachments/wind-chime-puppet/specimens/opening.specimen.json
 * 采集过程确定性（固定步长、无随机源）；参照件含规范化 JSON 的 sha256 校验和，
 * 前端「揭晓」时用同一 canonicalString 算法复核，揭晓后可用其中轨道复演。
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadPackage, DIR, CORE } = require('./pkg');
const { buildReferenceTracks, buildOpeningSpecimen } = require('./choreo');

const REF_DIR = path.join(DIR, 'reference');
const SPEC_DIR = path.join(DIR, 'specimens');
const MAIN_PAD = 'p3'; // 与 stage.json 角色说明一致：导演选定的唯一软垫位（中音柱，非入场 cue 位）
const PAD_MATRIX = [null, 'p1', 'p2', 'p3', 'p4', 'p5'];
const SCENE_IDS = ['melody', 'action'];

function compactEntrance(e) {
  return {
    actor: e.actor,
    name: e.name,
    status: e.status,
    reason: e.reason,
    cueChime: e.cueChime,
    cueBeat: e.cueBeat,
    cueTime: e.cueTime,
    cueClarity: e.cue ? e.cue.clarity : null,
    cueEventId: e.cue ? e.cue.eventId : null,
    crossT: e.crossT,
    crossDelta: e.crossDelta,
    falseCue: e.falseCue ? {
      at: e.falseCue.at, chime: e.falseCue.chime, clarity: e.falseCue.clarity,
      echoAt: e.falseCue.echoAt, eventId: e.falseCue.eventId,
    } : null,
  };
}

function summarize(report) {
  return {
    padPoint: report.padPoint,
    score: report.score,
    grade: report.grade,
    headline: report.headline,
    clearBeats: report.clearBeats,
    totalBeats: report.totalBeats,
    beatScore: report.beatScore,
    eventCount: report.eventCount,
    audibleAccidentalCount: report.audibleAccidentalCount,
    muffledCount: report.muffledCount,
    echoOverlapCount: report.echoOverlapCount,
    flags: report.flags,
    entrances: report.entrances.map(compactEntrance),
    padAnalysis: report.padAnalysis,
    counterfactual: report.counterfactual ? {
      score: report.counterfactual.score,
      grade: report.counterfactual.grade,
      clearBeats: report.counterfactual.clearBeats,
      totalBeats: report.counterfactual.totalBeats,
      audibleAccidentalCount: report.counterfactual.audibleAccidentalCount,
      falseCues: report.counterfactual.falseCues,
      entrances: report.counterfactual.entrances,
    } : null,
  };
}

function runScene(sceneId) {
  const pkg = loadPackage(sceneId);
  const tracks = buildReferenceTracks(pkg, sceneId);

  // 主采集运行：导演选定的 p3 软垫配置
  const main = CORE.runKeyframes(pkg, tracks, { padPoint: MAIN_PAD });

  // 确定性自检：同轨道再跑一次，事件与结算必须逐字节一致
  const again = CORE.runKeyframes(pkg, tracks, { padPoint: MAIN_PAD });
  const sig1 = CORE.canonicalString({
    e: main.world.events.map((e) => [e.id, e.t, e.chime, e.strength, e.contact]),
    c: main.world.crossings,
    r: main.report.score,
    b: main.report.beats.map((b) => [b.k, b.status, b.clarity, b.dt, b.eventId]),
  });
  const sig2 = CORE.canonicalString({
    e: again.world.events.map((e) => [e.id, e.t, e.chime, e.strength, e.contact]),
    c: again.world.crossings,
    r: again.report.score,
    b: again.report.beats.map((b) => [b.k, b.status, b.clarity, b.dt, b.eventId]),
  });
  if (sig1 !== sig2) throw new Error('采集不确定性：重复运行结果不一致');

  // 软垫对照实验：同一套操作轨道，仅改软垫点（物理因铃片角轨道驱动而一致，
  // 差异纯粹来自软垫声学/阻尼口径，等价于“同一份操作记录”的对照）
  const padExperiments = PAD_MATRIX.map((pad) => {
    const r = CORE.runKeyframes(pkg, tracks, { padPoint: pad });
    return summarize(r.report);
  });

  const runRecord = {
    sceneId,
    sceneTitle: pkg.scene.title,
    kind: pkg.scene.kind,
    style: pkg.scene.style || null,
    bpm: pkg.scene.bpm,
    startOffset: pkg.scene.startOffset != null ? pkg.scene.startOffset : 1,
    duration: pkg.scene.duration,
    beatWindow: pkg.scene.beatWindow || (pkg.scene.kind === 'action'
      ? CORE.RULES.beatWindowAction : CORE.RULES.beatWindowMelody),
    mainPadPoint: MAIN_PAD,
    deterministic: true,
    fixedDt: CORE.STAGE.fixedDt,
    steps: Math.round(pkg.scene.duration / CORE.STAGE.fixedDt),
    tracks,
    crossings: main.world.crossings,
    events: main.world.events.map((e) => ({
      id: e.id, t: e.t, chime: e.chime, strength: Math.round(e.strength * 1000) / 1000,
      via: e.via, puppet: e.puppet, contact: e.contact,
    })),
    report: main.report,
  };

  return { pkg, runRecord, padExperiments };
}

function buildSpecimen(melodyPkg) {
  const opening = buildOpeningSpecimen(melodyPkg, 'melody', 8);
  const scene = melodyPkg.scene;
  const { beatTimes } = require('./choreo');
  const { tbOf } = beatTimes(scene);
  const cueMarkers = scene.beats
    .filter((b) => b.k <= 9)
    .map((b) => ({
      k: b.k, t: tbOf(b.k), chime: b.chime, song: b.song || null,
      cue: b.cue || null, hint: b.hint || null,
    }));
  return {
    format: 'wcp-puppet-specimen',
    formatVersion: 1,
    id: 'opening-melody-aling',
    title: '《铃谱·序》开场试件 · 阿绫挥丝入场',
    attachmentId: 'wind-chime-puppet',
    sceneId: 'melody',
    sceneTitle: scene.title,
    kind: 'opening-specimen',
    padPoint: MAIN_PAD,
    duration: opening.duration,
    bpm: scene.bpm,
    startOffset: scene.startOffset,
    beatWindow: scene.beatWindow,
    camera: { width: CORE.STAGE.W, height: CORE.STAGE.H },
    keyframeTracks: opening.tracks,
    cueMarkers,
    entrances: scene.entrances || [],
    editorHints: [
      'A.x / A.arm 为阿绫位移与挥臂轨道；B.x / B.arm 为小钟（开场段尚在翼侧）。',
      'chime.p1..p5.a 为铃片角轨道（本试件保持竖直，可改成摆铃关键帧）。',
      '在编辑器画布上直接拖动纸偶或铃片即可追加关键帧；预览走同一物理、碰撞与结算管线。',
      '保存后可下载 .specimen.json、收入浏览器试件库，或直接送试玩页载入。',
    ],
  };
}

function main() {
  fs.mkdirSync(REF_DIR, { recursive: true });
  fs.mkdirSync(SPEC_DIR, { recursive: true });

  const runs = {};
  const experiments = {};
  let melodyPkg = null;
  SCENE_IDS.forEach((id) => {
    const { pkg, runRecord, padExperiments } = runScene(id);
    runs[id] = runRecord;
    experiments[id] = padExperiments;
    if (id === 'melody') melodyPkg = pkg;
    const mainSum = summarize(runRecord.report);
    console.log(`[collect] ${id}: main pad=${MAIN_PAD} score=${mainSum.score} ${mainSum.grade} ` +
      `clear=${mainSum.clearBeats}/${mainSum.totalBeats} events=${runRecord.events.length} ` +
      `entrances=${mainSum.entrances.map((e) => `${e.actor}:${e.status}`).join(',')}`);
    experiments[id].forEach((v) => {
      console.log(`          pad=${String(v.padPoint).padEnd(4)} score=${String(v.score).padStart(3)} ` +
        `clear=${v.clearBeats}/${v.totalBeats} ` +
        `cue=${v.entrances.map((e) => `${e.actor}${e.status}`).join(' ')}`);
    });
  });

  const payload = {
    format: 'wcp-reference-capture',
    formatVersion: 1,
    attachmentId: 'wind-chime-puppet',
    title: '纸偶伴奏的风铃布景 · 另行采集参照',
    description: '由独立采集器 tools/collect-reference.js 使用与浏览器相同的 WCP_CORE 内核，' +
      '对重旋律《铃谱·序》与重动作《丝带逐铃》的脚本化编排进行固定步长采集；' +
      '主运行采用导演选定的 p3 羊毛毡软垫配置，另附五个挂点与撤垫的同轨对照实验。',
    collector: {
      script: 'tools/collect-reference.js',
      coreVersion: CORE.VERSION,
      canonicalization: 'wcp-canonical-v1（对象键排序、无空白）',
      hashAlgorithm: 'sha256',
      fixedDt: CORE.STAGE.fixedDt,
      randomSource: 'none',
    },
    mainPadPoint: MAIN_PAD,
    sealed: true,
    revealPolicy: 'UI 默认封存；揭晓时先校验 checksum，通过后展示结算与软垫对照，并可用其中 tracks 复演。',
    runs,
    padExperiments: experiments,
  };

  const checksum = crypto.createHash('sha256')
    .update(CORE.canonicalString(payload), 'utf8')
    .digest('hex');
  const capture = Object.assign({}, payload, {
    checksum: { algorithm: 'sha256', canonicalization: 'wcp-canonical-v1', value: checksum },
  });

  const refPath = path.join(REF_DIR, 'reference-capture.json');
  fs.writeFileSync(refPath, JSON.stringify(capture, null, 2) + '\n', 'utf8');

  // 回读校验：文件解析 -> 去掉 checksum -> 重算必须一致
  const reread = JSON.parse(fs.readFileSync(refPath, 'utf8'));
  const { checksum: _cs, ...rereadPayload } = reread;
  const reverified = crypto.createHash('sha256')
    .update(CORE.canonicalString(rereadPayload), 'utf8')
    .digest('hex');
  if (reverified !== reread.checksum.value) throw new Error('参照件 checksum 回读校验失败');
  console.log('[collect] reference written:', path.relative(DIR, refPath));
  console.log('[collect] sha256:', checksum);

  const specimen = buildSpecimen(melodyPkg);
  const specPath = path.join(SPEC_DIR, 'opening.specimen.json');
  fs.writeFileSync(specPath, JSON.stringify(specimen, null, 2) + '\n', 'utf8');
  JSON.parse(fs.readFileSync(specPath, 'utf8')); // 确保合法 JSON
  console.log('[collect] specimen written:', path.relative(DIR, specPath),
    `duration=${specimen.duration}s tracks=${Object.keys(specimen.keyframeTracks).length}`);
  console.log('[collect] done.');
}

main();
