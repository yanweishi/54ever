// +54ever · 一教 · classroom Foley and closing cylinder
(() => {
  'use strict';

  // Going Home — Kenny G and Walter Afanasieff. A short music-box setting in G.
  // The tune leads into the high refrain. Small passing notes stand in for
  // the saxophone bends, and the last tonic rings out as the door closes.
  const pins = {
    g:67, a:69, b:71, C:72, D:74, E:76, F:78, G:79, A:81, B:83, '.':0
  };
  const bars = [
    'abD.....', 'abD....D', 'E....bga', '........',
    'EFGFG..b', 'EFGFG..b', 'EFGFG..B', 'A.GF...b',
    'EFGFG...', 'EFGFEDba', 'g.EDEbga', 'b......b',
    'EFGFG...', 'EFGFEDba', 'gEDCbab.', 'g.......'
  ];
  // Eighth-note positions for the same tines as the bridge and campus.
  // Keep the bass below the melody and leave air between the treble notes.
  const harmony = [
    [55, 0,62,67,71,67,62,57], [55, 0,59,62,69,62,59, 0],
    [48,55,60,64,67, 0,55, 0], [50,57,62,67,66,64,62,57],
    [52, 0,59, 0,64,67,64, 0], [50,57,59, 0,64,67,64, 0],
    [49, 0,55, 0,59,64,59, 0], [51,59, 0,63,66,69,66,63],
    [52, 0,59, 0,64,67,59,55], [45, 0,52, 0,55, 0,60, 0],
    [50,57,62, 0,66, 0,57, 0], [55,62,67,71,69,67,62, 0],
    [52, 0,59, 0,64,67,64,59], [45, 0,52, 0,55, 0,60, 0],
    [50, 0,57, 0,62, 0,66,57], [55,59,62,67,71,74,79, 0]
  ].flat();
  window.HomeScore = {
    beats: bars.length * 4, barSlots: 8,
    melody: Array.from(bars.join(''), p => pins[p]), harmony
  };

  // Short effects at 24 kHz, generated once in memory. Like the music box,
  // they play through FarewellMusic so muting or leaving the scene stops them.
  const rate = 24000;
  const tau = Math.PI * 2;
  function generator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    };
  }

  function room(ctx, dry, level, release) {
    const length = dry.length;
    const buffer = ctx.createBuffer(2, length, rate);
    let energy = 0;
    for (const s of dry) energy += s * s;
    const gain = level * Math.sqrt(length / Math.max(energy, 1e-6));
    const tail = Math.round(release * rate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      out.set(dry);
      const delays = ch ? [15, 22, 49, 82, 119, 159] : [11, 28, 42, 66, 103, 167];
      delays.forEach((ms, k) => {
        const offset = Math.round(ms * rate / 1000);
        const amount = 0.17 * Math.pow(-0.78, k);
        for (let i = offset; i < length; i++) out[i] += amount * dry[i - offset];
      });
      for (let i = 0; i < length; i++) {
        out[i] = .83 * Math.tanh(out[i] * gain / .83)
          * Math.min(1, i / 12, (length - 1 - i) / tail);
      }
    }
    return buffer;
  }

  function schoolBell(ctx) {
    // A vibrating armature repeatedly strikes the same metal bowl. Frequencies
    // approximate the measured partials of the bell in the classroom clip.
    const modes = [
      // Hz, weight, 1/e seconds
      [438, .14, .045], [858, .12, .065],
      [1503, .22, .076], [1516, .17, .062],
      [2597, .24, .093], [2555, .2, .048], [2629, .17, .065],
      [3844, .39, .097], [3820, .25, .076], [3880, .14, .058],
      [5256, .41, .12], [5238, .36, .077], [5248, .32, .076],
      [6022, .18, .025], [6814, .21, .065], [6847, .24, .048]
    ];
    const rand = generator(1218);
    const dry = new Float32Array(rate * 3);
    const hits = new Float32Array(dry.length);
    for (let t = 0; t < 2.86; t += .055 + .009 * rand() + .02 * Math.exp(-7 * t)) {
      const start = Math.round(t * rate);
      const force = .87 + .18 * rand();
      hits[start] = force;
      // Tiny contact bounce, case rattle and mechanical clack.
      hits[start + 71] = force * (.3 + .15 * rand());
      hits[start + 359] = force * (.15 + .15 * rand());
      for (let j = 0; j < 530; j++) {
        dry[start + j] += force * (.64 * rand() + .27 * Math.sin(j * .066))
          * Math.exp(-j / 117);
      }
    }
    for (const [hz, weight, decay] of modes) {
      const theta = tau * hz / rate;
      const r = Math.exp(-1 / (rate * decay));
      const a = 2 * r * Math.cos(theta), b = -r * r;
      const drive = weight * Math.sin(theta);
      let last = 0, prev = 0;
      for (let i = 0; i < dry.length; i++) {
        const x = a * last + b * prev + (hits[i] ? drive * hits[i] * (1 + .34 * rand()) : 0);
        dry[i] += x;
        prev = last;
        last = x;
      }
    }
    // A hard-walled stairwell gives each hit a short, diffuse tail. This
    // also keeps the distant school bell distinct from the close guitar.
    const hall = new Float32Array(dry.length);
    for (const delay of [317, 373, 523, 809, 941, 1049, 1277]) {
      const field = new Float32Array(dry.length);
      const feedback = Math.exp(-delay / (rate * .156));
      for (let i = delay; i < dry.length; i++) {
        field[i] = dry[i - delay] - feedback * field[i - delay];
        hall[i] += field[i] * .35;
      }
    }
    for (let i = 0; i < dry.length; i++) {
      dry[i] = (dry[i] + hall[i]) * (.91 + .12 * Math.cos(i * tau * 1.6 / rate));
    }
    return room(ctx, dry, .064, .115);
  }

  function guitar(ctx) {
    // D major, xx0232. A pluck launches a wave down each string, starting
    // at the open D. Fractional delays keep the higher open-position notes
    // in tune when the mobile AudioContext uses a different sample rate.
    const dry = new Float32Array(Math.round(2.75 * rate));
    const rand = generator(54);
    const strings = [
      // MIDI, pick time, relative amplitude, plucking position
      [50, 0,    1,   .173], [57, .026, .8, .164],
      [62, .045, .72, .18], [66, .061, .63, .197]
    ];
    for (const [note, time, strength, where] of strings) {
      const hz = 440 * Math.pow(2, (note - 69) / 12);
      const d = rate / hz - .5;
      const whole = Math.floor(d), frac = d - whole;
      const start = Math.round(time * rate);
      const voice = new Float32Array(dry.length - start);
      const pluck = Math.round(where * whole);
      let low = 0;
      for (let i = 0; i < whole; i++) {
        // Displaced triangular string plus the pick brushing the winding.
        const p = i < pluck ? i / pluck : (whole - i) / (whole - pluck);
        low = .61 * low + .39 * rand();
        voice[i] = p - .5 + .5 * low;
      }
      let previous = 0;
      const loss = Math.exp(-1 / (.62 * hz));
      for (let i = 0; i < voice.length; i++) {
        if (i >= whole) {
          const left = i - whole;
          const end = (1 - frac) * voice[left] + frac * (voice[left - 1] || 0);
          voice[i] = loss * .5 * (previous + end);
          previous = end;
        }
        const pick = i < 725 ? rand() * .16 * Math.exp(-i / 114) : 0;
        dry[i + start] += strength * (voice[i] + pick) * Math.min(1, i / 19);
      }
    }
    // Suppress any residual zero-frequency energy, add short body resonances.
    let dc = 0;
    for (let i = 0; i < dry.length; i++) {
      dc += .02 * (dry[i] - dc);
      dry[i] -= dc;
    }
    for (const [hz, k] of [[103, .006], [209, .009], [417, .007]]) {
      const r = .994;
      const a = 2 * r * Math.cos(tau * hz / rate);
      let prev = 0, last = 0;
      for (let i = 0; i < dry.length; i++) {
        const next = a * last - r * r * prev + k * (dry[i] - (dry[i - 1] || 0));
        dry[i] += next;
        prev = last;
        last = next;
      }
    }
    return room(ctx, dry, .058, .17);
  }

  const effects = new WeakMap();
  function play(audio, render) {
    if (!audio || audio.muted || !audio.ctx || audio.ctx.state === 'closed') return;
    const ctx = audio.ctx;
    if (!effects.has(ctx)) effects.set(ctx, new Map());
    const samples = effects.get(ctx);
    if (!samples.has(render)) samples.set(render, render(ctx));
    return audio._start(samples.get(render), 1, ctx.currentTime);
  }
  // A single, simultaneous voicing for the current blank. No automatic
  // playback of the progression, even when a card is held or a key repeats.
  const voicings = {
    D:[62,66,69], '#Fm':[54,57,61], G:[55,59,62], A:[57,61,64],
    Bm:[59,62,66], Em:[52,55,59], '#Gø':[56,59,62,66]
  };
  function hint(audio,symbol){
    const keys=voicings[symbol];
    if(!keys||audio?.muted||!audio?.ctx||audio.ctx.state!=='running')return;
    const at=audio.ctx.currentTime+.015;
    for(const pitch of keys)audio._pluck(pitch,.22/Math.sqrt(keys.length),at);
  }
  window.ClassAudio = {
    hint,
    bell: audio => play(audio, schoolBell),
    chord: audio => play(audio, guitar)
  };
})();
