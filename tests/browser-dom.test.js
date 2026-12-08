/*
 * 浏览器经典脚本 DOM 冒烟：在最小 DOM/Canvas shim 中加载真实 src/*.js，
 * 驱动四个路由与试玩/编辑器/参照/材料关键流程（实现见 tools/browser-smoke.js）。
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { runBrowserSmoke } = require('../tools/browser-smoke.js');

test('浏览器脚本 DOM 冒烟：四路由挂载、开场结算、编辑器 100 分复演、参照校验复演对照', async () => {
  const result = await runBrowserSmoke();
  const failed = result.checks.filter((c) => !c.ok);
  for (const f of failed) {
    console.error(`SMOKE FAIL: ${f.name}${f.detail ? ' -> ' + f.detail : ''}`);
  }
  assert.equal(failed.length, 0, `冒烟有 ${failed.length} 项失败`);
  assert.equal(result.frameErrors.length, 0,
    'rAF 帧回调异常：\n' + result.frameErrors.map((e) => (e && e.stack) || String(e)).join('\n'));
});
