/*
 * 真实浏览器冒烟（可选验证工具）：用 Playwright 驱动本机 Chromium 访问
 * http://127.0.0.1:8123/ （先 npm run serve），在真实 DOM/Canvas2D/WebAudio/
 * crypto.subtle/rAF 下走一遍：首页 -> 试玩选 p4/真实指针/收幕/撤垫对照 ->
 * 编辑器时间轴/试件预览 100 分/入库 -> 参照 sha256 揭晓/两场复演对照 ->
 * 材料页真实下载交接单。截图写入 WCP_SHOT_DIR（默认 /tmp/wcp-shots）。
 *
 * 运行：npm run smoke:real
 * 可选环境：WCP_BASE_URL、WCP_PLAYWRIGHT（playwright 模块路径）、
 *          WCP_LD_LIB_PATH（缺系统库时本地解压的 debian 库目录）、WCP_SHOT_DIR。
 * 无 Playwright/浏览器时以退出码 3 明确跳过（不影响 npm test 的 DOM-shim 冒烟）。
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.WCP_BASE_URL || 'http://127.0.0.1:8123';
const SHOT_DIR = process.env.WCP_SHOT_DIR || '/tmp/wcp-shots';
const PW_MODULE = process.env.WCP_PLAYWRIGHT || '/tmp/wcp-pw/node_modules/playwright';
const LD_LIB = process.env.WCP_LD_LIB_PATH || '/tmp/wcp-libs/root/usr/lib/aarch64-linux-gnu:/tmp/wcp-libs/root/lib/aarch64-linux-gnu';

if (LD_LIB) process.env.LD_LIBRARY_PATH = LD_LIB + (process.env.LD_LIBRARY_PATH ? ':' + process.env.LD_LIBRARY_PATH : '');

let chromium;
try {
  ({ chromium } = require(PW_MODULE));
} catch (err) {
  console.log('SKIP: 未找到 Playwright（' + PW_MODULE + '）：' + err.message.split('\n')[0]);
  process.exit(3);
}

fs.mkdirSync(SHOT_DIR, { recursive: true });

const checks = [];
const check = (name, cond, detail) => {
  checks.push({ name, ok: !!cond, detail: detail === undefined ? '' : String(detail).slice(0, 400) });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '\n       -> ' + (detail || '')}`);
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function logicalPoint(page, selector, lx, ly) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error('no bounding box for ' + selector);
  return { x: box.x + (lx / 1000) * box.width, y: box.y + (ly / 640) * box.height };
}

async function tapLogical(page, selector, lx, ly) {
  const p = await logicalPoint(page, selector, lx, ly);
  await page.mouse.click(p.x, p.y);
}

async function dragLogical(page, selector, points) {
  const first = await logicalPoint(page, selector, points[0][0], points[0][1]);
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const [lx, ly] of points.slice(1)) {
    const p = await logicalPoint(page, selector, lx, ly);
    await page.mouse.move(p.x, p.y, { steps: 5 });
    await sleep(25);
  }
  await page.mouse.up();
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('requestfailed', (r) => consoleErrors.push('requestfailed: ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));

  // ---------- 首页 ----------
  await page.goto(BASE + '/#/', { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForSelector('text=进入试玩入口', { timeout: 10000 });
  check('真实浏览器首页：标题与试玩入口', (await page.title()).includes('纸偶伴奏的风铃布景'));
  await page.screenshot({ path: path.join(SHOT_DIR, '01-home.png') });

  // ---------- 试玩 ----------
  await page.goto(BASE + '/#/play/wind-chime-puppet', { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForSelector('#open-curtain-btn', { timeout: 10000 });
  await page.click('.pad-opt[data-pad="p4"]');
  const padNote = await page.textContent('#pad-note');
  check('真实 DOM 选 p4：警告含 0.51/0.55', padNote.includes('0.51') && padNote.includes('0.55'), padNote.slice(0, 120));

  await page.click('#open-curtain-btn');
  await page.waitForSelector('#beat-grid .beat-cell', { timeout: 8000 });
  const beatCount = await page.locator('#beat-grid .beat-cell').count();
  check('开场发谱：真实 DOM 16 个节拍格', beatCount === 16, 'count=' + beatCount);
  await sleep(400);

  // 真实指针：点按 p1 铃片 -> 拖阿绫过入场线 -> 挥臂
  await tapLogical(page, '#play-canvas', 170, 400);
  await dragLogical(page, '#play-canvas', [[40, 545], [120, 545], [180, 545], [220, 545]]);
  await dragLogical(page, '#play-canvas', [[15, 506], [90, 430], [130, 380], [160, 330]]);
  await sleep(6500);

  const hudEvents = parseInt((await page.textContent('#hud-events')) || '0', 10);
  const hudTime = parseFloat(((await page.textContent('#hud-time')) || '0').replace('s', ''));
  check('真实指针操作产生碰响且幕钟推进', hudEvents >= 1 && hudTime > 4, `events=${hudEvents} time=${hudTime}`);

  await page.click('#settle-btn');
  await page.waitForSelector('#report-slot .report-card', { timeout: 8000 });
  const reportText = await page.textContent('#report-slot');
  const scoreNum = await page.textContent('#report-slot .score-ring .num');
  check('真实结算报告：分数/评级/撤垫对照（p4）',
    reportText.includes('软垫取舍') && reportText.includes('本次：软垫在 P4') &&
    reportText.includes('撤垫对照') && /^\d+$/.test(scoreNum.trim()),
    'score=' + scoreNum.trim());
  await page.locator('#report-slot').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await sleep(300);
  await page.screenshot({ path: path.join(SHOT_DIR, '02-play-p4-report.png') });

  await page.click('#report-setup');
  await page.waitForFunction(() => document.getElementById('score-card').hidden === true, null, { timeout: 5000 });
  check('报告卡「换戏/重选」按钮在真实 DOM 中可用', true);

  // ---------- 编辑器 ----------
  await page.goto(BASE + '/#/editor/wind-chime-puppet', { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForSelector('#tl-lanes .tl-lane', { timeout: 10000 });
  const lanes = await page.locator('#tl-lanes .tl-lane').count();
  const diamonds = await page.locator('#tl-lanes .tl-key').count();
  check('编辑器真实时间轴：9 车道、关键帧菱形', lanes === 9 && diamonds >= 9, `lanes=${lanes} keys=${diamonds}`);

  const diamondXs = await page.$$eval('#tl-lanes .tl-key', (els) => els.map((e) => Math.round(e.getBoundingClientRect().x)));
  check('真实布局：菱形按时间横向分散（修复前全部堆叠在起点）', new Set(diamondXs).size >= 5,
    'distinctX=' + new Set(diamondXs).size + ' xs=' + diamondXs.slice(0, 12).join(','));

  await page.locator('#tl-lanes .tl-key[data-track="chime.p3.a"]').nth(1).click();
  await page.waitForFunction(() => document.getElementById('ed-keyinfo').innerHTML.includes('P3 · 角'), null, { timeout: 5000 });
  const selTitle = await page.getAttribute('#tl-lanes .tl-key.selected', 'title');
  check('点时间轴菱形真实命中并选中 P3 轨道帧', !!selTitle && selTitle.includes('P3 · 角'), selTitle || 'no selected');

  await page.click('#ed-restart');
  await page.waitForFunction(() => {
    const el = document.querySelector('#ed-report-card .score-ring .num');
    return el && el.textContent.trim() === '100';
  }, null, { timeout: 30000 });
  const edGrade = await page.textContent('#ed-report-card .grade-badge');
  check('编辑器载入工厂试件完整预览：真实 rAF 播完得 100 分', edGrade.includes('满堂彩'), edGrade);
  await page.locator('#ed-report-card').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await sleep(300);
  await page.screenshot({ path: path.join(SHOT_DIR, '03-editor-100.png') });

  await page.click('#ed-libsave');
  await sleep(300);
  const libItems = await page.locator('#ed-lib .lib-item').count();
  const libStored = await page.evaluate(() => JSON.parse(localStorage.getItem('wcp.specimens.v1') || '[]').length);
  check('编辑器存入试件库（真实 localStorage）', libItems === 1 && libStored === 1, `dom=${libItems} storage=${libStored}`);

  // ---------- 参照 ----------
  await page.goto(BASE + '/#/reference/wind-chime-puppet', { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForSelector('#ref-reveal', { timeout: 10000 });
  await page.click('#ref-reveal');
  await page.waitForFunction(() => document.getElementById('vault-body').innerHTML.includes('SHA-256 校验通过'), null, { timeout: 8000 });
  check('参照揭晓：真实 crypto.subtle SHA-256 校验通过', true);

  await page.click('#ref-restart');
  await page.waitForSelector('#ref-compare .verify-ok', { timeout: 35000 });
  const melCompare = await page.evaluate(() => ({
    text: document.getElementById('ref-compare').textContent,
    bad: document.querySelectorAll('#ref-compare .match-no').length,
    yes: document.querySelectorAll('#ref-compare .match-yes').length,
    cueCells: [...document.querySelectorAll('#ref-compare .compare-cell')]
      .map((c) => c.textContent.replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes('cue 清晰度')),
  }));
  check('旋律参照真实复演与 Node 采集逐项一致（含 A/B cue 清晰度真值）',
    melCompare.text.includes('复演对照通过') && melCompare.bad === 0 && melCompare.yes >= 8 &&
    melCompare.cueCells.some((t) => t.includes('A cue 清晰度') && t.includes('1') && t.includes('一致')) &&
    melCompare.cueCells.some((t) => t.includes('B cue 清晰度') && t.includes('1') && t.includes('一致')),
    `yes=${melCompare.yes} no=${melCompare.bad} cue=${JSON.stringify(melCompare.cueCells)}`);
  await page.locator('#ref-compare').evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await sleep(300);
  await page.screenshot({ path: path.join(SHOT_DIR, '04-reference-melody-compare.png') });

  await page.click('#ref-tabs button[data-scene="action"]');
  await page.waitForFunction(() => (document.getElementById('ref-time').textContent || '').includes('16.2'), null, { timeout: 5000 });
  await page.click('#ref-restart');
  await page.waitForSelector('#ref-compare .verify-ok', { timeout: 35000 });
  const actCompare = await page.evaluate(() => ({
    text: document.getElementById('ref-compare').textContent,
    bad: document.querySelectorAll('#ref-compare .match-no').length,
    cueCells: [...document.querySelectorAll('#ref-compare .compare-cell')]
      .map((c) => c.textContent.replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes('cue 清晰度')),
  }));
  check('动作参照真实复演与 Node 采集逐项一致（含 A/B cue 清晰度真值）',
    actCompare.text.includes('复演对照通过') && actCompare.bad === 0 &&
    actCompare.cueCells.some((t) => t.includes('A cue 清晰度') && t.includes('1') && t.includes('一致')) &&
    actCompare.cueCells.some((t) => t.includes('B cue 清晰度') && t.includes('1') && t.includes('一致')),
    `bad=${actCompare.bad} cue=${JSON.stringify(actCompare.cueCells)}`);
  await page.screenshot({ path: path.join(SHOT_DIR, '05-reference-action-compare.png') });

  // ---------- 材料页 + 真实下载 ----------
  await page.goto(BASE + '/#/materials/wind-chime-puppet', { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForSelector('text=材料台账 · 11 份', { timeout: 10000 });
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 8000 }),
    page.click('#export-sheet'),
  ]);
  check('材料交接单真实浏览器下载', download.suggestedFilename() === '风铃布景-材料交接单.json', download.suggestedFilename());
  await page.screenshot({ path: path.join(SHOT_DIR, '06-materials.png') });

  check('真实浏览器全程无 pageerror / console.error / 请求失败',
    pageErrors.length === 0 && consoleErrors.length === 0,
    [...pageErrors, ...consoleErrors].join(' | ').slice(0, 600));

  await browser.close();
  fs.writeFileSync(path.join(SHOT_DIR, 'real-smoke-result.json'), JSON.stringify({
    base: BASE, checks, pageErrors, consoleErrors, at: new Date().toISOString(),
  }, null, 2));
  return checks;
}

run().then((checks) => {
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} real-browser checks passed; screenshots in ${SHOT_DIR}`);
  process.exit(failed.length ? 1 : 0);
}).catch((err) => {
  console.error('REAL SMOKE FATAL:', err && err.stack ? err.stack : err);
  process.exit(2);
});
