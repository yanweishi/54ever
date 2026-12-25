// +54ever · 天桥送别 · 友谊地久天长
// One rotation of the pinned cylinder plays a full verse and refrain.
// The caller supplies quarter-note position. Ringing time is independent of tempo.
(() => {
  'use strict';

  // F major. Each character is one eighth-note slot. A dot lets the tine ring.
  // The pickup occupies the last beat of the cylinder, so the seam is silent-free.
  const notes = { C: 72, D: 74, F: 77, G: 79, A: 81, c: 84, d: 86 };
  const tune = [
    'F..FF.A.', 'G..FG.AG', 'F..FA.c.', 'd.....d.',
    'c..AA.F.', 'G..FG.AG', 'F..DD.C.', 'F.....d.',
    'c..AA.F.', 'G..FG.d.', 'c..AA.c.', 'd.....d.',
    'c..AA.F.', 'G..FG.AG', 'F..DD.C.', 'F.....C.'
  ].join('');

  // Use the very same pickup as the crank. A press plays one melody onset,
  // skipping sustain slots but keeping repeated notes as separate strikes.
  const pinAt = slot => (slot + tune.length - 2) % tune.length;
  const vocalLine = Array.from(tune, (_,i) => notes[tune[pinAt(i)]]).filter(Boolean);

  // Lower row of pins, in MIDI pitches. The softest notes fill the spaces
  // between beats so the little mechanism still answers when turned slowly.
  const harmony = [
    [53, 60, 69,  0, 65, 60,  0, 69],
    [55, 62, 70,  0, 60, 64,  0,  0],
    [57, 60, 65,  0, 69, 60, 70, 65],
    [58, 65, 70, 74, 72, 65, 67, 70],
    [57, 60, 65,  0, 69, 65,  0, 60],
    [55, 62, 70,  0, 57, 61,  0,  0],
    [62, 65, 69,  0, 58, 65, 60, 64],
    [53, 60, 69, 72, 65, 60, 67, 70],

    [53, 60, 65,  0, 57, 64,  0, 60],
    [55, 62, 70,  0, 60, 67, 70, 64],
    [57, 65, 72,  0, 60, 65, 70, 69],
    [58, 65, 70, 74, 77, 72, 67, 70],
    [57, 60, 65,  0, 69, 65,  0, 60],
    [55, 62, 70,  0, 57, 61,  0,  0],
    [58, 65, 69,  0, 55, 62, 60, 64],
    [53, 60, 65, 69, 72, 65,  0,  0]
  ].flat();

  // Each steel tine is synthesized once, on first use. A short inharmonic
  // attack gives way to a softly beating fundamental in the wooden case.
  function makeTine(ctx, pitch) {
    const hz = 440 * Math.pow(2, (pitch - 69) / 12);
    const rate = 24000;
    const sustain = 0.37 * Math.pow(540 / hz, 0.22);
    const length = Math.ceil(rate * sustain * 7);
    const dry = new Float32Array(length);
    const modes = [
      // frequency ratio, strength, 1/e decay in seconds
      [1,      0.80, sustain],
      [1.0023, 0.20, sustain * 0.86],
      [2.006,  0.22, 0.15],
      [3.02,   0.08, 0.075],
      [5.91,   0.10, 0.049],
      [8.78,   0.04, 0.022]
    ];
    for (const [ratio, strength, decay] of modes) {
      const step = 2 * Math.PI * ratio * hz / rate;
      const factor = Math.exp(-1 / (rate * decay));
      const end = Math.min(length, Math.ceil(rate * decay * 7));
      let amp = strength;
      for (let i = 0; i < end; i++) {
        dry[i] += amp * Math.sin(i * step);
        amp *= factor;
      }
    }
    // Sub-millisecond softened attack and the tiny mechanical sound of release.
    let seed = pitch;
    for (let i = 0; i < 360; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      dry[i] = dry[i] * Math.min(1, i / 23) +
        0.045 * (seed / 2147483648 - 1) * Math.exp(-i / 78);
    }
    for (let i = 0; i < 120; i++) dry[length - i - 1] *= i / 120;

    // Widely spaced, quiet, unequal reflections. No convolution, effects
    // process or timing loop stays alive once the handle has come to rest.
    const buffer = ctx.createBuffer(2, length + Math.ceil(rate * 0.28), rate);
    const pan = (pitch - 71) * 0.008;
    const taps = [[17, 37, 72, 113, 173, 239], [23, 49, 81, 131, 191, 263]];
    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      const level = 1 + (ch ? pan : -pan);
      for (let i = 0; i < length; i++) out[i] = dry[i] * level;
      taps[ch].forEach((ms, k) => {
        const offset = Math.round(rate * ms / 1000);
        const gain = 0.071 * Math.pow(-0.76, k);
        for (let i = 0; i < length; i++) out[i + offset] += dry[i] * gain;
      });
    }
    return buffer;
  }

  class FarewellMusic {
    constructor(onReady = () => {}) {
      this.lengthBeats = tune.length / 2;
      this.ctx = null;
      this.muted = false;
      this.buffers = new Map();
      this.voices = new Map();
      this.onReady = onReady;
      this.pendingPin = null;
      this.pendingChorus = null;
      this.singing = null;
      this.playbackSession = null;
    }

    // Run synchronously inside the gesture. A touch may be authorised only
    // on release, even if an earlier resume() is still pending.
    unlock() {
      if (this.muted) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Web Audio unavailable');
      // Request music playback for this page only, never alter device volume.
      try {
        const session = navigator.audioSession;
        if (session && session.type === 'auto') {
          session.type = 'playback';
          this.playbackSession = session;
        }
      } catch { /* Optional on older browsers and embedded webviews. */ }
      if (!this.ctx || this.ctx.state === 'closed') {
        try { this.ctx = new Audio({latencyHint: 'interactive'}); }
        catch { this.ctx = new Audio(); }
        this.buffers.clear();
        this.voices.clear();
        this.singing = null;
        this.ctx.onstatechange = () => this._ready();
      }
      if (this.ctx.state === 'running') return this._ready();
      return Promise.resolve(this.ctx.resume()).then(() => this._ready());
    }

    _ready() {
      if (this.ctx.state !== 'running' || this.muted) return;
      this.onReady();
      const pin = this.pendingPin;
      this.pendingPin = null;
      if (pin !== null) {
        if(typeof pin==='object')this._strike(pin.pin,0,pin.score);
        else this._strike(pin,0);
      }
      if (this.pendingChorus !== null) this.chorus(this.pendingChorus);
    }

    // Notes are pre-tuned offline so the syllable stays the same length.
    // A deferred mobile unlock must replay the requested note, including #0.
    chorus(index) {
      if (this.muted) return;
      if (!this.ctx || this.ctx.state !== 'running') {
        this.pendingChorus = index;
        return;
      }
      this.pendingChorus = null;
      const ctx = this.ctx, now = ctx.currentTime;
      const pitch = vocalLine[index % vocalLine.length];
      const key = 'voice-' + pitch;
      if (!this.buffers.has(key)) {
        const pcm = window.stationVoice;
        const samples = pcm.notes[pitch];
        const buffer = ctx.createBuffer(1, samples.length, pcm.rate);
        buffer.getChannelData(0).set(samples);
        this.buffers.set(key,buffer);
      }
      // Dampen only the old syllable on quick taps, even across pitch changes.
      if (this.singing) {
        this.voices.get(this.singing).gain.setTargetAtTime(0, now, .009);
        this.singing.stop(now + .045);
      }
      this.singing = this._start(this.buffers.get(key),.91,now);
    }

    _pluck(pitch, level, when) {
      const ctx = this.ctx;
      if (!this.buffers.has(pitch)) this.buffers.set(pitch, makeTine(ctx, pitch));
      this._start(this.buffers.get(pitch),level,when);
    }

    _start(buffer,level,when) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.value = level;
      src.connect(gain);
      gain.connect(ctx.destination);
      this.voices.set(src, gain);
      src.onended = () => {
        if (this.singing === src) this.singing = null;
        src.disconnect();
        gain.disconnect();
        this.voices.delete(src);
      };
      src.start(when);
      return src;
    }

    // Across the two campus scenes use half-open score ranges. In particular
    // the pickup at 180° belongs to the first turn after the photograph.
    campusAdvance(from,to,score) {
      if(this.muted || to<=from)return;
      const end=Math.ceil(to*2-1e-8);
      for(let i=Math.ceil(from*2-1e-8);i<end;i++){
        const pin=score?i:pinAt(i);
        if(!this.ctx || this.ctx.state!=='running'){
          this.pendingPin={pin,score};continue;
        }
        this.pendingPin=null;
        this._strike(pin,(i/2-from)/(to-from),score);
      }
    }

    // Use actual crank-event timestamps, including samples coalesced by
    // the browser. Interpolate each crossing on the AudioContext clock,
    // rather than squeezing a whole frame of movement into a fixed 12 ms.
    steadyAdvance(from,to,score,stamp=performance.now(),begin){
      if(this.muted||!(to>from))return;
      const ctx=this.ctx;
      if(!ctx||ctx.state!=='running'){
        this.wheelClock=null;
        return this.campusAdvance(from,to,score);
      }
      const now=ctx.currentTime,prev=this.wheelClock;
      const dt=prev?(stamp-prev.stamp)/1000:0;
      const reset=!prev||from===0||prev.beat!==from||dt<0||dt>.17||now-prev.now>.2;
      const clock=reset?{time:now,stamp,beat:to,now}:prev;
      // A coalesced pointer sample may be delivered several frames late.
      // Anchor to its capture time, not the delivery time of the batch.
      const age=(performance.now()-stamp)/1000;
      const sample=now-(age>0&&age<.2?age:0);
      const projected=reset?sample:clock.time+dt;
      // Gently track clock drift without imprinting display-frame jitter.
      const time=projected+Math.max(-.002,Math.min(.002,(sample-projected)*.04));
      // Account for the first slice of motion, but never include time
      // spent simply holding the handle before starting to turn it.
      const elapsed=(stamp-begin)/1000;
      const start=reset?sample-(elapsed>0&&elapsed<.06?elapsed:0):clock.time;
      for(let i=Math.ceil(from*2-1e-8);i<Math.ceil(to*2-1e-8);i++){
        const u=Math.max(0,Math.min(1,(i*.5-from)/(to-from)));
        const crossing=start+u*(time-start);
        this.pendingPin=null;
        this._strike(i,u,score,Math.max(now+.002,crossing+.065));
      }
      this.wheelClock={time,stamp,beat:to,now};
    }

    shutter(){
      if(this.muted||!this.ctx)return;
      const ctx=this.ctx, rate=ctx.sampleRate;
      const sample=ctx.createBuffer(1,Math.round(rate*.58),rate);
      const out=sample.getChannelData(0);
      let last=0;
      for(let i=0;i<out.length;i++){
        const t=i/rate,noise=Math.random()*2-1;
        const pulse=(at,decay)=>t<at?0:Math.exp(-(t-at)*decay);
        const clicks=pulse(0,92)+.4*pulse(.023,135)+.9*pulse(.088,58)+.3*pulse(.128,140);
        last=.52*last+.48*noise;
        out[i]=(.93*last+.25*Math.sin(1390*t))*clicks+
          .22*noise*pulse(.03,24)+.082*Math.sin(6.283*t*(1780+1780*t))*pulse(.05,9);
      }
      this._start(sample,.78,ctx.currentTime);
    }

    advance(oldBeats, newBeats) {
      if (this.muted || !(newBeats > oldBeats) ||
          !Number.isFinite(newBeats) || oldBeats < 0) return;
      const first = oldBeats === 0 ? 0 : Math.floor(oldBeats * 2) + 1;
      const last = Math.floor(newBeats * 2);
      // A jump after the tab was suspended must not dump a backlog of notes.
      for (let step = Math.max(first, last - 1); step <= last; step++) {
        const pin = pinAt(step);
        if (!notes[tune[pin]] && !harmony[pin]) continue;
        // Don't stack a whole drag's worth of notes on a paused audio clock.
        // Offline renderers intentionally schedule all notes before starting.
        if (!this.ctx || (this.ctx.state && this.ctx.state !== 'running' && !this.ctx.startRendering)) {
          this.pendingPin = pin;
          continue;
        }
        this.pendingPin = null;
        const fraction = Math.max(0, (step / 2 - oldBeats) / (newBeats - oldBeats));
        this._strike(pin, fraction);
      }
    }

    _strike(pin, fraction,score,scheduledAt) {
      const lead = score?score.melody[pin]:notes[tune[pin]], low = score?score.harmony[pin]:harmony[pin];
      const bar=score?.barSlots||(score?6:8);
      const when = scheduledAt ?? (this.ctx.currentTime + 0.003 + fraction * 0.012);
      if (lead) {
        const accent = pin % bar === 0 ? 1.09 : pin % 2 ? 0.83 : 1;
        this._pluck(lead, (0.267 - (lead - 72) * 0.0038) * accent, when);
      }
      if (low) {
        const level = pin % bar === 0 ? 0.112 : pin % 2 ? 0.048 : 0.077;
        this._pluck(low, level, when + (lead ? 0.008 : 0));
      }
    }

    mute(quiet) {
      this.muted = Boolean(quiet);
      if (this.muted) this.reset();
    }

    reset() {
      this.wheelClock = null;
      this.pendingPin = null;
      this.pendingChorus = null;
      this.singing = null;
      if (this.playbackSession) {
        try { this.playbackSession.type = 'auto'; } catch {}
        this.playbackSession = null;
      }
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      for (const [src, gain] of this.voices) {
        gain.gain.setTargetAtTime(0, now, 0.006);
        src.stop(now + 0.043);
      }
      this.voices.clear();
    }
  }
  window.FarewellMusic = FarewellMusic;
})();
