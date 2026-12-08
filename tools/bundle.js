/*
 * 把附件的全部 JSON 数据打包成 src/attachment-bundle.js，
 * 供 index.html 以经典 <script> 直接加载（file:// 下 fetch JSON 受限时的兜底）。
 * 用法：node tools/bundle.js
 */
const fs = require('fs');
const path = require('path');
const { DIR } = require('./pkg');

const read = (rel) => JSON.parse(fs.readFileSync(path.join(DIR, rel), 'utf8'));

const bundle = {
  format: 'wcp-attachment-bundle',
  version: 1,
  generatedBy: 'tools/bundle.js',
  attachments: {
    'wind-chime-puppet': {
      attachment: read('attachment.json'),
      stage: read('stage.json'),
      materialsDoc: read('materials.json'),
      scores: {
        melody: read('scores/melody.json'),
        action: read('scores/action.json'),
      },
      specimen: read('specimens/opening.specimen.json'),
      reference: read('reference/reference-capture.json'),
    },
  },
};

const outPath = path.join(__dirname, '..', 'src', 'attachment-bundle.js');
const body = `/* 自动生成，勿手改：node tools/bundle.js */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  if (root) root.WCP_BUNDLE = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return ${JSON.stringify(bundle, null, 2)};
});
`;
fs.writeFileSync(outPath, body, 'utf8');
console.log('[bundle] written', path.relative(path.join(__dirname, '..'), outPath),
  (fs.statSync(outPath).size / 1024).toFixed(1) + 'KB');
