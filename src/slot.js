/*
 * 附件插槽宿主数据层：附件注册/装载（fetch 优先，WCP_BUNDLE 兜底）、
 * 材料台账与交接单/交接包导出、试件 localStorage 库、通用 Toast/Modal。
 */
(function (root) {
  'use strict';

  const BUNDLE = root.WCP_BUNDLE;
  const LIB_KEY = 'wcp.specimens.v1';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  async function fetchJson(url) {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
    return r.json();
  }

  function flattenMaterials(materialsDoc) {
    return (materialsDoc.materials || []).map((m) => ({ ...m, ...(m.acoustics || {}) }));
  }

  function bundlePkg(id) {
    const b = BUNDLE && BUNDLE.attachments && BUNDLE.attachments[id];
    if (!b) throw new Error('内置附件包缺失：' + id);
    return {
      id,
      attachment: b.attachment,
      layout: b.stage,
      materialsDoc: b.materialsDoc,
      materials: flattenMaterials(b.materialsDoc),
      scenes: b.scores,
      specimen: b.specimen,
      reference: b.reference,
      source: 'bundle',
    };
  }

  async function loadPackage(id) {
    const base = 'attachments/' + id + '/';
    try {
      const [attachment, stage, materialsDoc, melody, action, specimen, reference] = await Promise.all([
        fetchJson(base + 'attachment.json'),
        fetchJson(base + 'stage.json'),
        fetchJson(base + 'materials.json'),
        fetchJson(base + 'scores/melody.json'),
        fetchJson(base + 'scores/action.json'),
        fetchJson(base + 'specimens/opening.specimen.json'),
        fetchJson(base + 'reference/reference-capture.json'),
      ]);
      return {
        id, attachment, layout: stage, materialsDoc,
        materials: flattenMaterials(materialsDoc),
        scenes: { melody, action }, specimen, reference,
        source: 'fetch',
      };
    } catch (err) {
      console.warn('[slot] fetch 附件数据失败，回退内置打包数据：', err);
      return bundlePkg(id);
    }
  }

  // ---------- 下载 ----------
  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // ---------- 材料交接 ----------
  function materialsSheet(pkg) {
    const matById = {};
    pkg.materialsDoc.materials.forEach((m) => { matById[m.id] = m; });
    return {
      format: 'wcp-materials-handoff',
      formatVersion: 1,
      attachmentId: pkg.id,
      attachmentName: pkg.attachment.name,
      title: '纸偶伴奏的风铃布景 · 材料交接单',
      exportedAt: new Date().toISOString(),
      directorConstraint: pkg.attachment.directorConstraint,
      slotMaterials: pkg.layout.slots.map((s) => {
        const m = matById[s.materialId] || {};
        return {
          slot: s.id, label: s.label, x: s.x, note: s.note, solfege: s.solfege, freq: s.freq,
          role: s.role, materialId: s.materialId,
          materialName: m.name, source: m.source, batch: m.batch, spec: m.spec,
          acoustics: m.acoustics || null,
        };
      }),
      puppetMaterials: pkg.layout.puppets.map((p) => ({
        actor: p.id, name: p.name, ribbonMaterialId: p.ribbonMaterialId,
        bodyMaterialId: p.bodyMaterialId, frameMaterialId: p.frameMaterialId,
        ribbonColor: p.ribbonColor,
      })),
      setMaterials: pkg.layout.setMaterials,
      materials: pkg.materialsDoc.materials,
      review: pkg.materialsDoc.materialReview,
    };
  }

  function handoffPackage(pkg) {
    return {
      format: 'wcp-handoff-package',
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      attachment: pkg.attachment,
      stage: pkg.layout,
      materials: pkg.materialsDoc,
      scores: pkg.scenes,
      specimen: pkg.specimen,
      referenceSeal: pkg.reference ? {
        format: pkg.reference.format,
        title: pkg.reference.title,
        sealed: pkg.reference.sealed,
        checksum: pkg.reference.checksum,
        note: '另行采集的参照单独封存于 reference/reference-capture.json，在参照页揭晓并复演。',
      } : null,
    };
  }

  // ---------- 试件库 ----------
  function listSpecimens() {
    try {
      const raw = root.localStorage.getItem(LIB_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }

  function saveSpecimenToLibrary(spec) {
    const list = listSpecimens();
    const id = spec.id || ('spec-' + Date.now());
    const rec = {
      id,
      title: spec.title || '未命名试件',
      sceneId: spec.sceneId || null,
      duration: spec.duration || null,
      savedAt: new Date().toISOString(),
      spec: { ...spec, id },
    };
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) list[idx] = rec; else list.unshift(rec);
    root.localStorage.setItem(LIB_KEY, JSON.stringify(list.slice(0, 30)));
    return rec;
  }

  function deleteSpecimen(id) {
    root.localStorage.setItem(LIB_KEY, JSON.stringify(listSpecimens().filter((x) => x.id !== id)));
  }

  // ---------- Toast / Modal ----------
  function toast(msg, type, ms) {
    const host = document.getElementById('toast-root');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity .3s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 320);
    }, ms || 2600);
  }

  function openModal(opts) {
    const root2 = document.getElementById('modal-root');
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    const modal = document.createElement('div');
    modal.className = 'modal';
    if (opts.title) {
      const h = document.createElement('h3');
      h.textContent = opts.title;
      modal.appendChild(h);
    }
    if (opts.html != null) {
      const body = document.createElement('div');
      body.innerHTML = opts.html;
      modal.appendChild(body);
    } else if (opts.node) {
      modal.appendChild(opts.node);
    }
    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    (opts.actions || [{ label: '关闭' }]).forEach((a) => {
      const b = document.createElement('button');
      b.className = 'btn ' + (a.cls || '');
      b.textContent = a.label;
      b.addEventListener('click', () => {
        if (a.onClick && a.onClick(modal, overlay) === false) return;
        close();
      });
      actions.appendChild(b);
    });
    modal.appendChild(actions);
    overlay.appendChild(modal);
    root2.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay && opts.dismissOnOverlay !== false) close(); });
    return { overlay, modal, close };
  }

  root.WCPSlot = {
    loadPackage, bundlePkg, flattenMaterials,
    downloadJson, downloadText, materialsSheet, handoffPackage,
    listSpecimens, saveSpecimenToLibrary, deleteSpecimen,
    toast, openModal, escapeHtml,
  };
  root.WCPUi = { toast, openModal, escapeHtml };
})(typeof globalThis !== 'undefined' ? globalThis : this);
