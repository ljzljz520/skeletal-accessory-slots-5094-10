const fs = require('fs');
const path = require('path');
const CORE = require('../src/core.js');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'attachments', 'wind-chime-puppet');

function loadPackage(sceneId) {
  const attachment = JSON.parse(fs.readFileSync(path.join(DIR, 'attachment.json'), 'utf8'));
  const layoutDoc = JSON.parse(fs.readFileSync(path.join(DIR, 'stage.json'), 'utf8'));
  const materialsDoc = JSON.parse(fs.readFileSync(path.join(DIR, 'materials.json'), 'utf8'));
  const scene = JSON.parse(fs.readFileSync(path.join(DIR, 'scores', sceneId + '.json'), 'utf8'));
  const materials = materialsDoc.materials.map((m) => ({ ...m, ...(m.acoustics || {}) }));
  return { attachment, layout: layoutDoc, materials, scene, CORE, DIR };
}

module.exports = { loadPackage, ROOT, DIR, CORE };
