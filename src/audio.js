/*
 * 风铃音效：零采样 WebAudio 合成。
 * 每次碰响按材料 partials 合成多泛音铃音，力度/软垫/材料增益决定电平与延音；
 * 回音总线使用 RULES.echoDelay 的反馈延迟，对应结算中的回音重叠风险。
 */
(function (root) {
  'use strict';

  const CORE = root.WCP_CORE;
  const RULES = CORE.RULES;

  class ChimeAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.delay = null;
      this.muted = false;
      this.unlocked = false;
    }

    // 必须在用户手势中调用
    unlock() {
      if (!this.ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.knee.value = 24;
        comp.ratio.value = 6;
        comp.attack.value = 0.004;
        comp.release.value = 0.22;
        this.master.connect(comp);
        comp.connect(this.ctx.destination);

        // 回音总线：0.27s 延迟 + 反馈
        this.delay = this.ctx.createDelay(1.0);
        this.delay.delayTime.value = RULES.echoDelay;
        const feedback = this.ctx.createGain();
        feedback.gain.value = 0.34;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.42;
        this.delay.connect(feedback);
        feedback.connect(this.delay);
        this.delay.connect(wet);
        wet.connect(this.master);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.unlocked = true;
      return true;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.ctx && this.master) {
        this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
      }
    }

    // ev: CORE 事件 {chime, strength}；slot: 布局挂点；mat: 材料（含声学参数）
    strike(ev, slot, mat, padded) {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + 0.002;
      const strength = Math.max(0.12, Math.min(1, ev.strength || 0.6));
      const matGain = mat && mat.gain != null ? mat.gain : 1;
      const decayBase = mat && mat.decay != null ? mat.decay : 1.8;
      const bright = mat && mat.bright != null ? mat.bright : 0.7;
      const partials = (mat && mat.partials && mat.partials.length)
        ? mat.partials : [1, 2.01, 2.72, 4.16];
      const freq = slot && slot.freq ? slot.freq : 660;

      const padMul = padded ? RULES.padGain : 1;
      const duration = Math.max(0.22, decayBase * (padded ? 0.5 : 1) * 0.9);

      const voice = ctx.createGain();
      const peak = 0.16 * strength * matGain * padMul;
      voice.gain.setValueAtTime(0.0001, now);
      voice.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
      voice.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = padded ? 620 + bright * 500 : 3200 + bright * 5200;
      filter.Q.value = 0.4;
      voice.connect(filter);
      filter.connect(this.master);

      // 回音发送（软垫也削弱回音）
      const send = ctx.createGain();
      send.gain.value = RULES.echoGain * (padded ? 0.35 : 1) * (0.5 + 0.5 * strength);
      filter.connect(send);
      send.connect(this.delay);

      const weights = partials.map((_, i) => (i === 0 ? 1 : Math.pow(0.55, i) * (0.5 + bright * 0.7)));
      partials.forEach((ratio, i) => {
        const osc = ctx.createOscillator();
        osc.type = i === 0 ? 'sine' : (i < 3 ? 'triangle' : 'sine');
        osc.frequency.value = freq * ratio;
        // 轻微失谐，模拟手工铃片
        osc.detune.value = (i % 2 ? 4 : -3) + (Math.random() * 4 - 2);
        const pg = ctx.createGain();
        const w = weights[i] || 0.2;
        pg.gain.setValueAtTime(w, now);
        pg.gain.exponentialRampToValueAtTime(0.0001, now + duration * (1 - i * 0.12));
        osc.connect(pg);
        pg.connect(voice);
        osc.start(now);
        osc.stop(now + duration + 0.15);
      });

      // 丝带/拨片接触的短促噪声瞬态
      this._tick(now, strength, padded, bright);
    }

    _tick(now, strength, padded, bright) {
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * 0.035);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = padded ? 900 : 1800 + bright * 2600;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.value = 0.05 * strength * (padded ? 0.4 : 1);
      src.connect(bp); bp.connect(g); g.connect(this.master);
      src.start(now);
    }
  }

  root.WCPAudio = { ChimeAudio };
})(typeof globalThis !== 'undefined' ? globalThis : this);
