(() => {
  'use strict';

  const studioMode = new URLSearchParams(location.search).has('studioRenderer');
  const mobileQuery = window.matchMedia('(max-width: 820px), (max-width: 1100px) and (max-height: 500px)');
  if (studioMode || mobileQuery.matches) return;

  const $ = (s) => document.querySelector(s);
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const ICONS = {
    gamepad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><path d="M8 10v4m-2-2h4"/><circle cx="15.5" cy="10.8" r="1" fill="currentColor" stroke="none"/><circle cx="17.8" cy="13.2" r="1" fill="currentColor" stroke="none"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6m0-6 6 6"/></svg>',
    musicOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    musicOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="m3 3 18 18"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7"/></svg>'
  };

  const CAT_COLORS = {
    all: '#1a6b2a',
    base: '#cc1515',
    orto: '#2e7d32',
    salumi: '#b83227',
    formaggi: '#c28418',
    mare: '#1e6f8c',
    extra: '#6a7d28'
  };

  function safeStorageGet(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  }

  /* -----------------------------------------------------------
   * Module A: Offline Web Audio Engine — 6/8 Soundtrack + Punchy Layered SFX (v10)
   * ----------------------------------------------------------- */
  function createAudioEngine() {
    const BASE_SFX_GAIN = 1.0;
    const BASE_MUSIC_GAIN = 0.65;
    const DUCK_MUSIC_GAIN = 0.26;
    const MOOD_BPM = { classic: 124, saturday: 138, urgent: 152 };
    const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    let ctx = null;
    let masterComp = null;
    let masterTone = null;
    let analyser = null;
    let analyserBuf = null;
    let sfxGain = null;
    let musicGain = null;
    let noiseBuffer = null;

    let enabled = safeStorageGet('pulcinella-banco-audio', 'on') !== 'off';
    let musicEnabled = safeStorageGet('pulcinella-banco-music', 'on') !== 'off';

    let musicPlaying = false;
    let musicMood = 'classic';
    let musicTimer = 0;
    let musicStep = 0;
    let nextNoteTime = 0;
    let duckTimer = 0;
    let duckTarget = BASE_MUSIC_GAIN;
    let peakRms = 0;
    let sampleTimer = 0;

    let ovenCrackleTimer = 0;
    let ovenRumbleOsc = null;
    let ovenRumbleGain = null;

    function measurePeak() {
      if (!analyser || !analyserBuf || !ctx || ctx.state !== 'running') return 0;
      try {
        analyser.getFloatTimeDomainData(analyserBuf);
        let sum = 0;
        for (let i = 0; i < analyserBuf.length; i++) sum += analyserBuf[i] * analyserBuf[i];
        const rms = Math.sqrt(sum / analyserBuf.length);
        if (rms > peakRms) peakRms = rms;
        return rms;
      } catch {
        return 0;
      }
    }

    function ensureContext() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        try {
          ctx = new AC();
          masterComp = ctx.createDynamicsCompressor();
          masterComp.threshold.setValueAtTime(-6, ctx.currentTime);
          masterComp.knee.setValueAtTime(8, ctx.currentTime);
          masterComp.ratio.setValueAtTime(8, ctx.currentTime);
          masterComp.attack.setValueAtTime(0.003, ctx.currentTime);
          masterComp.release.setValueAtTime(0.12, ctx.currentTime);

          masterTone = ctx.createBiquadFilter();
          masterTone.type = 'lowpass';
          masterTone.frequency.setValueAtTime(6800, ctx.currentTime);
          masterTone.Q.setValueAtTime(0.65, ctx.currentTime);

          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyserBuf = new Float32Array(analyser.fftSize);

          sfxGain = ctx.createGain();
          sfxGain.gain.setValueAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime);

          musicGain = ctx.createGain();
          musicGain.gain.setValueAtTime(musicEnabled && musicPlaying ? duckTarget : 0, ctx.currentTime);

          sfxGain.connect(masterTone);
          musicGain.connect(masterTone);
          masterTone.connect(masterComp);
          masterComp.connect(analyser);
          analyser.connect(ctx.destination);

          const len = Math.max(1, Math.floor(ctx.sampleRate * 0.6));
          noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
          const data = noiseBuffer.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

          sampleTimer = setInterval(measurePeak, 80);
        } catch {
          return null;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (musicPlaying && musicEnabled && ctx) {
            nextNoteTime = ctx.currentTime + 0.03;
            applyMusicGain(duckTarget);
            musicScheduler();
          }
          if (sfxGain && ctx) {
            sfxGain.gain.setTargetAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime, 0.02);
          }
        }).catch(() => {});
      }
      return ctx;
    }

    // Global capture unlock listeners so any user gesture reliably resumes AudioContext
    const unlockGesture = () => {
      if (!ctx && !musicPlaying && !enabled) return;
      ensureContext();
    };
    ['pointerdown', 'keydown', 'click'].forEach((ev) => {
      window.addEventListener(ev, unlockGesture, { capture: true, passive: true });
    });

    function destSfx(c) { return sfxGain || c.destination; }
    function destMusic(c) { return musicGain || c.destination; }

    function playNoiseBurst({
      duration = 0.08, freq = 1800, endFreq = null, q = 1.2, gain = 0.14,
      type = 'bandpass', delay = 0, target = 'sfx'
    } = {}) {
      if (target === 'sfx' && !enabled) return;
      const c = ensureContext();
      if (!c || !noiseBuffer) return;
      const now = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(Math.max(60, freq), now);
      if (endFreq !== null) filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), now + duration);
      filter.Q.setValueAtTime(q, now);
      const amp = c.createGain();
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.007, duration * 0.2));
      amp.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      src.connect(filter).connect(amp).connect(target === 'music' ? destMusic(c) : destSfx(c));
      src.start(now);
      src.stop(now + duration + 0.02);
    }

    function playTone({
      startFreq = 440, endFreq = startFreq, duration = 0.14, gain = 0.18,
      type = 'sine', delay = 0, attack = 0.008, filterFreq = null, target = 'sfx'
    } = {}) {
      if (target === 'sfx' && !enabled) return;
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const amp = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(30, startFreq), now);
      if (endFreq !== startFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.35));
      amp.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      if (filterFreq) {
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(filterFreq, now);
        lp.frequency.exponentialRampToValueAtTime(Math.max(260, filterFreq * 0.32), now + duration);
        osc.connect(lp).connect(amp).connect(target === 'music' ? destMusic(c) : destSfx(c));
      } else {
        osc.connect(amp).connect(target === 'music' ? destMusic(c) : destSfx(c));
      }
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    /* 8-bar 6/8 Tarantella / Trattoria loop in F major (bass transposed +12 semitones for laptop speakers) */
    const bars = [
      { root: 53, fifth: 60, chord: [65, 69, 72] }, // F (F3/C4)
      { root: 53, fifth: 60, chord: [65, 69, 72] }, // F
      { root: 48, fifth: 55, chord: [64, 67, 70] }, // C7 (C3/G3)
      { root: 53, fifth: 60, chord: [65, 69, 72] }, // F
      { root: 50, fifth: 57, chord: [65, 69, 74] }, // Dm (D3/A3)
      { root: 55, fifth: 50, chord: [67, 70, 74] }, // Gm (G3/D3)
      { root: 48, fifth: 55, chord: [64, 67, 70] }, // C7
      { root: 53, fifth: 60, chord: [65, 69, 72] }  // F
    ];
    // 48 bouncy mandolin melody MIDI notes (0 = rest)
    const melody = [
      72, 74, 77, 81, 0, 79,   // Bar 1 (F)
      77, 0, 72, 74, 72, 69,   // Bar 2 (F)
      70, 72, 74, 76, 0, 79,   // Bar 3 (C7)
      77, 0, 72, 77, 0, 0,     // Bar 4 (F)
      81, 79, 77, 74, 0, 77,   // Bar 5 (Dm)
      79, 77, 74, 70, 0, 74,   // Bar 6 (Gm)
      76, 74, 72, 70, 67, 72,  // Bar 7 (C7)
      77, 0, 72, 69, 65, 0     // Bar 8 (F)
    ];

    function scheduleMusicStep(stepIdx, time) {
      const c = ensureContext();
      if (!c) return;
      const delay = Math.max(0, time - c.currentTime);
      const barIdx = Math.floor(stepIdx / 6) % bars.length;
      const inBar = stepIdx % 6;
      const bar = bars[barIdx];
      const bpm = MOOD_BPM[musicMood] || 124;
      const eighth = 60 / (bpm * 3);

      // Upright Bass audible on desktop/laptop speakers (130-196 Hz)
      if (inBar === 0 || inBar === 3) {
        const bassHz = midiToHz(inBar === 0 ? bar.root : bar.fifth);
        playTone({ startFreq: bassHz, endFreq: bassHz * 0.992, duration: eighth * 2.0, gain: 0.26, type: 'sine', delay, attack: 0.01, target: 'music' });
        playTone({ startFreq: bassHz * 2, endFreq: bassHz * 1.98, duration: eighth * 0.95, gain: 0.08, type: 'triangle', delay, attack: 0.008, filterFreq: 1200, target: 'music' });
      }

      // Warm Accordion/Organ off-beat bounce
      if (inBar === 1 || inBar === 2 || inBar === 4 || inBar === 5) {
        const chordGain = inBar === 2 || inBar === 5 ? 0.095 : 0.075;
        for (const n of bar.chord) {
          playTone({ startFreq: midiToHz(n), duration: eighth * 0.85, gain: chordGain, type: 'triangle', delay, attack: 0.008, filterFreq: 1850, target: 'music' });
        }
      }

      // Mandolin/Pluck Lead
      const note = melody[stepIdx % melody.length];
      if (note > 0) {
        const hz = midiToHz(note);
        playTone({ startFreq: hz, duration: eighth * 1.4, gain: 0.22, type: 'triangle', delay, attack: 0.004, filterFreq: 3200, target: 'music' });
        playTone({ startFreq: hz, duration: eighth * 0.72, gain: 0.08, type: 'sawtooth', delay, attack: 0.004, filterFreq: 3200, target: 'music' });
      }

      // Crisp Tamburello / Shaker pulse
      const strong = inBar === 0 || inBar === 3;
      playNoiseBurst({
        duration: strong ? 0.055 : 0.036,
        freq: strong ? 4400 : 5200,
        q: strong ? 1.8 : 2.6,
        gain: strong ? (musicMood === 'urgent' ? 0.17 : 0.13) : 0.08,
        type: 'highpass',
        delay,
        target: 'music'
      });

      // Wood-rim accent in urgent mood
      if (musicMood === 'urgent' && strong) {
        playTone({ startFreq: inBar === 0 ? 780 : 620, endFreq: 390, duration: 0.038, gain: 0.14, type: 'triangle', delay, attack: 0.003, target: 'music' });
      }
    }

    function musicScheduler() {
      if (!musicPlaying || !musicEnabled) return;
      const c = ensureContext();
      if (!c) return;
      const bpm = MOOD_BPM[musicMood] || 124;
      const eighth = 60 / (bpm * 3);
      if (nextNoteTime < c.currentTime - 0.1) nextNoteTime = c.currentTime + 0.03;
      while (nextNoteTime < c.currentTime + 0.14) {
        scheduleMusicStep(musicStep, nextNoteTime);
        nextNoteTime += eighth;
        musicStep = (musicStep + 1) % melody.length;
      }
    }

    function applyMusicGain(level) {
      duckTarget = level;
      if (!ctx || !musicGain) return;
      try {
        musicGain.gain.cancelScheduledValues(ctx.currentTime);
        musicGain.gain.setTargetAtTime(musicEnabled && musicPlaying ? level : 0, ctx.currentTime, 0.04);
      } catch { /* ignore */ }
    }

    function duckMusic(level = DUCK_MUSIC_GAIN, holdMs = 0) {
      clearTimeout(duckTimer);
      applyMusicGain(level);
      if (holdMs > 0) {
        duckTimer = setTimeout(() => {
          applyMusicGain(BASE_MUSIC_GAIN);
        }, holdMs);
      }
    }

    function startMusic(mood = 'classic') {
      musicMood = MOOD_BPM[mood] ? mood : 'classic';
      if (!musicEnabled) {
        musicPlaying = false;
        return;
      }
      musicPlaying = true;
      musicStep = 0;
      const c = ensureContext();
      if (c) nextNoteTime = c.currentTime + 0.025;
      clearInterval(musicTimer);
      applyMusicGain(BASE_MUSIC_GAIN);
      musicScheduler(); // Schedule immediately without waiting 55ms
      musicTimer = setInterval(musicScheduler, 45);
    }

    function stopMusic() {
      musicPlaying = false;
      clearInterval(musicTimer);
      musicTimer = 0;
      clearTimeout(duckTimer);
      duckTimer = 0;
      applyMusicGain(0);
    }

    function setMusicMood(mood) {
      if (!MOOD_BPM[mood]) return;
      musicMood = mood;
    }

    function stopOvenCrackle() {
      clearInterval(ovenCrackleTimer);
      ovenCrackleTimer = 0;
      if (ovenRumbleOsc) {
        try {
          if (ovenRumbleGain && ctx) ovenRumbleGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
          ovenRumbleOsc.stop((ctx?.currentTime || 0) + 0.16);
        } catch { /* ignore */ }
        ovenRumbleOsc = null;
        ovenRumbleGain = null;
      }
    }

    function startOvenCrackle() {
      stopOvenCrackle();
      if (!enabled) return;
      const c = ensureContext();
      if (!c) return;
      try {
        ovenRumbleOsc = c.createOscillator();
        ovenRumbleOsc.type = 'triangle';
        ovenRumbleOsc.frequency.setValueAtTime(78, c.currentTime);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(220, c.currentTime);
        ovenRumbleGain = c.createGain();
        ovenRumbleGain.gain.setValueAtTime(0.0001, c.currentTime);
        ovenRumbleGain.gain.setTargetAtTime(0.16, c.currentTime, 0.1);
        ovenRumbleOsc.connect(lp).connect(ovenRumbleGain).connect(destSfx(c));
        ovenRumbleOsc.start();
      } catch { /* ignore */ }
      ovenCrackleTimer = setInterval(() => {
        if (!enabled) return;
        playNoiseBurst({
          duration: 0.02 + Math.random() * 0.032,
          freq: 1900 + Math.random() * 2900,
          q: 3.0,
          gain: 0.055 + Math.random() * 0.035,
          type: 'bandpass'
        });
      }, 145);
    }

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

    function playVictoryFanfare(tier = 'great') {
      if (!enabled) return;
      if (tier === 'masterpiece') {
        const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
        fanfare.forEach((f, i) => {
          playTone({
            startFreq: f,
            duration: i === fanfare.length - 1 ? 0.68 : 0.18,
            gain: i >= 3 ? 0.22 : 0.19,
            type: 'sawtooth',
            filterFreq: 3200,
            delay: i * 0.068,
            attack: 0.005
          });
        });
        for (let i = 0; i < 9; i++) {
          const cf = 3100 + Math.random() * 2200;
          const d = 0.08 + i * 0.08 + Math.random() * 0.02;
          playTone({ startFreq: cf, duration: 0.14, gain: 0.11, type: 'sine', attack: 0.002, delay: d });
          playTone({ startFreq: cf * 1.5, duration: 0.08, gain: 0.06, type: 'sine', attack: 0.002, delay: d });
        }
        [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
          playTone({ startFreq: f, duration: 0.8, gain: 0.12, type: 'triangle', delay: 0.44, attack: 0.012 });
        });
      } else if (tier === 'great') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.28, gain: 0.20, type: 'triangle', delay: i * 0.075, attack: 0.005 });
        });
        [0.14, 0.26, 0.38].forEach((d, i) => {
          playTone({ startFreq: 3300 + i * 480, duration: 0.12, gain: 0.09, type: 'sine', delay: d, attack: 0.002 });
        });
      } else if (tier === 'good') {
        [392.0, 493.88, 587.33].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.3, gain: 0.18, type: 'triangle', delay: i * 0.065, attack: 0.007 });
        });
      } else {
        playTone({ startFreq: 246.94, endFreq: 233.08, duration: 0.22, gain: 0.20, type: 'sawtooth', filterFreq: 1100, delay: 0 });
        playTone({ startFreq: 220.0, endFreq: 207.65, duration: 0.22, gain: 0.20, type: 'sawtooth', filterFreq: 980, delay: 0.23 });
        playTone({ startFreq: 196.0, endFreq: 174.61, duration: 0.44, gain: 0.22, type: 'sawtooth', filterFreq: 860, delay: 0.46 });
      }
    }

    return {
      isEnabled: () => enabled,
      setEnabled(next) {
        enabled = Boolean(next);
        safeStorageSet('pulcinella-banco-audio', enabled ? 'on' : 'off');
        if (ctx && sfxGain) {
          sfxGain.gain.setTargetAtTime(enabled ? BASE_SFX_GAIN : 0, ctx.currentTime, 0.025);
        }
        if (!enabled) stopOvenCrackle();
        else playTone({ startFreq: 523.25, endFreq: 659.25, duration: 0.1, gain: 0.16 });
      },
      isMusicEnabled: () => musicEnabled,
      setMusicEnabled(next, shouldRun = false) {
        musicEnabled = Boolean(next);
        safeStorageSet('pulcinella-banco-music', musicEnabled ? 'on' : 'off');
        if (!musicEnabled) {
          stopMusic();
        } else if (shouldRun) {
          startMusic(musicMood);
        }
      },
      isMusicPlaying: () => musicPlaying && musicEnabled,
      getMusicBpm: () => (musicPlaying && musicEnabled ? (MOOD_BPM[musicMood] || 124) : 0),
      getContextState: () => (ctx ? ctx.state : 'uncreated'),
      getPeakRms: () => {
        measurePeak();
        return Number(peakRms.toFixed(4));
      },
      resetPeakRms() { peakRms = 0; },
      startMusic,
      stopMusic,
      setMusicMood,
      duckMusic,
      resetMusicDuck: () => applyMusicGain(BASE_MUSIC_GAIN),
      unlock: () => ensureContext(),
      playUiClick() {
        playTone({ startFreq: 660, endFreq: 500, duration: 0.05, gain: 0.14, type: 'triangle', attack: 0.003 });
      },
      playPaperFlip() {
        playNoiseBurst({ duration: 0.09, freq: 1800, endFreq: 4200, q: 1.4, gain: 0.18, type: 'bandpass' });
        playNoiseBurst({ duration: 0.06, freq: 3400, endFreq: 2100, q: 1.8, gain: 0.12, type: 'bandpass', delay: 0.04 });
      },
      playOrderBell() {
        playNoiseBurst({ duration: 0.08, freq: 2600, endFreq: 4100, q: 1.4, gain: 0.11 });
        [1046.5, 2093.0, 2793.8, 4186.0].forEach((f, idx) => {
          playTone({
            startFreq: f,
            duration: [0.62, 0.44, 0.30, 0.18][idx],
            gain: [0.26, 0.14, 0.085, 0.045][idx],
            type: 'sine',
            attack: 0.003,
            delay: 0.015
          });
        });
      },
      playDrop(category, id, comboStep = 0) {
        if (!enabled) return;
        const noteHz = pentatonic[comboStep % pentatonic.length];

        if (id === 'tomato') {
          playNoiseBurst({ duration: 0.16, freq: 450, endFreq: 1350, q: 1.1, gain: 0.30, type: 'bandpass' });
          playNoiseBurst({ duration: 0.1, freq: 1100, endFreq: 500, q: 1.2, gain: 0.18, type: 'bandpass', delay: 0.06 });
          playTone({ startFreq: 160, endFreq: 95, duration: 0.12, gain: 0.26, type: 'sine', attack: 0.005 });
        } else if (id === 'grana') {
          [0, 0.032, 0.064].forEach((d, i) => {
            playNoiseBurst({ duration: 0.045, freq: 3800 + i * 500, q: 2.2, gain: 0.20, delay: d });
          });
        } else if (category === 'formaggi') {
          playTone({ startFreq: 225, endFreq: 150, duration: 0.1, gain: 0.24, type: 'sine', attack: 0.006 });
          playNoiseBurst({ duration: 0.06, freq: 1400, endFreq: 900, q: 1.1, gain: 0.12, type: 'lowpass' });
        } else if (category === 'salumi') {
          playTone({ startFreq: 195, endFreq: 100, duration: 0.095, gain: 0.26, type: 'triangle', attack: 0.004 });
          playNoiseBurst({ duration: 0.045, freq: 1150, q: 1.4, gain: 0.18 });
        } else if (category === 'mare') {
          playTone({ startFreq: 310, endFreq: 560, duration: 0.085, gain: 0.22, type: 'sine', attack: 0.004 });
          playNoiseBurst({ duration: 0.075, freq: 2400, endFreq: 4200, q: 1.8, gain: 0.16, delay: 0.02 });
        } else {
          [0, 0.028, 0.056].forEach((d, i) => {
            playNoiseBurst({ duration: 0.055, freq: 2900 + i * 700, q: 1.7, gain: 0.20, delay: d });
          });
        }

        playTone({ startFreq: noteHz, duration: 0.16, gain: 0.18, type: 'sine', attack: 0.004, delay: 0.01 });
        playTone({ startFreq: noteHz * 2, duration: 0.08, gain: 0.065, type: 'triangle', attack: 0.004, delay: 0.012 });
      },
      playRemove() {
        playTone({ startFreq: 380, endFreq: 170, duration: 0.085, gain: 0.18, type: 'triangle', attack: 0.004 });
      },
      playSlice(cutIndex = 0) {
        if (!enabled) return;
        const pitch = Math.pow(1.09, Math.min(3, cutIndex));
        playNoiseBurst({ duration: 0.12, freq: 2400 * pitch, endFreq: 4600 * pitch, q: 1.8, gain: 0.26, type: 'bandpass' });
        playNoiseBurst({ duration: 0.1, freq: 3800 * pitch, endFreq: 1900 * pitch, q: 2.4, gain: 0.18, type: 'bandpass', delay: 0.05 });
        playTone({ startFreq: 1120 * pitch, endFreq: 690 * pitch, duration: 0.1, gain: 0.14, type: 'triangle', delay: 0.012 });
      },
      playOvenStart() {
        playNoiseBurst({ duration: 0.36, freq: 280, endFreq: 820, q: 0.9, gain: 0.30, type: 'lowpass' });
        playTone({ startFreq: 132, endFreq: 82, duration: 0.34, gain: 0.20, type: 'triangle' });
      },
      startOvenCrackle,
      stopOvenCrackle,
      playOvenZonePing() {
        playTone({ startFreq: 880, duration: 0.2, gain: 0.22, type: 'sine', attack: 0.003 });
        playTone({ startFreq: 1760, duration: 0.14, gain: 0.10, type: 'sine', attack: 0.003, delay: 0.015 });
      },
      playPerfectBake() {
        playNoiseBurst({ duration: 0.22, freq: 4200, endFreq: 2600, q: 1.2, gain: 0.16, type: 'highpass' });
        [523.25, 659.25, 783.99, 1046.5, 1174.66].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.38, gain: 0.18, type: 'sine', delay: i * 0.035, attack: 0.004 });
        });
      },
      playBurnt() {
        playNoiseBurst({ duration: 0.34, freq: 1800, endFreq: 420, q: 1.0, gain: 0.26, type: 'bandpass' });
        playTone({ startFreq: 210, endFreq: 110, duration: 0.34, gain: 0.22, type: 'sawtooth', filterFreq: 950 });
      },
      playBell() {
        playTone({ startFreq: 1046.5, endFreq: 1040, duration: 0.34, gain: 0.20, attack: 0.003 });
      },
      playTick(sec = 0) {
        const hi = sec % 2 === 0;
        playTone({ startFreq: hi ? 980 : 760, endFreq: hi ? 740 : 580, duration: 0.036, gain: 0.18, type: 'triangle', attack: 0.002 });
      },
      playHeartLost() {
        playTone({ startFreq: 220, endFreq: 105, duration: 0.22, gain: 0.26, type: 'triangle', attack: 0.004 });
        playTone({ startFreq: 311.13, endFreq: 261.63, duration: 0.26, gain: 0.20, type: 'sawtooth', delay: 0.09, filterFreq: 1350 });
      },
      playHeartRestore() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playTone({ startFreq: f, duration: 0.22, gain: 0.22, type: 'triangle', delay: i * 0.06, attack: 0.004 });
        });
      },
      playStarSlam(idx = 0) {
        const notes = [783.99, 987.77, 1174.66];
        const f = notes[idx % notes.length];
        playTone({ startFreq: f, duration: 0.28, gain: 0.26, type: 'sine', attack: 0.003 });
        playTone({ startFreq: f * 2, duration: 0.18, gain: 0.11, type: 'triangle', attack: 0.003, delay: 0.012 });
      },
      playVictoryFanfare,
      playOven() { this.playOvenStart(); },
      playChallengeWin() { this.playVictoryFanfare('great'); },
      playChallengeMiss() { this.playVictoryFanfare('miss'); }
    };
  }

  function start() {
    const P = window.Pulcinella;
    const Q = window.PizzaFormats;
    const stage = $('#pizza-stage');
    const canvas = $('#pizza-canvas');
    const toolbar = $('.composer-toolbar');
    const stageTools = $('.stage-tools');
    const addOrderBtn = $('#add-order');
    const pantry = $('#ingredienti');
    const recipePanel = $('#recipe-panel');
    const workspace = $('.workspace');
    const ingredientsGrid = $('#ingredients-grid');
    const pizzaWorkspace = $('.pizza-workspace');
    const pizzaPreview = $('.pizza-preview');
    if (!P || !Q || !stage || !canvas || !toolbar || !stageTools || !addOrderBtn || !workspace || !pantry || !recipePanel) return;

    const BAKE_ZONES = {
      standard: { min: 0.50, max: 0.76, rawMax: 0.34, burntMin: 0.86, label: 'Zona dorata' },
      'well-done': { min: 0.62, max: 0.84, rawMax: 0.48, burntMin: 0.92, label: 'Ben cotta' }
    };

    function todayKey() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function formatDateIt(key) {
      const [y, m, day] = String(key || todayKey()).split('-');
      return `${day}/${m}/${y}`;
    }

    function hashString(str) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }

    function mulberry32(seed) {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const audio = createAudioEngine();
    document.body.classList.add('pbg-active', 'pbg-layout-atelier');

    /* -----------------------------------------------------------
     * Symmetrical Linked Sidebars (Pizza ALWAYS dead-center)
     * ----------------------------------------------------------- */
    const widthStoreKey = 'pulcinella-banco-sidew-v8';

    function computeDefaultSideWidth(vw) {
      return Math.max(352, Math.min(490, Math.round(vw * 0.258)));
    }

    function clampSideWidth(nextW, vw = window.innerWidth) {
      const wsPad = 36;
      const gutters = 24;
      const minCenter = vw <= 1320 ? 432 : 440;
      const maxSide = Math.max(270, Math.min(600, Math.floor((vw - wsPad - gutters - minCenter) / 2)));
      return Math.max(270, Math.min(maxSide, Math.round(nextW)));
    }

    let sideWidth = (() => {
      const def = computeDefaultSideWidth(window.innerWidth);
      const raw = safeStorageGet(widthStoreKey, '');
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0
        ? clampSideWidth(parsed, window.innerWidth)
        : clampSideWidth(def, window.innerWidth);
    })();

    function applyPanelWidths() {
      workspace.style.setProperty('--pbg-side-w', `${sideWidth}px`);
    }

    function persistPanelWidths() {
      safeStorageSet(widthStoreKey, String(sideWidth));
    }

    function resetPanelWidths() {
      sideWidth = clampSideWidth(computeDefaultSideWidth(window.innerWidth), window.innerWidth);
      applyPanelWidths();
      try { localStorage.removeItem(widthStoreKey); } catch { /* ignore */ }
    }

    function makeSplitter(side) {
      const handle = el('div', `pbg-splitter pbg-splitter-${side}`);
      handle.dataset.side = side;
      handle.setAttribute('role', 'separator');
      handle.setAttribute('aria-orientation', 'vertical');
      handle.setAttribute('aria-label', side === 'left' ? 'Ridimensiona pannelli simmetricamente (lato sinistro)' : 'Ridimensiona pannelli simmetricamente (lato destro)');
      handle.tabIndex = 0;
      handle.title = 'Trascina per ridimensionare entrambi i lati · Doppio clic per ripristinare';

      let startX = 0;
      let startW = 0;
      let dragging = false;

      handle.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        dragging = true;
        startX = event.clientX;
        startW = sideWidth;
        document.body.classList.add('pbg-resizing');
        handle.classList.add('is-dragging');
        handle.setPointerCapture?.(event.pointerId);
      });

      handle.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        const dx = event.clientX - startX;
        sideWidth = side === 'left'
          ? clampSideWidth(startW + dx)
          : clampSideWidth(startW - dx);
        applyPanelWidths();
      });

      const endDrag = (event) => {
        if (!dragging) return;
        dragging = false;
        document.body.classList.remove('pbg-resizing');
        handle.classList.remove('is-dragging');
        try { handle.releasePointerCapture?.(event.pointerId); } catch { /* ignore */ }
        persistPanelWidths();
      };
      handle.addEventListener('pointerup', endDrag);
      handle.addEventListener('pointercancel', endDrag);

      handle.addEventListener('dblclick', resetPanelWidths);

      handle.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 24 : -24;
        sideWidth = side === 'left'
          ? clampSideWidth(sideWidth + delta)
          : clampSideWidth(sideWidth - delta);
        applyPanelWidths();
        persistPanelWidths();
      });

      return handle;
    }

    const hasStudioLayout = document.body.classList.contains('desktop-studio');
    if (!hasStudioLayout) {
      workspace.insertBefore(makeSplitter('left'), pizzaWorkspace);
      workspace.insertBefore(makeSplitter('right'), recipePanel);
      applyPanelWidths();
      window.addEventListener('resize', () => {
        sideWidth = clampSideWidth(sideWidth, window.innerWidth);
        applyPanelWidths();
      }, { passive: true });
    }

    /* -----------------------------------------------------------
     * Category Colors + Recipe Photo Thumbnails + Price/Cart Pops
     * ----------------------------------------------------------- */
    function tagCategories() {
      const filtersEl = $('#filters');
      if (filtersEl) {
        for (const btn of filtersEl.querySelectorAll('[data-filter]')) {
          const cat = btn.dataset.filter;
          btn.dataset.pbgCat = cat;
          if (CAT_COLORS[cat]) btn.style.setProperty('--pbg-cat', CAT_COLORS[cat]);
        }
      }
      if (ingredientsGrid) {
        for (const card of ingredientsGrid.querySelectorAll('.ingredient')) {
          const id = card.querySelector('[data-ingredient]')?.dataset.ingredient;
          const cat = id ? P.byId[id]?.category : null;
          if (cat) {
            card.dataset.pbgCat = cat;
            if (CAT_COLORS[cat]) card.style.setProperty('--pbg-cat', CAT_COLORS[cat]);
          }
        }
      }
    }
    tagCategories();
    if (ingredientsGrid) new MutationObserver(tagCategories).observe(ingredientsGrid, { childList: true });

    const recipeItems = $('#recipe-items');
    let seenRecipeIds = new Set();
    let enrichingThumbs = false;

    function enrichRecipeThumbs() {
      if (!recipeItems || enrichingThumbs) return;
      enrichingThumbs = true;
      try {
        const nextIds = new Set();
        for (const row of recipeItems.querySelectorAll('.recipe-row')) {
          const id = row.dataset.recipe || row.querySelector('[data-ingredient]')?.dataset.ingredient;
          if (id) nextIds.add(id);
          if (!hasStudioLayout && !row.querySelector('.pbg-row-thumb') && id) {
            const file = window.PULCINELLA_INGREDIENT_ICONS?.[id];
            if (file) {
              const thumb = el('img', 'pbg-row-thumb');
              thumb.src = 'assets/' + file;
              thumb.alt = '';
              thumb.setAttribute('aria-hidden', 'true');
              thumb.loading = 'lazy';
              row.insertBefore(thumb, row.firstChild);
            }
          }
          if (id && seenRecipeIds.size > 0 && !seenRecipeIds.has(id)) {
            row.classList.add('pbg-row-enter');
          }
        }
        seenRecipeIds = nextIds;
      } finally {
        enrichingThumbs = false;
      }
    }
    enrichRecipeThumbs();
    if (recipeItems) new MutationObserver(enrichRecipeThumbs).observe(recipeItems, { childList: true });

    function bindPopOnChange(selector, cls) {
      const target = $(selector);
      if (!target) return;
      let prev = target.textContent.trim();
      new MutationObserver(() => {
        const next = target.textContent.trim();
        if (next === prev) return;
        prev = next;
        target.classList.remove(cls);
        void target.offsetWidth;
        target.classList.add(cls);
      }).observe(target, { childList: true, characterData: true, subtree: true });
    }
    bindPopOnChange('#total', 'pbg-price-pop');
    bindPopOnChange('#order-count', 'pbg-badge-pop');

    /* -----------------------------------------------------------
     * FX Canvas (1:1 True-to-Scale Drops, Crumbs, Flour, Steam, Rings)
     * ----------------------------------------------------------- */
    const fxCanvas = el('canvas', 'pbg-fx-layer');
    fxCanvas.setAttribute('aria-hidden', 'true');
    stage.append(fxCanvas);
    const fxCtx = fxCanvas.getContext('2d');
    const iconCache = new Map();
    const particles = [];
    let fxRaf = 0;

    function syncFxSize() {
      const rect = fxCanvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (fxCanvas.width !== w || fxCanvas.height !== h) {
        fxCanvas.width = w;
        fxCanvas.height = h;
      }
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    syncFxSize();
    if ('ResizeObserver' in window) new ResizeObserver(syncFxSize).observe(stage);
    window.addEventListener('resize', syncFxSize, { passive: true });

    function loadIngredientIcon(id) {
      if (iconCache.has(id)) return iconCache.get(id);
      const file = window.PULCINELLA_INGREDIENT_ICONS?.[id];
      if (!file) return null;
      const img = new Image();
      img.src = 'assets/' + file;
      iconCache.set(id, img);
      return img;
    }

    function stepFx() {
      const rect = fxCanvas.getBoundingClientRect();
      fxCtx.clearRect(0, 0, rect.width, rect.height);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.age += 1 / 60;
        if (pt.age >= pt.life) continue;
        particles[alive++] = pt;
        const t = pt.age / pt.life;

        if (pt.kind === 'piece') {
          pt.vy += pt.gravity;
          pt.x += pt.vx;
          pt.y += pt.vy;
          if (pt.y > pt.groundY) {
            pt.y = pt.groundY;
            pt.vy = -Math.abs(pt.vy) * 0.34;
            pt.vx *= 0.65;
            pt.vRot *= 0.5;
          }
          pt.rot += pt.vRot;
          const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
          const shadowScale = Math.max(0.3, 1 - Math.abs(pt.groundY - pt.y) / 90);
          fxCtx.save();
          fxCtx.globalAlpha = alpha * 0.2 * shadowScale;
          fxCtx.fillStyle = '#2d1c0c';
          fxCtx.beginPath();
          fxCtx.ellipse(pt.x, pt.groundY + 5, pt.size * 0.42 * shadowScale, pt.size * 0.14 * shadowScale, 0, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();

          fxCtx.save();
          fxCtx.globalAlpha = alpha;
          fxCtx.translate(pt.x, pt.y);
          fxCtx.rotate(pt.rot);
          if (pt.img && pt.img.complete && pt.img.naturalWidth) {
            fxCtx.drawImage(pt.img, -pt.size / 2, -pt.size / 2, pt.size, pt.size);
          } else {
            fxCtx.fillStyle = pt.color;
            fxCtx.beginPath();
            fxCtx.arc(0, 0, pt.size * 0.28, 0, Math.PI * 2);
            fxCtx.fill();
          }
          fxCtx.restore();
        } else if (pt.kind === 'flour') {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vx *= 0.94;
          pt.vy *= 0.94;
          fxCtx.save();
          fxCtx.globalAlpha = Math.max(0, (1 - t) * 0.65);
          fxCtx.fillStyle = pt.color;
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, pt.size * (0.8 + t * 0.9), 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();
        } else if (pt.kind === 'steam') {
          pt.x += Math.sin(pt.age * 3.2 + pt.phase) * 0.5;
          pt.y += pt.vy;
          fxCtx.save();
          fxCtx.globalAlpha = Math.sin(t * Math.PI) * (pt.maxAlpha ?? 0.28);
          fxCtx.fillStyle = '#ffffff';
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, pt.size * (0.7 + t * 1.15), 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();
        } else if (pt.kind === 'ring') {
          const ease = 1 - Math.pow(1 - t, 3);
          fxCtx.save();
          fxCtx.globalAlpha = Math.max(0, (1 - t) * 0.45);
          fxCtx.strokeStyle = pt.color;
          fxCtx.lineWidth = Math.max(1.2, 4 * (1 - t));
          fxCtx.beginPath();
          fxCtx.arc(pt.x, pt.y, pt.startR + ease * pt.deltaR, 0, Math.PI * 2);
          fxCtx.stroke();
          fxCtx.restore();
        } else if (pt.kind === 'confetti') {
          pt.vy += pt.gravity;
          pt.vx *= 0.99;
          pt.x += pt.vx + Math.sin(pt.age * 7 + pt.phase) * pt.sway;
          pt.y += pt.vy;
          pt.rot += pt.vRot;
          pt.flip += pt.vFlip;
          const alpha = t < 0.7 ? 1 : Math.max(0, 1 - (t - 0.7) / 0.3);
          fxCtx.save();
          fxCtx.globalAlpha = alpha;
          fxCtx.translate(pt.x, pt.y);
          fxCtx.rotate(pt.rot);
          fxCtx.scale(Math.cos(pt.flip), 1);
          fxCtx.fillStyle = pt.color;
          fxCtx.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
          fxCtx.restore();
        } else if (pt.kind === 'coin') {
          pt.vy += pt.gravity;
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.flip += pt.vFlip;
          const alpha = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 0.25);
          const rx = Math.max(2, Math.abs(Math.cos(pt.flip)) * pt.r);
          fxCtx.save();
          fxCtx.globalAlpha = alpha;
          fxCtx.translate(pt.x, pt.y);
          fxCtx.fillStyle = '#f4b938';
          fxCtx.strokeStyle = '#9e6b0a';
          fxCtx.lineWidth = 1.6;
          fxCtx.beginPath();
          fxCtx.ellipse(0, 0, rx, pt.r, 0, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.stroke();
          if (rx > pt.r * 0.45) {
            fxCtx.fillStyle = '#fff0a8';
            fxCtx.beginPath();
            fxCtx.ellipse(-rx * 0.2, -pt.r * 0.25, rx * 0.25, pt.r * 0.28, 0, 0, Math.PI * 2);
            fxCtx.fill();
          }
          fxCtx.restore();
        }
      }
      particles.length = alive;
      if (particles.length > 0) fxRaf = requestAnimationFrame(stepFx);
      else { fxRaf = 0; fxCtx.clearRect(0, 0, rect.width, rect.height); }
    }

    function kickFx() {
      if (!fxRaf) fxRaf = requestAnimationFrame(stepFx);
    }

    let lastDropSizePx = 0;
    let dropComboCount = 0;
    let dropComboTimer = 0;
    let activeDragId = null;
    let silentReset = false;

    function realPieceSizePx(id) {
      const item = P.byId[id];
      const scale = window.PizzaMaterials?.profile?.(id)?.scale || 1;
      const pizzaPx = canvas.getBoundingClientRect().width || 580;
      if (!item) return 64;
      if (id === 'tomato') return Math.round(pizzaPx * 0.22);
      return Math.round(Math.max(30, Math.min(pizzaPx * 0.27, item.size * scale * pizzaPx)));
    }

    function nextDropCombo() {
      const step = dropComboCount;
      dropComboCount = Math.min(5, dropComboCount + 1);
      clearTimeout(dropComboTimer);
      dropComboTimer = setTimeout(() => { dropComboCount = 0; }, 1600);
      return step;
    }

    function parseSections() {
      try {
        const arr = JSON.parse(canvas.dataset.sections || '[]');
        if (Array.isArray(arr) && arr.length) return arr.map((s) => (s && typeof s === 'object' ? s : {}));
      } catch { /* ignore */ }
      try {
        const one = JSON.parse(canvas.dataset.servings || '{}');
        return [one && typeof one === 'object' ? one : {}];
      } catch {
        return [{}];
      }
    }

    function parseServings() {
      if (canvas.dataset.servings) {
        try { return JSON.parse(canvas.dataset.servings) || {}; } catch { return {}; }
      }
      const sections = parseSections();
      const idx = Number(canvas.dataset.activeSection || 0);
      return sections[idx] || sections[0] || {};
    }

    function nameOf(id) { return P.byId[id]?.name || id; }

    function spawnDropCallout(id, clientX, clientY, qtyLabel) {
      if (!pizzaWorkspace || !P.byId[id]) return;
      const wsRect = pizzaWorkspace.getBoundingClientRect();
      const stRect = stage.getBoundingClientRect();
      const color = CAT_COLORS[P.byId[id].category] || '#1a6b2a';
      const x = clientX ? clientX - wsRect.left : (stRect.left + stRect.width * 0.5) - wsRect.left;
      const y = clientY ? clientY - wsRect.top : (stRect.top + stRect.height * 0.44) - wsRect.top;
      const node = el('div', 'pbg-drop-callout', `${qtyLabel || '+1'} ${P.byId[id].name}`);
      node.style.left = `${Math.max(68, Math.min(wsRect.width - 68, x))}px`;
      node.style.top = `${Math.max(40, Math.min(wsRect.height - 64, y))}px`;
      node.style.setProperty('--pbg-cat', color);
      pizzaWorkspace.append(node);
      setTimeout(() => node.remove(), 820);
    }

    function spawnIngredientDrop(id, clientX, clientY) {
      const targetSize = realPieceSizePx(id);
      lastDropSizePx = targetSize;
      if (!silentReset) {
        const qtyNow = parseServings()[id] || 0;
        spawnDropCallout(id, clientX, clientY, qtyNow >= 2 ? '×2' : '+1');
      }
      if (reducedMotion()) return;
      stage.classList.remove('pbg-pop');
      void stage.offsetWidth;
      stage.classList.add('pbg-pop');

      syncFxSize();
      const rect = fxCanvas.getBoundingClientRect();
      const cx = clientX ? clientX - rect.left : rect.width * 0.5;
      const cy = clientY ? clientY - rect.top : rect.height * 0.54;
      const isTomato = id === 'tomato';
      const img = loadIngredientIcon(id);

      particles.push({
        kind: 'ring',
        color: CAT_COLORS[P.byId[id]?.category] || '#1a6b2a',
        x: cx,
        y: cy,
        startR: Math.max(18, targetSize * 0.35),
        deltaR: Math.min(rect.width, rect.height) * 0.34,
        age: 0,
        life: 0.46
      });

      const pieceCount = isTomato ? 5 : targetSize >= 95 ? 5 : targetSize >= 65 ? 7 : 9;
      for (let i = 0; i < pieceCount; i++) {
        const angle = (Math.PI * 2 * i) / pieceCount + Math.random() * 0.5;
        const radius = (isTomato ? 28 : 40) + Math.random() * Math.min(rect.width, rect.height) * 0.25;
        const gx = Math.min(rect.width - 34, Math.max(34, cx + Math.cos(angle) * radius));
        const gy = Math.min(rect.height - 34, Math.max(60, cy + Math.sin(angle) * radius * 0.78));
        particles.push({
          kind: 'piece',
          img,
          color: isTomato ? '#c42b1c' : '#d8c39e',
          x: gx + (Math.random() - 0.5) * 18,
          y: gy - 68 - Math.random() * 48,
          groundY: gy,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 1.6 + Math.random() * 2.2,
          gravity: 0.46 + Math.random() * 0.16,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.12,
          size: targetSize * (0.94 + Math.random() * 0.14),
          age: 0,
          life: 0.62 + Math.random() * 0.18
        });
      }

      const dustCount = isTomato ? 12 : 10;
      for (let i = 0; i < dustCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * 2.2;
        particles.push({
          kind: 'flour',
          color: isTomato ? 'rgba(210, 52, 34, 0.45)' : 'rgba(247, 243, 232, 0.9)',
          x: cx + (Math.random() - 0.5) * 40,
          y: cy + (Math.random() - 0.5) * 28,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 0.4,
          size: 4 + Math.random() * 5,
          age: 0,
          life: 0.42 + Math.random() * 0.2
        });
      }
      kickFx();
    }

    function spawnSteam(count = 10, maxAlpha = 0.28) {
      if (reducedMotion()) return;
      syncFxSize();
      const rect = fxCanvas.getBoundingClientRect();
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'steam',
          x: rect.width * (0.28 + Math.random() * 0.44),
          y: rect.height * (0.36 + Math.random() * 0.28),
          vy: -0.75 - Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          size: 14 + Math.random() * 18,
          maxAlpha,
          age: 0,
          life: 1.0 + Math.random() * 0.5
        });
      }
      kickFx();
    }

    function spawnCutCrumbs(fxX, fxY) {
      if (reducedMotion()) return;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 2.0;
        particles.push({
          kind: 'flour',
          color: i % 2 === 0 ? 'rgba(205, 148, 72, 0.85)' : 'rgba(246, 224, 178, 0.9)',
          x: fxX,
          y: fxY,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 0.6,
          size: 2 + Math.random() * 2.8,
          age: 0,
          life: 0.34 + Math.random() * 0.16
        });
      }
      kickFx();
    }

    function spawnCelebration(tier) {
      if (reducedMotion()) return;
      if (tier === 'miss') spawnSteam(10, 0.22);
    }

    /* Velocity-tilted, 1:1 true-to-scale drag cursor */
    let lastDragX = null;
    let currentTilt = 0;
    let targetTilt = 0;
    let dragRaf = 0;

    function syncDragGhostSize() {
      const ghost = document.querySelector('.drag-ghost');
      if (!ghost) return;
      const source = document.querySelector('.ingredient-drag.is-grabbed');
      const id = source?.dataset?.ingredient || activeDragId;
      if (!id || !P.byId[id]) return;
      const px = realPieceSizePx(id);
      const box = Math.max(74, px + 18);
      const img = ghost.querySelector('img');
      ghost.style.width = `${box}px`;
      ghost.style.height = `${box}px`;
      if (CAT_COLORS[P.byId[id]?.category]) ghost.style.borderColor = CAT_COLORS[P.byId[id].category];
      if (img) {
        img.style.width = `${Math.max(54, px)}px`;
        img.style.height = `${Math.max(54, px)}px`;
      }
    }

    function animateDragTilt() {
      const ghost = document.querySelector('.drag-ghost');
      if (!ghost || !document.body.classList.contains('ingredient-dragging')) {
        dragRaf = 0;
        lastDragX = null;
        currentTilt = 0;
        targetTilt = 0;
        return;
      }
      syncDragGhostSize();
      currentTilt += (targetTilt - currentTilt) * 0.22;
      targetTilt *= 0.84;
      ghost.style.transform = `translate(-50%, -50%) rotate(${currentTilt.toFixed(1)}deg) scale(1.04)`;
      dragRaf = requestAnimationFrame(animateDragTilt);
    }

    document.addEventListener('pointerdown', (event) => {
      const src = event.target.closest('.ingredient-drag, .ingredient-add, .ingredient [data-ingredient]');
      if (src?.dataset?.ingredient) activeDragId = src.dataset.ingredient;
    }, true);
    document.addEventListener('pointerup', () => {
      setTimeout(() => {
        if (!document.body.classList.contains('ingredient-dragging')) activeDragId = null;
      }, 60);
    }, true);
    document.addEventListener('pointercancel', () => { activeDragId = null; }, true);
    document.addEventListener('pointermove', (event) => {
      if (!document.body.classList.contains('ingredient-dragging')) return;
      syncDragGhostSize();
      if (lastDragX !== null) {
        targetTilt = Math.max(-22, Math.min(22, (event.clientX - lastDragX) * 1.15));
      }
      lastDragX = event.clientX;
      if (!dragRaf && !reducedMotion()) dragRaf = requestAnimationFrame(animateDragTilt);
    }, { passive: true });

    /* -----------------------------------------------------------
     * Unmistakable Game Launch Button (Left Toolbar)
     * ----------------------------------------------------------- */
    const existingToggle = $('#pbg-challenge-toggle');
    const challengeToggle = existingToggle || el('button', '');
    if (!existingToggle) {
      challengeToggle.type = 'button';
      challengeToggle.id = 'pbg-challenge-toggle';
      challengeToggle.innerHTML = `${ICONS.gamepad}<span>Gioca · Sfida del Pizzaiolo</span>`;
      toolbar.insertBefore(challengeToggle, toolbar.firstChild);
    }

    /* Subtle warm right-edge oven glow inside .pizza-preview */
    const ovenGlow = el('div', 'pbg-oven-glow');
    ovenGlow.setAttribute('aria-hidden', 'true');
    if (pizzaPreview) pizzaPreview.insertBefore(ovenGlow, pizzaPreview.firstChild);

    /* -----------------------------------------------------------
     * Dedicated Interactive Pizza-Cutting Canvas Overlay (with Real Slice Separation)
     * ----------------------------------------------------------- */
    const cutCanvas = el('canvas', 'pbg-cut-layer');
    cutCanvas.setAttribute('aria-label', 'Area di taglio della pizza');
    stage.append(cutCanvas);
    const cutCtx = cutCanvas.getContext('2d');

    let cutPhaseActive = false;
    let cuts = []; // [{ x1, y1, x2, y2 }] in normalized stage coords [0..1]
    let activeCut = null;
    let idealCutGuides = 0; // shown dashed in green on result view when > 0
    let lastCutPrecision = null;
    let lastCutVerdict = '';
    let lastCutCallout = '';
    let nextForcedSlices = null;
    let nextForcedSpec = null;
    let currentBakeQuality = 'good';
    let cutSnapshotCanvas = null;
    let sliceSeparated = false;

    function captureCutSnapshot() {
      if (!canvas.width || !canvas.height) return;
      const snap = document.createElement('canvas');
      snap.width = canvas.width;
      snap.height = canvas.height;
      const sctx = snap.getContext('2d');
      sctx.clearRect(0, 0, snap.width, snap.height);
      sctx.drawImage(canvas, 0, 0);
      cutSnapshotCanvas = snap;
    }

    function polyArea(poly) {
      let sum = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        sum += a.x * b.y - b.x * a.y;
      }
      return Math.abs(sum) * 0.5;
    }

    function clipPolyHalfPlane(poly, ax, ay, bx, by, sign) {
      if (!poly.length) return [];
      const dx = bx - ax;
      const dy = by - ay;
      const side = (p) => sign * ((p.x - ax) * dy - (p.y - ay) * dx);
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const cur = poly[i];
        const prev = poly[(i + poly.length - 1) % poly.length];
        const sc = side(cur);
        const sp = side(prev);
        const curIn = sc >= 0;
        const prevIn = sp >= 0;
        if (curIn !== prevIn) {
          const denom = sp - sc;
          if (Math.abs(denom) > 1e-6) {
            const t = sp / denom;
            out.push({ x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t });
          }
        }
        if (curIn) out.push(cur);
      }
      return out;
    }

    function splitPolygonByLine(poly, ax, ay, bx, by) {
      const pos = clipPolyHalfPlane(poly, ax, ay, bx, by, 1);
      const neg = clipPolyHalfPlane(poly, ax, ay, bx, by, -1);
      const res = [];
      if (pos.length >= 3 && polyArea(pos) >= 25) res.push(pos);
      if (neg.length >= 3 && polyArea(neg) >= 25) res.push(neg);
      return res;
    }

    function spawnCutCallout(text, color, clientX, clientY) {
      lastCutCallout = text;
      if (!pizzaWorkspace) return;
      const wsRect = pizzaWorkspace.getBoundingClientRect();
      const x = clientX - wsRect.left;
      const y = clientY - wsRect.top;
      const node = el('div', 'pbg-drop-callout', text);
      node.style.left = `${Math.max(82, Math.min(wsRect.width - 82, x))}px`;
      node.style.top = `${Math.max(44, Math.min(wsRect.height - 70, y))}px`;
      node.style.setProperty('--pbg-cat', color);
      pizzaWorkspace.append(node);
      setTimeout(() => node.remove(), 900);
    }

    function syncCutSize() {
      const rect = cutCanvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (cutCanvas.width !== w || cutCanvas.height !== h) {
        cutCanvas.width = w;
        cutCanvas.height = h;
      }
      cutCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderCutOverlay();
    }

    function renderCutOverlay() {
      const rect = cutCanvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      cutCtx.clearRect(0, 0, w, h);
      if (!w || !h) return;

      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * 0.46;

      const canSplit = cuts.length > 0 && challenge?.format !== 'half';
      if (canSplit && !cutSnapshotCanvas) {
        captureCutSnapshot();
      }

      if (canSplit && cutSnapshotCanvas) {
        let pieces = [[{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }]];
        for (const c of cuts) {
          const ax = c.x1 * w;
          const ay = c.y1 * h;
          const bx = c.x2 * w;
          const by = c.y2 * h;
          const nextPieces = [];
          for (const poly of pieces) {
            const split = splitPolygonByLine(poly, ax, ay, bx, by);
            if (split.length) nextPieces.push(...split);
            else nextPieces.push(poly);
          }
          pieces = nextPieces;
        }

        sliceSeparated = pieces.length > 1;
        canvas.classList.toggle('is-sliced-hidden', sliceSeparated);

        if (sliceSeparated) {
          const sep = 4.2;
          for (const poly of pieces) {
            // Centroid biased toward pizza circle interior so outward offsets point cleanly from center
            let pxSum = 0;
            let pySum = 0;
            let pCount = 0;
            for (const v of poly) {
              const vx = Math.max(cx - r, Math.min(cx + r, v.x));
              const vy = Math.max(cy - r, Math.min(cy + r, v.y));
              pxSum += vx;
              pySum += vy;
              pCount += 1;
            }
            const gx = pCount ? pxSum / pCount : cx;
            const gy = pCount ? pySum / pCount : cy;
            const dx = gx - cx;
            const dy = gy - cy;
            const len = Math.hypot(dx, dy) || 1;
            const ox = (dx / len) * sep;
            const oy = (dy / len) * sep;

            cutCtx.save();
            cutCtx.translate(ox, oy);
            cutCtx.beginPath();
            poly.forEach((pt, idx) => {
              if (idx === 0) cutCtx.moveTo(pt.x, pt.y);
              else cutCtx.lineTo(pt.x, pt.y);
            });
            cutCtx.closePath();

            // Subtle warm gap drop shadow underneath each separated slice
            cutCtx.shadowColor = 'rgba(42, 26, 16, 0.24)';
            cutCtx.shadowBlur = 7;
            cutCtx.shadowOffsetY = 2;
            cutCtx.clip();

            // Apply baked visual tone consistently to the snapshot
            if (currentBakeQuality === 'burnt') {
              cutCtx.filter = 'brightness(0.56) contrast(1.22) saturate(0.72)';
            } else if (currentBakeQuality === 'perfect') {
              cutCtx.filter = 'saturate(1.09) contrast(1.03) brightness(1.02)';
            }
            cutCtx.drawImage(cutSnapshotCanvas, 0, 0, w, h);
            cutCtx.filter = 'none';

            // Crisp warm inner slice edge
            cutCtx.shadowColor = 'transparent';
            cutCtx.lineJoin = 'round';
            cutCtx.strokeStyle = 'rgba(255, 245, 220, 0.72)';
            cutCtx.lineWidth = 1.6;
            cutCtx.stroke();
            cutCtx.restore();
          }
        }
      } else {
        sliceSeparated = false;
        canvas.classList.remove('is-sliced-hidden');
      }

      // Ideal dashed Pulcinella green reference lines (shown on result view)
      if (idealCutGuides > 0) {
        const needed = idealCutGuides / 2;
        cutCtx.save();
        cutCtx.strokeStyle = 'rgba(26, 107, 42, 0.76)';
        cutCtx.lineWidth = 2;
        cutCtx.setLineDash([7, 6]);
        for (let i = 0; i < needed; i++) {
          const a = (Math.PI * i) / needed;
          cutCtx.beginPath();
          cutCtx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          cutCtx.lineTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
          cutCtx.stroke();
        }
        cutCtx.restore();
      }

      // Fallback groove lines only when slices weren't visually separated
      if (!sliceSeparated) {
        for (const c of cuts) {
          const x1 = c.x1 * w;
          const y1 = c.y1 * h;
          const x2 = c.x2 * w;
          const y2 = c.y2 * h;
          cutCtx.save();
          cutCtx.beginPath();
          cutCtx.arc(cx, cy, r, 0, Math.PI * 2);
          cutCtx.clip();

          cutCtx.lineCap = 'round';
          cutCtx.strokeStyle = 'rgba(52, 24, 8, 0.72)';
          cutCtx.lineWidth = 4.2;
          cutCtx.beginPath();
          cutCtx.moveTo(x1, y1);
          cutCtx.lineTo(x2, y2);
          cutCtx.stroke();

          cutCtx.strokeStyle = 'rgba(255, 246, 224, 0.88)';
          cutCtx.lineWidth = 1.6;
          cutCtx.beginPath();
          cutCtx.moveTo(x1, y1);
          cutCtx.lineTo(x2, y2);
          cutCtx.stroke();
          cutCtx.restore();
        }
      }

      // Live steel guide line + rotary cutter wheel indicator while dragging
      if (activeCut) {
        const x1 = activeCut.x1 * w;
        const y1 = activeCut.y1 * h;
        const x2 = activeCut.x2 * w;
        const y2 = activeCut.y2 * h;
        cutCtx.save();
        cutCtx.lineCap = 'round';
        cutCtx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        cutCtx.lineWidth = 2.6;
        cutCtx.setLineDash([6, 4]);
        cutCtx.beginPath();
        cutCtx.moveTo(x1, y1);
        cutCtx.lineTo(x2, y2);
        cutCtx.stroke();

        cutCtx.setLineDash([]);
        cutCtx.fillStyle = '#ffffff';
        cutCtx.strokeStyle = '#1f231e';
        cutCtx.lineWidth = 2;
        cutCtx.beginPath();
        cutCtx.arc(x2, y2, 7, 0, Math.PI * 2);
        cutCtx.fill();
        cutCtx.stroke();
        cutCtx.restore();
      }
    }

    function clearCuts() {
      cuts = [];
      activeCut = null;
      idealCutGuides = 0;
      cutPhaseActive = false;
      sliceSeparated = false;
      cutSnapshotCanvas = null;
      lastCutCallout = '';
      canvas.classList.remove('is-sliced-hidden');
      cutCanvas.classList.remove('is-active');
      renderCutOverlay();
    }

    syncCutSize();
    if ('ResizeObserver' in window) new ResizeObserver(syncCutSize).observe(stage);
    window.addEventListener('resize', syncCutSize, { passive: true });

    cutCanvas.addEventListener('pointerdown', (event) => {
      if (!cutPhaseActive || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      audio.unlock();
      const rect = cutCanvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      activeCut = { x1: x, y1: y, x2: x, y2: y };
      cutCanvas.setPointerCapture?.(event.pointerId);
      renderCutOverlay();
    });

    cutCanvas.addEventListener('pointermove', (event) => {
      if (!activeCut || !cutPhaseActive) return;
      event.preventDefault();
      event.stopPropagation();
      const rect = cutCanvas.getBoundingClientRect();
      activeCut.x2 = (event.clientX - rect.left) / rect.width;
      activeCut.y2 = (event.clientY - rect.top) / rect.height;
      renderCutOverlay();

      const fxRect = fxCanvas.getBoundingClientRect();
      spawnCutCrumbs(event.clientX - fxRect.left, event.clientY - fxRect.top);
    });

    function finishActiveCut(event) {
      if (!activeCut) return;
      event.stopPropagation();
      const cut = activeCut;
      activeCut = null;
      try { cutCanvas.releasePointerCapture?.(event.pointerId); } catch { /* ignore */ }

      const len = Math.hypot(cut.x2 - cut.x1, cut.y2 - cut.y1);
      // Accept only real cuts spanning >= 50% of the pizza diameter
      if (len >= 0.50) {
        cuts.push(cut);
        audio.playSlice(cuts.length - 1);

        // Instant per-cut geometric micro-feedback near the cut midpoint
        const scale = 1 / 0.46;
        const x1 = (cut.x1 - 0.5) * scale;
        const y1 = (cut.y1 - 0.5) * scale;
        const x2 = (cut.x2 - 0.5) * scale;
        const y2 = (cut.y2 - 0.5) * scale;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.abs(dy * x1 - dx * y1) / (Math.hypot(dx, dy) || 1);
        let angleOk = true;
        if (cuts.length >= 2 && (challenge?.requestedSlices || 0) >= 4) {
          const needed = challenge.requestedSlices / 2;
          const ideal = 180 / needed;
          const degOf = (c) => ((Math.atan2(c.y2 - c.y1, c.x2 - c.x1) * 180) / Math.PI + 180) % 180;
          const curDeg = degOf(cut);
          let minGap = 180;
          for (let i = 0; i < cuts.length - 1; i++) {
            const diff = Math.abs(curDeg - degOf(cuts[i]));
            const g = Math.min(diff, 180 - diff);
            if (g < minGap) minGap = g;
          }
          angleOk = Math.abs(minGap - ideal) <= 18;
        }
        const rect = cutCanvas.getBoundingClientRect();
        const midX = rect.left + ((cut.x1 + cut.x2) * 0.5) * rect.width;
        const midY = rect.top + ((cut.y1 + cut.y2) * 0.5) * rect.height;
        if (dist <= 0.09 && angleOk) spawnCutCallout('Centro perfetto!', '#1a6b2a', midX, midY);
        else if (dist <= 0.20) spawnCutCallout('Taglio netto', '#b97d14', midX, midY);
        else spawnCutCallout('Un po’ decentrato', '#cc1515', midX, midY);

        updateCutCard();
      }
      renderCutOverlay();
    }
    cutCanvas.addEventListener('pointerup', finishActiveCut);
    cutCanvas.addEventListener('pointercancel', finishActiveCut);

    /* Geometric cut-precision evaluation */
    function evaluateCuts(playerCuts, requestedSlices) {
      if (!requestedSlices) {
        if (playerCuts.length === 0) {
          return { pct: 100, bonus: 40, verdict: 'Servita intera come richiesto', ok: true };
        }
        return { pct: 0, bonus: 0, verdict: 'Il cliente la voleva intera', ok: false };
      }

      const neededCuts = requestedSlices / 2;
      if (playerCuts.length === 0) {
        return { pct: 0, bonus: 0, verdict: `Mancavano tutti i ${neededCuts} tagli`, ok: false };
      }

      // Normalize to [-1, +1] centered at (0,0) with pizza radius ~0.46
      const scale = 1 / 0.46;
      let centerSum = 0;
      const angles = [];

      for (const c of playerCuts) {
        const x1 = (c.x1 - 0.5) * scale;
        const y1 = (c.y1 - 0.5) * scale;
        const x2 = (c.x2 - 0.5) * scale;
        const y2 = (c.y2 - 0.5) * scale;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const segLen = Math.hypot(dx, dy) || 1;
        // Perpendicular distance from origin (0,0) to line through (x1,y1)-(x2,y2)
        const dist = Math.abs(dy * x1 - dx * y1) / segLen;
        centerSum += Math.max(0, Math.min(1, 1 - Math.max(0, dist - 0.05) / 0.37));
        let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        deg = ((deg % 180) + 180) % 180;
        angles.push(deg);
      }

      const centerScore = centerSum / playerCuts.length;
      angles.sort((a, b) => a - b);

      let angleScore = 1;
      if (angles.length >= 2) {
        const ideal = 180 / neededCuts;
        let errSum = 0;
        for (let i = 0; i < angles.length; i++) {
          const next = i + 1 < angles.length ? angles[i + 1] : angles[0] + 180;
          errSum += Math.abs((next - angles[i]) - ideal);
        }
        const meanErr = errSum / angles.length;
        angleScore = Math.max(0, Math.min(1, 1 - Math.max(0, meanErr - 4) / 34));
      } else {
        angleScore = neededCuts === 1 ? 1 : 0.2;
      }

      const countFactor = playerCuts.length === neededCuts
        ? 1
        : Math.max(0.15, 1 - Math.abs(playerCuts.length - neededCuts) * 0.45);

      const pct = Math.round((0.5 * centerScore + 0.5 * angleScore) * countFactor * 100);
      const bonus = pct >= 88 ? 50 : pct >= 70 ? 30 : pct >= 45 ? 10 : 0;
      const verdict = pct >= 88
        ? 'Taglio da maestro'
        : pct >= 70
          ? 'Taglio preciso'
          : pct >= 45
            ? 'Fette irregolari'
            : 'Taglio impreciso';

      return { pct, bonus, verdict, ok: pct >= 70 };
    }

    /* -----------------------------------------------------------
     * Challenge Mode UI (100% INLINE — ZERO POPUPS, ZERO EMOJIS)
     * ----------------------------------------------------------- */
    const gameBar = el('div', 'pbg-game-bar');
    gameBar.hidden = true;
    gameBar.setAttribute('aria-label', 'Controlli sfida del pizzaiolo');

    const exitBarBtn = el('button', 'pbg-bar-btn');
    exitBarBtn.type = 'button';
    exitBarBtn.innerHTML = `${ICONS.back}<span>Esci dal gioco</span>`;

    const gameBarCenter = el('div', 'pbg-game-bar-center');
    const modeTabs = el('div', 'pbg-mode-tabs');
    modeTabs.setAttribute('role', 'group');
    modeTabs.setAttribute('aria-label', 'Modalità di gioco');
    const classicTab = el('button', 'pbg-mode-tab', 'Classica');
    classicTab.type = 'button';
    classicTab.dataset.mode = 'classic';
    classicTab.setAttribute('aria-pressed', 'true');
    const saturdayTab = el('button', 'pbg-mode-tab', 'Sabato Sera');
    saturdayTab.type = 'button';
    saturdayTab.dataset.mode = 'saturday';
    saturdayTab.setAttribute('aria-pressed', 'false');
    const dailyTab = el('button', 'pbg-mode-tab', 'Turno del Giorno');
    dailyTab.type = 'button';
    dailyTab.dataset.mode = 'daily';
    dailyTab.setAttribute('aria-pressed', 'false');
    modeTabs.append(classicTab, saturdayTab, dailyTab);

    const musicBtn = el('button', 'pbg-bar-btn is-music');
    musicBtn.type = 'button';
    musicBtn.id = 'pbg-music-toggle';
    function syncMusicBtn() {
      const on = audio.isMusicEnabled();
      musicBtn.setAttribute('aria-pressed', String(on));
      musicBtn.innerHTML = `${on ? ICONS.musicOn : ICONS.musicOff}<span>${on ? 'Musica' : 'Musica off'}</span>`;
    }
    syncMusicBtn();

    const audioBtn = el('button', 'pbg-bar-btn is-audio');
    audioBtn.type = 'button';
    audioBtn.id = 'pbg-audio-toggle';
    function syncAudioBtn() {
      const on = audio.isEnabled();
      audioBtn.setAttribute('aria-pressed', String(on));
      audioBtn.innerHTML = `${on ? ICONS.soundOn : ICONS.soundOff}<span>${on ? 'Effetti' : 'Effetti off'}</span>`;
    }
    syncAudioBtn();

    const rankLabel = el('span', 'pbg-rank-label', 'Apprendista');
    gameBarCenter.append(modeTabs, musicBtn, audioBtn, rankLabel);

    const gameBarRight = el('div', 'pbg-game-bar-right');
    const comboBadge = el('span', 'pbg-combo-badge');
    comboBadge.hidden = true;
    const heartsWrap = el('span', 'pbg-hearts');
    heartsWrap.hidden = true;
    const scoreWrap = el('span');
    gameBarRight.append(comboBadge, heartsWrap, scoreWrap);

    gameBar.append(exitBarBtn, gameBarCenter, gameBarRight);
    toolbar.after(gameBar);

    /* Inline Comanda Card above .pizza-preview */
    const comanda = el('section', 'pbg-comanda');
    comanda.hidden = true;
    comanda.setAttribute('aria-label', 'Comanda della sfida');

    const activeView = el('div', 'pbg-comanda-active');
    const comandaHead = el('div', 'pbg-comanda-head');
    const comandaNum = el('span', 'pbg-comanda-number', 'Comanda 1');
    const cutTag = el('span', 'pbg-cut-tag', 'Taglio: 4 fette');
    const reqTags = el('div', 'pbg-req-tags');
    reqTags.hidden = true;
    const queueList = el('div', 'pbg-queue-list');
    queueList.hidden = true;
    comandaHead.append(comandaNum, cutTag, reqTags, queueList);

    const comandaPrompt = el('p', 'pbg-comanda-prompt');

    const checklist = el('div', 'pbg-checklist');
    checklist.hidden = true;
    checklist.append(el('p', 'pbg-checklist-label', 'Ingredienti richiesti'));
    const checkPills = el('ul', 'pbg-check-pills');
    checklist.append(checkPills);

    const timerRow = el('div', 'pbg-timer-row');
    const timerTrack = el('div', 'pbg-timer-track');
    const timerFill = el('div', 'pbg-timer-fill');
    timerTrack.append(timerFill);
    const timerNum = el('span', 'pbg-timer-num', '60s');
    timerRow.append(timerTrack, timerNum);

    const comandaActions = el('div', 'pbg-comanda-actions');
    const viewIngBtn = el('button', 'pbg-inline-btn is-toggle', 'Visualizza ingredienti');
    viewIngBtn.type = 'button';
    viewIngBtn.id = 'pbg-view-ingredients';
    viewIngBtn.setAttribute('aria-pressed', 'false');
    const skipBtn = el('button', 'pbg-inline-btn', 'Salta comanda');
    skipBtn.type = 'button';
    comandaActions.append(viewIngBtn, skipBtn);

    activeView.append(comandaHead, comandaPrompt, checklist, timerRow, comandaActions);

    comanda.append(activeView);
    const longControls = pizzaWorkspace.querySelector('.studio-long-controls');
    pizzaWorkspace.insertBefore(comanda, longControls || pizzaPreview);

    /* Candy Crush-style Immersive Victory Celebration Overlay inside .pizza-workspace */
    const celebration = el('section', 'pbg-celebration');
    celebration.hidden = true;
    celebration.setAttribute('role', 'status');
    celebration.setAttribute('aria-live', 'polite');
    celebration.setAttribute('aria-label', 'Risultato della sfida');

    const celBackdrop = el('div', 'pbg-celebration-backdrop');
    const celSunburst = el('div', 'pbg-sunburst');
    const celCanvas = el('canvas', 'pbg-celebration-canvas');
    celCanvas.setAttribute('aria-hidden', 'true');
    const celCtx = celCanvas.getContext('2d');

    const victoryCard = el('div', 'pbg-victory-card');

    const starSvgMarkup = (idx) => {
      const gid = `pbg-star-grad-${idx}`;
      return `<svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff0a6"/>
            <stop offset="48%" stop-color="#ffd03d"/>
            <stop offset="100%" stop-color="#d8920a"/>
          </linearGradient>
        </defs>
        <path class="pbg-star-shape" d="M32 5l7.9 16.4 18.1 2.5-13.2 12.7 3.2 18L32 45.9 16 54.6l3.2-18L6 23.9l18.1-2.5L32 5z" style="--star-fill:url(#${gid})"/>
        <path class="pbg-star-gloss" d="M32 10.5l5.4 11.2 12.4 1.7-9.1 8.8" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    };

    const victoryStars = el('div', 'pbg-victory-stars');
    const starSlots = [];
    for (let i = 0; i < 3; i++) {
      const slot = el('span', `pbg-star-slot is-pos-${i}`);
      slot.style.setProperty('--i', String(i));
      const sparkle = el('span', 'pbg-star-sparkle');
      sparkle.setAttribute('aria-hidden', 'true');
      slot.innerHTML = starSvgMarkup(i);
      slot.prepend(sparkle);
      victoryStars.append(slot);
      starSlots.push(slot);
    }

    const victoryRibbon = el('div', 'pbg-victory-ribbon');
    const ribbonKicker = el('span', 'pbg-ribbon-kicker', 'Pizzaiolo Stellato');
    const ribbonTitle = el('h2', 'pbg-ribbon-title', 'Capolavoro al banco!');
    victoryRibbon.append(ribbonKicker, ribbonTitle);

    const victoryScoreWrap = el('div', 'pbg-victory-score-wrap');
    const victoryScore = el('div', 'pbg-victory-score', '+0 pt');
    const victoryMult = el('span', 'pbg-victory-mult');
    victoryMult.hidden = true;
    victoryScoreWrap.append(victoryScore, victoryMult);

    const victoryBadges = el('div', 'pbg-victory-badges');
    const victoryNotes = el('ul', 'pbg-victory-notes');

    const victoryActions = el('div', 'pbg-victory-actions');
    const resNextBtn = el('button', 'pbg-victory-btn is-primary');
    resNextBtn.type = 'button';
    const resNextLabel = el('span', '', 'Prossima comanda');
    const resNextKbd = el('kbd', '', 'Spazio');
    resNextBtn.append(resNextLabel, resNextKbd);
    const copyDailyBtn = el('button', 'pbg-victory-btn is-copy', 'Copia risultato');
    copyDailyBtn.type = 'button';
    copyDailyBtn.id = 'pbg-copy-daily-result';
    copyDailyBtn.hidden = true;
    const resOrderBtn = el('button', 'pbg-victory-btn', 'Aggiungi al mio ordine');
    resOrderBtn.type = 'button';
    const resRetryBtn = el('button', 'pbg-victory-btn', 'Riprova');
    resRetryBtn.type = 'button';
    const peekBtn = el('button', 'pbg-victory-btn is-ghost', 'Guarda la pizza');
    peekBtn.type = 'button';
    peekBtn.id = 'pbg-peek-pizza';
    victoryActions.append(resNextBtn, copyDailyBtn, resOrderBtn, resRetryBtn, peekBtn);

    victoryCard.append(victoryStars, victoryRibbon, victoryScoreWrap, victoryBadges, victoryNotes, victoryActions);

    const peekBar = el('div', 'pbg-peek-bar');
    peekBar.hidden = true;
    const unpeekBtn = el('button', 'pbg-inline-btn is-toggle', 'Torna al risultato');
    unpeekBtn.type = 'button';
    const peekNextBtn = el('button', 'pbg-inline-btn is-green', 'Prossima comanda');
    peekNextBtn.type = 'button';
    peekBar.append(unpeekBtn, peekNextBtn);

    celebration.append(celBackdrop, celSunburst, celCanvas, victoryCard, peekBar);
    pizzaWorkspace.append(celebration);

    /* Inline On-Stage Oven Timing Card directly beneath .pizza-preview */
    const inlineOven = el('section', 'pbg-inline-oven');
    inlineOven.hidden = true;
    inlineOven.setAttribute('aria-label', 'Cottura in forno');
    const ovenTop = el('div', 'pbg-oven-top');
    const ovenHeading = el('span', 'pbg-oven-heading');
    ovenHeading.append(el('span', 'pbg-oven-dot'), document.createTextNode('In forno · 430°C'));
    const ovenPhase = el('span', 'pbg-oven-phase', 'Cruda');
    ovenTop.append(ovenHeading, ovenPhase);

    const heatLabels = el('div', 'pbg-heat-labels');
    const heatOptimalLabel = el('span', 'is-optimal', 'Zona dorata');
    heatLabels.append(el('span', '', 'Cruda'), heatOptimalLabel, el('span', '', 'Troppo cotta'));
    const heatTrack = el('div', 'pbg-heat-track');
    const heatZone = el('div', 'pbg-heat-zone');
    heatTrack.append(heatZone);
    const heatNeedle = el('div', 'pbg-heat-needle');
    heatTrack.append(heatNeedle);

    const pullBtn = el('button', 'pbg-pull-btn');
    pullBtn.type = 'button';
    pullBtn.innerHTML = '<span>Sforna ora</span><kbd>Spazio</kbd>';
    inlineOven.append(ovenTop, heatLabels, heatTrack, pullBtn);
    stageTools.parentElement.insertBefore(inlineOven, stageTools);

    /* Inline Precision Cutting Station Card directly beneath .pizza-preview */
    const inlineCut = el('section', 'pbg-inline-cut');
    inlineCut.hidden = true;
    inlineCut.setAttribute('aria-label', 'Taglio della pizza');
    const cutTop = el('div', 'pbg-cut-top');
    const cutHeading = el('span', 'pbg-cut-heading', 'Taglio al banco');
    const cutReqBadge = el('span', 'pbg-cut-req', 'Richiesto: 4 fette');
    cutTop.append(cutHeading, cutReqBadge);

    const cutStatus = el('p', 'pbg-cut-status', '');
    const cutControls = el('div', 'pbg-cut-controls');
    const cutUndoBtn = el('button', 'pbg-inline-btn', 'Annulla ultimo taglio');
    cutUndoBtn.type = 'button';
    cutUndoBtn.id = 'pbg-cut-undo';
    const serveBtn = el('button', 'pbg-serve-btn');
    serveBtn.type = 'button';
    serveBtn.id = 'pbg-serve-btn';
    serveBtn.innerHTML = '<span>Servi ora</span><kbd>Invio</kbd>';
    cutControls.append(cutUndoBtn, serveBtn);
    inlineCut.append(cutTop, cutStatus, cutControls);
    stageTools.parentElement.insertBefore(inlineCut, stageTools);

    /* -----------------------------------------------------------
     * State
     * ----------------------------------------------------------- */
    let challengeActive = false;
    let challengeModeType = 'classic';
    let challenge = null;
    let orderQueue = [];
    let score = Number(safeStorageGet('pulcinella-banco-score', '0')) || 0;
    let bestScore = Number(safeStorageGet('pulcinella-banco-best', '0')) || 0;
    let streak = 0;
    let combo = 1;
    let maxCombo = 1;
    let lives = 3;
    let servedCount = 0;
    let roundCounter = 0;
    let shiftOver = false;
    let ingredientsVisible = false;
    let ingredientsOpenedThisOrder = false;
    let resultVisible = false;
    let resultShownAt = 0;

    let masterpieceStreak = 0;
    let nextTimerBonusSec = 0;
    let dailyDateKey = todayKey();
    let dailyOrders = [];
    let dailyIndex = 0;
    let dailyResults = [];
    let dailySummaryVisible = false;
    let dailyBest = Number(safeStorageGet(`pulcinella-banco-daily-${dailyDateKey}`, '0')) || 0;
    let lastCopiedDailyText = '';
    let searchOrigPlaceholder = '';

    let timerHandle = 0;
    let timeMax = 60;
    let timeLeft = 60;
    let lastTickSec = 60;

    let inlineOvenActive = false;
    let ovenStartedAt = 0;
    let ovenGauge = 0;
    let ovenRaf = 0;
    let ovenOutTimer = 0;
    let steamTimer = 0;
    let pullHandler = null;
    let bypassBake = false;
    let resultTier = null;
    let currentOvenZone = BAKE_ZONES.standard;
    let celebrationSettled = true;
    let celTimers = [];
    let celScoreRaf = 0;
    let celCanvasRaf = 0;
    let celParticles = [];
    let celLastTs = 0;

    function syncCelCanvasSize() {
      const rect = celebration.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (celCanvas.width !== w || celCanvas.height !== h) {
        celCanvas.width = w;
        celCanvas.height = h;
      }
      return { w: rect.width, h: rect.height, dpr };
    }

    function drawStarParticle(c, r, color) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.45;
        if (i === 0) c.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else c.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      c.closePath();
      c.fill();
    }

    function stepCelebrationCanvas(ts) {
      if (!celCtx || !celParticles.length || celebration.hidden) {
        celCanvasRaf = 0;
        if (celCtx) celCtx.clearRect(0, 0, celCanvas.width, celCanvas.height);
        return;
      }
      const dt = Math.min(0.05, celLastTs ? (ts - celLastTs) / 1000 : 0.016);
      celLastTs = ts;
      const { w, h, dpr } = syncCelCanvasSize();
      celCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      celCtx.clearRect(0, 0, w, h);

      const alive = [];
      for (const p of celParticles) {
        p.age += dt;
        if (p.age >= p.life) continue;
        const t = p.age / p.life;
        const alpha = t > 0.7 ? Math.max(0, 1 - (t - 0.7) / 0.3) : 1;
        p.vy += p.gravity * dt * 60;
        p.vx *= 0.992;
        p.x += p.vx * dt * 60 + Math.sin(p.age * 5 + p.phase) * p.sway * dt * 24;
        p.y += p.vy * dt * 60;
        p.rot += p.vRot * dt * 60;
        p.flip += p.vFlip * dt * 60;
        celCtx.save();
        celCtx.globalAlpha = alpha;
        celCtx.translate(p.x, p.y);
        celCtx.rotate(p.rot);
        if (p.kind === 'star') {
          drawStarParticle(celCtx, p.size, p.color);
        } else {
          const sx = Math.cos(p.flip);
          celCtx.scale(Math.abs(sx) < 0.2 ? 0.2 : sx, 1);
          celCtx.fillStyle = p.color;
          celCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        celCtx.restore();
        alive.push(p);
      }
      celParticles = alive;
      if (celParticles.length) celCanvasRaf = requestAnimationFrame(stepCelebrationCanvas);
      else celCanvasRaf = 0;
    }

    function launchCornerFountains(tier) {
      if (reducedMotion() || !celCtx || tier === 'miss') return;
      const { w, h } = syncCelCanvasSize();
      const palette = tier === 'masterpiece'
        ? ['#1a6b2a', '#ffffff', '#cc1515', '#ffd03d', '#ffdf73']
        : tier === 'great'
          ? ['#1a6b2a', '#2e9443', '#ffd03d', '#ffffff']
          : ['#ffd03d', '#ffe38a', '#1a6b2a'];
      const perCorner = tier === 'masterpiece' ? 42 : tier === 'great' ? 28 : 16;
      const starPerCorner = tier === 'masterpiece' ? 9 : tier === 'great' ? 5 : 2;
      const sides = [{ x: w * 0.06, dir: 1 }, { x: w * 0.94, dir: -1 }];

      for (const side of sides) {
        const startY = h * 0.88;
        for (let i = 0; i < perCorner; i++) {
          const ang = side.dir > 0
            ? (-Math.PI * 0.44 + Math.random() * 0.34)
            : (-Math.PI * 0.56 - Math.random() * 0.34);
          const spd = (tier === 'masterpiece' ? 9.5 : 7.5) + Math.random() * 7.5;
          celParticles.push({
            kind: 'ribbon',
            color: palette[i % palette.length],
            x: side.x,
            y: startY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 2.2,
            gravity: 0.24 + Math.random() * 0.07,
            w: 9 + Math.random() * 6,
            h: 4.5 + Math.random() * 4,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.25,
            flip: Math.random() * Math.PI * 2,
            vFlip: 0.14 + Math.random() * 0.16,
            sway: 0.5 + Math.random() * 0.9,
            phase: Math.random() * Math.PI * 2,
            age: 0,
            life: (tier === 'masterpiece' ? 2.45 : 1.95) + Math.random() * 0.65
          });
        }
        for (let i = 0; i < starPerCorner; i++) {
          const ang = side.dir > 0
            ? (-Math.PI * 0.42 + Math.random() * 0.26)
            : (-Math.PI * 0.58 - Math.random() * 0.26);
          const spd = 8.2 + Math.random() * 6.5;
          celParticles.push({
            kind: 'star',
            color: i % 2 === 0 ? '#ffd03d' : '#ffea8a',
            x: side.x,
            y: startY - 12,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 2.6,
            gravity: 0.22 + Math.random() * 0.05,
            size: 7 + Math.random() * 5,
            rot: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.22,
            flip: 0,
            vFlip: 0,
            sway: 0.3,
            phase: Math.random() * Math.PI * 2,
            age: 0,
            life: 2.2 + Math.random() * 0.6
          });
        }
      }
      celLastTs = 0;
      if (!celCanvasRaf) celCanvasRaf = requestAnimationFrame(stepCelebrationCanvas);
    }

    function setPeeking(next) {
      const peeking = Boolean(next);
      celebration.classList.toggle('is-peeking', peeking);
      victoryCard.setAttribute('aria-hidden', String(peeking));
      victoryCard.inert = peeking;
      peekBar.hidden = !peeking;
    }

    function clearCelebration() {
      for (const id of celTimers) clearTimeout(id);
      celTimers = [];
      if (celScoreRaf) { cancelAnimationFrame(celScoreRaf); celScoreRaf = 0; }
      if (celCanvasRaf) { cancelAnimationFrame(celCanvasRaf); celCanvasRaf = 0; }
      celParticles = [];
      if (celCtx) celCtx.clearRect(0, 0, celCanvas.width, celCanvas.height);
      celebrationSettled = true;
      celebration.hidden = true;
      celebration.classList.remove('is-tier-masterpiece', 'is-tier-great', 'is-tier-good', 'is-tier-miss', 'is-peeking');
      victoryCard.setAttribute('aria-hidden', 'false');
      victoryCard.inert = false;
      peekBar.hidden = true;
      copyDailyBtn.hidden = true;
      copyDailyBtn.classList.remove('is-copied');
      copyDailyBtn.textContent = 'Copia risultato';
      victoryNotes.classList.remove('is-daily-list');
      dailySummaryVisible = false;
      for (const slot of starSlots) {
        slot.classList.remove('is-lit', 'is-popped');
      }
    }

    function clearDietCheckboxes() {
      const ids = ['pizza-gluten-free', 'pizza-lactose-free'];
      for (const id of ids) {
        const box = document.getElementById(id);
        if (box && box.checked) {
          box.checked = false;
          box.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      for (const box of document.querySelectorAll('#lactose-free-tastes input[type="checkbox"]')) {
        if (box.checked) {
          box.checked = false;
          box.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    }

    function resetToStandardBase(targetFormat = 'round') {
      const emptyBtn = $('#empty');
      if (!emptyBtn) return;
      silentReset = true;
      try {
        const searchInput = $('#search');
        if (searchInput && searchInput.value) {
          searchInput.value = '';
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const allFilterBtn = document.querySelector('#filters [data-filter="all"]');
        if (allFilterBtn && allFilterBtn.getAttribute('aria-pressed') !== 'true') {
          allFilterBtn.click();
        }
        const formatBtn = document.querySelector(`#format-picker [data-format="${targetFormat}"]`);
        if (formatBtn && formatBtn.getAttribute('aria-pressed') !== 'true') {
          formatBtn.click();
        }
        clearDietCheckboxes();
        if (targetFormat === 'half') {
          const tab1 = document.querySelector('#flavor-tabs [data-section="1"]');
          if (tab1) { tab1.click(); emptyBtn.click(); }
          const tab0 = document.querySelector('#flavor-tabs [data-section="0"]');
          if (tab0) { tab0.click(); emptyBtn.click(); }
        } else {
          emptyBtn.click();
        }
      } finally {
        silentReset = false;
      }
    }

    function rankFor(pts) {
      if (pts >= 900) return 'Maestro di Patù';
      if (pts >= 450) return 'Pizzaiolo';
      if (pts >= 180) return 'Aiuto Fornaio';
      return 'Apprendista';
    }

    function resetBakedVisual() {
      stage.classList.remove('is-oven-live');
      canvas.classList.remove('is-baked-perfect', 'is-baked-burnt');
    }

    function showFloat(text, negative = false) {
      const existing = [...document.querySelectorAll('.pbg-float-score')];
      // Keep at most 2 stacked score pills so consecutive bonuses never overlap
      while (existing.length >= 2) {
        existing.shift().remove();
      }
      const node = el('div', 'pbg-float-score' + (negative ? ' is-negative' : ''), text);
      if (existing.length > 0) {
        existing[0].style.top = '154px';
        node.style.top = '196px';
      } else {
        node.style.top = '154px';
      }
      document.body.append(node);
      setTimeout(() => node.remove(), 1350);
    }

    function cutLabel(slices) {
      if (!slices) return 'Intera';
      return `${slices} fette`;
    }

    function updateCutCard() {
      if (!challenge) return;
      const req = challenge.requestedSlices || 0;
      if (req === 0) {
        cutReqBadge.textContent = 'Richiesto: Intera (0 tagli)';
        cutStatus.textContent = cuts.length === 0
          ? 'Il cliente la vuole intera: premi Servi ora senza tagliarla.'
          : `Attenzione: hai fatto ${cuts.length} tagl${cuts.length === 1 ? 'io' : 'i'}, ma il cliente la voleva intera.`;
      } else {
        const needed = req / 2;
        cutReqBadge.textContent = `Richiesto: ${req} fette (${needed} tagli)`;
        cutStatus.textContent = cuts.length < needed
          ? `Trascina attraverso la pizza passando dal centro · Tagli: ${cuts.length} / ${needed}`
          : cuts.length === needed
            ? `Tagli completati (${cuts.length} / ${needed}): premi Servi ora per la valutazione.`
            : `Tagli extra (${cuts.length} / ${needed}): premi Annulla oppure Servi ora.`;
      }
      cutUndoBtn.disabled = cuts.length === 0;
    }

    function startInlineCut(bakeQuality) {
      currentBakeQuality = bakeQuality;
      cutPhaseActive = true;
      cuts = [];
      activeCut = null;
      idealCutGuides = 0;
      sliceSeparated = false;
      lastCutCallout = '';
      captureCutSnapshot();
      syncCutSize();
      cutCanvas.classList.add('is-active');
      stageTools.hidden = true;
      inlineOven.hidden = true;
      inlineCut.hidden = false;
      updateCutCard();
    }

    function closeInlineCut() {
      cutPhaseActive = false;
      activeCut = null;
      cutCanvas.classList.remove('is-active');
      inlineCut.hidden = true;
      stageTools.hidden = false;
    }

    function finishCuttingAndServe() {
      if (!cutPhaseActive || !challenge) return;
      const cutEval = evaluateCuts(cuts, challenge.requestedSlices || 0);
      lastCutPrecision = cutEval.pct;
      lastCutVerdict = cutEval.verdict;
      const showGuides = challenge.requestedSlices || 0;
      closeInlineCut();
      idealCutGuides = showGuides;
      renderCutOverlay();
      evaluateChallenge(currentBakeQuality, cutEval);
    }

    /* Keep #add-order label strictly synced ONLY in Challenge Mode */
    let updatingLabel = false;
    function syncAddOrderLabel() {
      if (updatingLabel || !challengeActive) return;
      if (addOrderBtn.textContent.includes('Inforna la pizza') && addOrderBtn.querySelector('kbd')) return;
      updatingLabel = true;
      addOrderBtn.innerHTML = '<span>Inforna la pizza</span><kbd>Spazio</kbd>';
      updatingLabel = false;
    }
    new MutationObserver(syncAddOrderLabel).observe(addOrderBtn, { childList: true, characterData: true, subtree: true });

    /* Ingredient drop FX + rising harmonic sound */
    document.addEventListener('click', (event) => {
      if (silentReset) return;
      const btn = event.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      audio.unlock();
      resetBakedVisual();
      const id = btn.dataset.ingredient;
      if (!P.byId[id]) return;
      if (btn.dataset.action === 'remove') {
        audio.playRemove();
      } else {
        audio.playDrop(P.byId[id].category, id, nextDropCombo());
        spawnIngredientDrop(id);
      }
    }, true);

    document.addEventListener('pointerup', (event) => {
      if (silentReset) return;
      if (!document.body.classList.contains('ingredient-dragging')) return;
      const rect = canvas.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
      const activeSource = document.querySelector('.ingredient-drag.is-grabbed');
      const id = activeSource?.dataset.ingredient || activeDragId;
      if (id && P.byId[id]) {
        audio.unlock();
        resetBakedVisual();
        audio.playDrop(P.byId[id].category, id, nextDropCombo());
        spawnIngredientDrop(id, event.clientX, event.clientY);
      }
    }, true);

    /* Live checklist updater (supports half-meter, dietary options, and well-done bake) */
    function makeCheckPill(text, done, isOpt = false) {
      const li = el('li', `pbg-check-pill${isOpt ? ' is-opt' : ''}${done ? ' is-done' : ''}`);
      if (done) {
        const iconWrap = el('span');
        iconWrap.innerHTML = ICONS.check;
        li.append(iconWrap.firstChild);
      }
      li.append(document.createTextNode(text));
      return li;
    }

    function renderChecklist() {
      if (!challenge || !ingredientsVisible) return;
      checkPills.replaceChildren();

      if (challenge.format === 'half' && Array.isArray(challenge.targets)) {
        const actualSections = parseSections();
        const directErr =
          diffServings(actualSections[0] || {}, challenge.targets[0]).totalDiff +
          diffServings(actualSections[1] || {}, challenge.targets[1]).totalDiff;
        const swapErr =
          diffServings(actualSections[1] || {}, challenge.targets[0]).totalDiff +
          diffServings(actualSections[0] || {}, challenge.targets[1]).totalDiff;
        const mapped = swapErr < directErr ? [actualSections[1] || {}, actualSections[0] || {}] : [actualSections[0] || {}, actualSections[1] || {}];

        challenge.targets.forEach((tgt, idx) => {
          const group = el('li', 'pbg-checklist-group');
          group.style.width = '100%';
          group.append(el('p', 'pbg-checklist-sub', `Metà ${idx + 1} · ${challenge.flavorTitles?.[idx] || ''}`));
          const row = el('ul', 'pbg-check-pills');
          const act = mapped[idx] || {};
          for (const [id, needed] of Object.entries(tgt)) {
            row.append(makeCheckPill(`${nameOf(id)}${needed === 2 ? ' ×2' : ''}`, (act[id] || 0) >= needed));
          }
          group.append(row);
          checkPills.append(group);
        });
      } else {
        const actual = parseServings();
        for (const [id, needed] of Object.entries(challenge.target)) {
          checkPills.append(makeCheckPill(`${nameOf(id)}${needed === 2 ? ' ×2' : ''}`, (actual[id] || 0) >= needed));
        }
      }

      if (challenge.requireGlutenFree) {
        checkPills.append(makeCheckPill('Senza glutine', Boolean($('#pizza-gluten-free')?.checked), true));
      }
      if (challenge.requireLactoseFree) {
        checkPills.append(makeCheckPill('Senza lattosio', Boolean($('#pizza-lactose-free')?.checked), true));
      }
      if (challenge.bakeStyle === 'well-done') {
        checkPills.append(makeCheckPill('Cottura ben cotta', false, true));
      }
    }
    new MutationObserver(() => {
      if (challengeActive && ingredientsVisible) renderChecklist();
    }).observe(canvas, { attributes: true, attributeFilter: ['data-servings', 'data-sections', 'data-active-section', 'data-format'] });
    const pizzaOptionsBox = $('#pizza-options');
    if (pizzaOptionsBox) {
      pizzaOptionsBox.addEventListener('change', () => {
        if (challengeActive && ingredientsVisible) renderChecklist();
      });
    }

    /* Challenge Order Generation (rich orders + Tavolata ½ metro + deterministic daily RNG) */
    const easyPool = ['marinara', 'margherita', 'funghi', 'wurstel', 'diavola', 'salsiccia', 'chips', 'prosciutella', 'bufalona'];
    const medPool = ['primavera', 'tonno-cipolla', 'contadina', 'tirolese', 'guancia', 'dolcepiccante', 'calabrese', 'campagnola', 'pepper-dry', 'ghiottona', 'golosa'];
    const hardPool = ['quattro-formaggi', 'prosciutto-funghi', 'quattro-stagioni', 'prelibatezza', 'capricciosa', 'bomba', 'pulcinella', 'sottobosco', 'caprese', 'fuoco', 'napoli', 'verdure', 'fume'];
    const customCombos = [
      { title: 'Su misura', prompt: 'Una bianca con funghi porcini, salsiccia fresca e grana a scaglie', target: { fior: 1, porcini: 1, sausage: 1, grana: 1 } },
      { title: 'Su misura', prompt: 'Una rossa senza mozzarella con acciughe, capperi e origano', target: { tomato: 1, anchovy: 1, caper: 1, oregano: 1 } },
      { title: 'Su misura', prompt: 'Una piccante con pomodoro, fior di latte, nduja calabrese e cipolla di Tropea', target: { tomato: 1, fior: 1, nduja: 1, tropea: 1 } },
      { title: 'Su misura', prompt: 'Bianca con pomodorini freschi, rucola, bresaola e grana a scaglie', target: { fior: 1, cherry: 1, rocket: 1, bresaola: 1, grana: 1 } }
    ];

    function pickRecipe(poolIds, rng = Math.random) {
      const list = poolIds.map((id) => P.menu.find((r) => r.id === id)).filter(Boolean);
      return list[Math.floor(rng() * list.length)];
    }

    function pickRequestedSlices(stepNum, rng = Math.random, forced = null) {
      if (forced !== null && forced !== undefined) return forced;
      if (nextForcedSlices !== null) {
        const val = nextForcedSlices;
        nextForcedSlices = null;
        return val;
      }
      const r = rng();
      if (r < 0.3) return 0;
      if (stepNum >= 3 && r > 0.85) return 6;
      return 4;
    }

    function formatOrderPrompt(basePrompt, { slices = 4, requireGlutenFree = false, requireLactoseFree = false, bakeStyle = 'standard' } = {}) {
      const extras = [];
      if (requireGlutenFree) extras.push('impasto senza glutine');
      if (requireLactoseFree) extras.push('mozzarella senza lattosio');
      if (bakeStyle === 'well-done') extras.push('ben cotta');
      if (slices === 0) extras.push('intera senza tagliarla');
      else extras.push(`tagliata in ${slices} fette`);
      return `${basePrompt}, ${extras.join(', ')}`;
    }

    function generateChallenge(stepNum, rng = Math.random, forcedSpec = null) {
      const spec = forcedSpec || nextForcedSpec;
      if (!forcedSpec && nextForcedSpec) nextForcedSpec = null;

      const makeHalf = spec?.format === 'half' || (spec?.format !== 'round' && stepNum > 0 && stepNum % 5 === 0);
      if (makeHalf) {
        const r0 = pickRecipe([...easyPool, ...medPool], rng);
        let r1 = pickRecipe([...easyPool, ...medPool], rng);
        let guard = 0;
        while (r1.id === r0.id && guard < 12) {
          r1 = pickRecipe([...easyPool, ...medPool], rng);
          guard += 1;
        }
        const bakeStyle = spec?.bakeStyle || (rng() < 0.35 ? 'well-done' : 'standard');
        return {
          title: `Tavolata: ${r0.name} / ${r1.name}`,
          prompt: `Tavolata ½ metro (×2 pt): ${r0.name} e ${r1.name}${bakeStyle === 'well-done' ? ', ben cotta' : ''}`,
          format: 'half',
          target: {},
          targets: [{ ...r0.servings }, { ...r1.servings }],
          flavorTitles: [r0.name, r1.name],
          requestedSlices: 0,
          requireGlutenFree: false,
          requireLactoseFree: false,
          bakeStyle,
          isTavolata: true,
          scoreMult: 2
        };
      }

      const useHard = spec?.pool === 'hard' ? true : spec?.pool === 'easy' ? false : spec?.pool === 'med' ? false : (challengeModeType === 'saturday' ? stepNum >= 4 : rng() < 0.35);
      const useMed = spec?.pool === 'med' ? true : spec?.pool === 'easy' ? false : (challengeModeType === 'saturday' ? stepNum >= 2 : rng() < 0.5);
      const pool = useHard ? hardPool : useMed ? medPool : easyPool;
      const kind = spec?.kind !== undefined ? spec.kind : (stepNum % 3);
      const requestedSlices = pickRequestedSlices(stepNum, rng, spec?.slices ?? null);

      let title;
      let basePrompt;
      let target;

      if (kind === 1) {
        const recipe = pickRecipe(pool, rng);
        title = recipe.name;
        basePrompt = `Una ${recipe.name} come nel menu`;
        target = { ...recipe.servings };
      } else if (kind === 2) {
        const recipe = pickRecipe(pool, rng);
        target = { ...recipe.servings };
        const twists = [
          { id: 'tropea', text: 'con cipolla di Tropea in più' },
          { id: 'rocket', text: 'con rucola' },
          { id: 'chili', text: 'con peperoncino' },
          { id: 'fior', text: 'con doppia porzione di fior di latte', double: true }
        ];
        const twist = twists.find((tw) => (tw.double ? target[tw.id] === 1 : !target[tw.id])) || twists[0];
        target[twist.id] = Math.min(2, (target[twist.id] || 0) + 1);
        title = `${recipe.name} variante`;
        basePrompt = `Una ${recipe.name} ${twist.text}`;
      } else {
        const c = customCombos[Math.floor(rng() * customCombos.length)];
        title = c.title;
        basePrompt = c.prompt;
        target = { ...c.target };
      }

      const requireGlutenFree = spec?.requireGlutenFree !== undefined
        ? Boolean(spec.requireGlutenFree)
        : (stepNum >= 2 && rng() < 0.18);

      const hasFior = (target.fior || 0) >= 1;
      const requireLactoseFree = spec?.requireLactoseFree !== undefined
        ? (Boolean(spec.requireLactoseFree) && hasFior)
        : (stepNum >= 2 && hasFior && rng() < 0.18);

      const bakeStyle = spec?.bakeStyle || (stepNum >= 2 && rng() < 0.25 ? 'well-done' : 'standard');

      return {
        title,
        prompt: formatOrderPrompt(basePrompt, { slices: requestedSlices, requireGlutenFree, requireLactoseFree, bakeStyle }),
        format: 'round',
        target,
        targets: null,
        flavorTitles: null,
        requestedSlices,
        requireGlutenFree,
        requireLactoseFree,
        bakeStyle,
        isTavolata: false,
        scoreMult: 1
      };
    }

    function buildDailyOrders(dateStr = todayKey()) {
      const rng = mulberry32(hashString(`pulcinella-banco-daily-${dateStr}`));
      const o1 = generateChallenge(1, rng, { format: 'round', pool: 'easy', kind: 1, slices: 4, requireGlutenFree: false, requireLactoseFree: false, bakeStyle: 'standard' });
      const o2raw = generateChallenge(2, rng, { format: 'round', pool: 'med', kind: 1, slices: 4, requireGlutenFree: false, requireLactoseFree: false, bakeStyle: 'standard' });
      const wantLf = (o2raw.target.fior || 0) >= 1 && rng() < 0.5;
      o2raw.requireGlutenFree = !wantLf;
      o2raw.requireLactoseFree = wantLf;
      o2raw.prompt = formatOrderPrompt(`Una ${o2raw.title} come nel menu`, {
        slices: o2raw.requestedSlices,
        requireGlutenFree: o2raw.requireGlutenFree,
        requireLactoseFree: o2raw.requireLactoseFree,
        bakeStyle: o2raw.bakeStyle
      });
      const o3 = generateChallenge(3, rng, { format: 'round', pool: 'med', kind: 2, slices: rng() < 0.45 ? 0 : 4, bakeStyle: 'well-done' });
      const o4 = generateChallenge(4, rng, { format: 'round', pool: 'hard', kind: rng() < 0.45 ? 0 : 1, slices: rng() < 0.65 ? 6 : 4 });
      const o5 = generateChallenge(5, rng, { format: 'half' });
      return [o1, o2raw, o3, o4, o5];
    }

    function timerLimit() {
      if (challengeModeType === 'classic') return 60;
      if (challengeModeType === 'daily') return challenge?.isTavolata ? 85 : 55;
      if (servedCount >= 6) return 26;
      if (servedCount >= 4) return 32;
      if (servedCount >= 2) return 38;
      return 45;
    }

    function updateBarMeta() {
      classicTab.setAttribute('aria-pressed', String(challengeModeType === 'classic'));
      saturdayTab.setAttribute('aria-pressed', String(challengeModeType === 'saturday'));
      dailyTab.setAttribute('aria-pressed', String(challengeModeType === 'daily'));
      rankLabel.textContent = challengeModeType === 'saturday'
        ? `Record ${bestScore}`
        : challengeModeType === 'daily'
          ? `Record oggi ${dailyBest}`
          : rankFor(score);

      const showCombo = challengeModeType === 'saturday' && (combo > 1 || nextTimerBonusSec > 0);
      comboBadge.hidden = !showCombo;
      if (showCombo) {
        comboBadge.textContent = nextTimerBonusSec > 0
          ? `Combo ×${combo} · +${nextTimerBonusSec}s`
          : `Combo ×${combo}`;
      }

      heartsWrap.hidden = challengeModeType !== 'saturday';
      if (!heartsWrap.hidden) {
        heartsWrap.replaceChildren();
        for (let i = 1; i <= 3; i++) {
          const holder = el('span');
          holder.innerHTML = ICONS.heart;
          const svg = holder.firstChild;
          if (i > lives) svg.classList.add('is-lost');
          heartsWrap.append(svg);
        }
      }
      scoreWrap.replaceChildren(document.createTextNode('Punti '), el('strong', '', String(score)));

      queueList.hidden = challengeModeType !== 'saturday' || !orderQueue.length;
      if (!queueList.hidden) {
        queueList.replaceChildren(el('span', '', 'In coda:'));
        for (const item of orderQueue.slice(0, 2)) {
          queueList.append(el('span', 'pbg-queue-item', item.title));
        }
      }
    }

    function stopTimer() {
      if (timerHandle) { clearInterval(timerHandle); timerHandle = 0; }
      comanda.classList.remove('is-urgent');
    }

    function startTimer(consumeBonus = true) {
      stopTimer();
      const bonus = consumeBonus && challengeModeType === 'saturday' ? nextTimerBonusSec : 0;
      if (consumeBonus && bonus > 0) nextTimerBonusSec = 0;
      timeMax = timerLimit() + bonus;
      timeLeft = timeMax;
      lastTickSec = Math.ceil(timeLeft);
      timerFill.style.transform = 'scaleX(1)';
      timerFill.classList.remove('is-low');
      timerNum.textContent = `${Math.ceil(timeLeft)}s`;
      if (bonus > 0) showFloat(`+${bonus}s ritmo Capolavoro!`);
      updateBarMeta();

      timerHandle = setInterval(() => {
        if (!challengeActive || shiftOver || inlineOvenActive || cutPhaseActive || resultVisible) return;
        timeLeft = Math.max(0, timeLeft - 0.5);
        timerFill.style.transform = `scaleX(${(timeLeft / timeMax).toFixed(3)})`;
        const sec = Math.ceil(timeLeft);
        timerNum.textContent = `${sec}s`;
        const low = timeLeft <= 10;
        timerFill.classList.toggle('is-low', low);
        comanda.classList.toggle('is-urgent', low && challengeModeType === 'saturday');
        if (low) {
          audio.setMusicMood('urgent');
          if (sec < lastTickSec && sec > 0) audio.playTick(sec);
        }
        lastTickSec = sec;

        if (timeLeft <= 0) {
          stopTimer();
          if (challengeModeType === 'saturday') loseHeart('Tempo scaduto');
        }
      }, 500);
    }

    function setIngredientsVisible(next) {
      ingredientsVisible = Boolean(next);
      checklist.hidden = !ingredientsVisible;
      viewIngBtn.setAttribute('aria-pressed', String(ingredientsVisible));
      viewIngBtn.textContent = ingredientsVisible ? 'Nascondi ingredienti' : 'Visualizza ingredienti';
      if (ingredientsVisible) {
        ingredientsOpenedThisOrder = true;
        renderChecklist();
      }
    }

    function closeInlineOven() {
      inlineOvenActive = false;
      pullHandler = null;
      cancelAnimationFrame(ovenRaf);
      ovenRaf = 0;
      clearTimeout(ovenOutTimer);
      ovenOutTimer = 0;
      clearInterval(steamTimer);
      steamTimer = 0;
      audio.stopOvenCrackle();
      inlineOven.hidden = true;
      stageTools.hidden = false;
      stage.classList.remove('is-oven-live', 'is-oven-in', 'is-oven-out');
      if (pizzaPreview) pizzaPreview.classList.remove('is-oven-glow');
    }

    function renderReqTags(ord) {
      reqTags.replaceChildren();
      if (!ord) { reqTags.hidden = true; return; }
      if (ord.isTavolata) reqTags.append(el('span', 'pbg-req-tag is-tavolata', 'Tavolata ½ metro · ×2'));
      if (ord.requireGlutenFree) reqTags.append(el('span', 'pbg-req-tag is-diet', 'Senza glutine'));
      if (ord.requireLactoseFree) reqTags.append(el('span', 'pbg-req-tag is-diet', 'Senza lattosio'));
      if (ord.bakeStyle === 'well-done') reqTags.append(el('span', 'pbg-req-tag is-bake', 'Ben cotta'));
      reqTags.hidden = reqTags.children.length === 0;
    }

    function syncOptionsHighlight(ord) {
      if (!pizzaOptionsBox) return;
      const needed = Boolean(ord && (ord.requireGlutenFree || ord.requireLactoseFree));
      pizzaOptionsBox.classList.toggle('pbg-options-requested', needed);
    }

    function loadNewChallenge() {
      clearCelebration();
      resultTier = null;
      closeInlineOven();
      closeInlineCut();
      clearCuts();
      resetBakedVisual();
      resultVisible = false;
      comanda.hidden = false;
      activeView.hidden = false;

      if (challengeModeType === 'daily') {
        if (!dailyOrders.length) dailyOrders = buildDailyOrders(dailyDateKey);
        challenge = dailyOrders[dailyIndex];
        roundCounter = dailyIndex + 1;
        comandaNum.textContent = `Turno del Giorno · ${dailyIndex + 1} / 5`;
      } else {
        roundCounter += 1;
        if (challengeModeType === 'saturday') {
          while (orderQueue.length < 3) orderQueue.push(generateChallenge(roundCounter + orderQueue.length));
          challenge = orderQueue.shift();
        } else {
          challenge = generateChallenge(roundCounter);
        }
        comandaNum.textContent = `Comanda ${roundCounter}`;
      }

      resetToStandardBase(challenge.format || 'round');
      currentOvenZone = BAKE_ZONES[challenge.bakeStyle === 'well-done' ? 'well-done' : 'standard'];
      renderReqTags(challenge);
      syncOptionsHighlight(challenge);

      cutTag.hidden = challenge.format === 'half';
      cutTag.textContent = `Taglio: ${cutLabel(challenge.requestedSlices)}`;
      cutTag.classList.toggle('is-whole', challenge.requestedSlices === 0);
      comandaPrompt.textContent = challenge.prompt;
      ingredientsOpenedThisOrder = false;
      setIngredientsVisible(false);
      updateBarMeta();
      audio.setMusicMood(challengeModeType === 'saturday' ? 'saturday' : 'classic');
      audio.resetMusicDuck();
      audio.playOrderBell();
      startTimer(true);
    }

    function startChallenge(modeType = challengeModeType) {
      challengeActive = true;
      shiftOver = false;
      challengeModeType = modeType;
      masterpieceStreak = 0;
      nextTimerBonusSec = 0;
      if (modeType === 'saturday') {
        score = 0;
        lives = 3;
        combo = 1;
        maxCombo = 1;
        servedCount = 0;
        roundCounter = 0;
        orderQueue = [];
      } else if (modeType === 'daily') {
        dailyDateKey = todayKey();
        dailyBest = Number(safeStorageGet(`pulcinella-banco-daily-${dailyDateKey}`, '0')) || 0;
        dailyOrders = buildDailyOrders(dailyDateKey);
        dailyIndex = 0;
        dailyResults = [];
        dailySummaryVisible = false;
        score = 0;
        combo = 1;
        maxCombo = 1;
        servedCount = 0;
        roundCounter = 0;
        orderQueue = [];
      }
      streak = 0;
      document.body.classList.add('pbg-challenge-mode');
      gameBar.hidden = false;
      comanda.hidden = false;
      const searchInput = $('#search');
      if (searchInput) {
        if (!searchOrigPlaceholder) searchOrigPlaceholder = searchInput.placeholder || '';
        if (!searchOrigPlaceholder.includes('/')) {
          searchInput.placeholder = `${searchOrigPlaceholder} (premi /)`;
        }
      }
      const addedNotice = $('#added-notice');
      const dismissNotice = $('#added-dismiss');
      if (addedNotice && !addedNotice.hidden && dismissNotice) dismissNotice.click();
      syncAddOrderLabel();
      audio.startMusic(modeType === 'saturday' ? 'saturday' : 'classic');
      loadNewChallenge();
    }

    function stopChallenge() {
      clearCelebration();
      resultTier = null;
      challengeActive = false;
      shiftOver = false;
      resultVisible = false;
      challenge = null;
      orderQueue = [];
      masterpieceStreak = 0;
      nextTimerBonusSec = 0;
      stopTimer();
      closeInlineOven();
      closeInlineCut();
      clearCuts();
      resetBakedVisual();
      syncOptionsHighlight(null);
      const searchInput = $('#search');
      if (searchInput && searchOrigPlaceholder) {
        searchInput.placeholder = searchOrigPlaceholder;
      }
      audio.stopMusic();
      document.body.classList.remove('pbg-challenge-mode');
      gameBar.hidden = true;
      comanda.hidden = true;
      updatingLabel = true;
      addOrderBtn.textContent = 'Aggiungi all’ordine';
      updatingLabel = false;
    }

    function startInlineOven(onFinish) {
      if (inlineOvenActive || cutPhaseActive) return;
      stopTimer();
      resetBakedVisual();
      resultVisible = false;

      const bakeKey = challenge?.bakeStyle === 'well-done' ? 'well-done' : 'standard';
      currentOvenZone = BAKE_ZONES[bakeKey];
      heatZone.style.left = `${(currentOvenZone.min * 100).toFixed(1)}%`;
      heatZone.style.width = `${((currentOvenZone.max - currentOvenZone.min) * 100).toFixed(1)}%`;
      heatOptimalLabel.textContent = currentOvenZone.label;

      if (reducedMotion()) {
        canvas.classList.add('is-baked-perfect');
        audio.playBell();
        onFinish('perfect');
        return;
      }

      inlineOvenActive = true;
      ovenStartedAt = performance.now();
      ovenGauge = 0;
      let zonePinged = false;
      heatNeedle.style.left = '0%';
      ovenPhase.textContent = 'Cruda';
      ovenPhase.className = 'pbg-oven-phase';
      stageTools.hidden = true;
      inlineCut.hidden = true;
      inlineOven.hidden = false;
      clearTimeout(ovenOutTimer);
      stage.classList.remove('is-oven-out');
      stage.classList.add('is-oven-live', 'is-oven-in');
      if (pizzaPreview) pizzaPreview.classList.add('is-oven-glow');
      audio.duckMusic(0.26, 0);
      audio.playOvenStart();
      audio.startOvenCrackle();
      spawnSteam(8);
      steamTimer = setInterval(() => spawnSteam(5), 420);

      const durationMs = challengeModeType === 'saturday' ? Math.max(1850, 2350 - servedCount * 45) : 2850;
      const t0 = performance.now();

      const finish = (quality) => {
        if (!inlineOvenActive) return;
        inlineOvenActive = false;
        pullHandler = null;
        cancelAnimationFrame(ovenRaf);
        ovenRaf = 0;
        clearInterval(steamTimer);
        steamTimer = 0;
        audio.stopOvenCrackle();
        audio.resetMusicDuck();
        stage.classList.remove('is-oven-live', 'is-oven-in');
        if (pizzaPreview) pizzaPreview.classList.remove('is-oven-glow');
        stage.classList.add('is-oven-out');
        clearTimeout(ovenOutTimer);
        ovenOutTimer = setTimeout(() => stage.classList.remove('is-oven-out'), 420);

        if (quality === 'burnt') {
          canvas.classList.add('is-baked-burnt');
          audio.playBurnt();
        } else if (quality === 'perfect') {
          canvas.classList.add('is-baked-perfect');
          audio.playPerfectBake();
          spawnSteam(12);
        } else {
          audio.playBell();
          spawnSteam(7);
        }
        setTimeout(() => {
          inlineOven.hidden = true;
          onFinish(quality);
        }, 260);
      };

      pullHandler = () => {
        const z = currentOvenZone;
        if (ovenGauge >= z.min && ovenGauge <= z.max) finish('perfect');
        else if (ovenGauge < z.rawMax) finish('raw');
        else if (ovenGauge > z.burntMin) finish('burnt');
        else finish('good');
      };

      const step = (now) => {
        if (!inlineOvenActive) return;
        const z = currentOvenZone;
        ovenGauge = Math.min(1, (now - t0) / durationMs);
        heatNeedle.style.left = `${(ovenGauge * 100).toFixed(2)}%`;
        if (ovenGauge >= z.min && ovenGauge <= z.max) {
          if (!zonePinged) { zonePinged = true; audio.playOvenZonePing(); }
          ovenPhase.textContent = challenge?.bakeStyle === 'well-done' ? 'Ben cotta perfetta' : 'Cottura perfetta';
          ovenPhase.className = 'pbg-oven-phase is-perfect';
        } else if (ovenGauge > z.burntMin) {
          ovenPhase.textContent = 'Troppo cotta';
          ovenPhase.className = 'pbg-oven-phase is-burnt';
        } else if (ovenGauge >= z.rawMax) {
          ovenPhase.textContent = 'Quasi pronta';
          ovenPhase.className = 'pbg-oven-phase';
        }
        if (ovenGauge >= 1) {
          finish(challengeModeType === 'saturday' ? 'burnt' : 'good');
          return;
        }
        ovenRaf = requestAnimationFrame(step);
      };
      ovenRaf = requestAnimationFrame(step);
    }

    function diffServings(actual, target) {
      const ids = new Set([...Object.keys(actual), ...Object.keys(target)]);
      const missing = [];
      const extra = [];
      let totalDiff = 0;
      for (const id of ids) {
        const a = actual[id] || 0;
        const t = target[id] || 0;
        if (t > a) { missing.push(`${nameOf(id)}${t === 2 ? ' (×2)' : ''}`); totalDiff += t - a; }
        else if (a > t) { extra.push(`${nameOf(id)}${a === 2 && t === 1 ? ' (1 di troppo)' : ''}`); totalDiff += a - t; }
      }
      return { missing, extra, totalDiff };
    }

    function renderCelebration({ stars, title, subtitle = '', tier = 'good', totalScore = 0, isShiftOver = false, isDailySummary = false, nextLabel = null, mult = 1, badges = [], notes = [] }) {
      clearCelebration();
      resultVisible = true;
      resultShownAt = performance.now();
      resultTier = tier;
      dailySummaryVisible = isDailySummary;
      comanda.hidden = true;
      celebration.hidden = false;
      celebration.classList.add(`is-tier-${tier}`);
      setPeeking(false);

      ribbonKicker.textContent = subtitle || (tier === 'masterpiece' ? 'Pizzaiolo Stellato' : tier === 'great' ? 'Servizio al top' : tier === 'good' ? 'Ci sei quasi' : 'Ordine incompleto');
      ribbonTitle.textContent = title;

      victoryScore.textContent = (isShiftOver || isDailySummary) ? `${totalScore} pt` : (totalScore > 0 ? `+${totalScore} pt` : '0 pt');
      victoryMult.hidden = !(mult > 1 && !isShiftOver && !isDailySummary);
      victoryMult.textContent = `×${mult}`;

      victoryBadges.replaceChildren();
      victoryBadges.hidden = badges.length === 0;
      badges.forEach((b, i) => {
        const chip = el('div', `pbg-victory-chip${b.accent ? ` is-${b.accent}` : ''}`);
        chip.style.setProperty('--bi', String(i));
        chip.append(el('span', 'pbg-chip-label', b.label), el('strong', 'pbg-chip-val', b.value));
        if (b.sub) chip.append(el('span', 'pbg-chip-sub', b.sub));
        victoryBadges.append(chip);
      });

      victoryNotes.replaceChildren();
      victoryNotes.classList.toggle('is-daily-list', isDailySummary);
      victoryNotes.hidden = notes.length === 0;
      const limit = isDailySummary ? 5 : 4;
      for (const n of notes.slice(0, limit)) {
        if (isDailySummary && n.right !== undefined) {
          const li = el('li', n.cls || '');
          li.append(el('span', '', n.text), el('strong', '', n.right));
          victoryNotes.append(li);
        } else {
          victoryNotes.append(el('li', n.cls || '', n.text));
        }
      }

      const label = nextLabel || (isShiftOver ? 'Nuovo turno' : isDailySummary ? 'Rigioca oggi' : 'Prossima comanda');
      resNextLabel.textContent = label;
      peekNextBtn.textContent = label;
      copyDailyBtn.hidden = !isDailySummary;
      resOrderBtn.hidden = isDailySummary;
      resRetryBtn.hidden = isShiftOver || isDailySummary || stars === 3;
      peekBtn.hidden = isShiftOver || isDailySummary;

      const applyFinalStars = () => {
        for (let i = 0; i < 3; i++) {
          const lit = i < stars;
          starSlots[i].classList.toggle('is-lit', lit);
          if (lit) starSlots[i].classList.add('is-popped');
        }
      };

      if (reducedMotion()) {
        applyFinalStars();
        celebrationSettled = true;
        audio.duckMusic(0.26, 1500);
        audio.playVictoryFanfare(tier);
        return;
      }

      celebrationSettled = false;
      audio.duckMusic(0.26, 1800);

      if (tier !== 'miss') launchCornerFountains(tier);

      for (let i = 0; i < 3; i++) {
        if (i < stars) {
          starSlots[i].classList.add('is-lit');
          celTimers.push(setTimeout(() => {
            if (!resultVisible) return;
            starSlots[i].classList.add('is-popped');
            audio.playStarSlam(i);
          }, 180 + i * 200));
        }
      }

      const targetVal = Math.max(0, Number(totalScore) || 0);
      victoryScore.textContent = (isShiftOver || isDailySummary) ? '0 pt' : (targetVal > 0 ? '+0 pt' : '0 pt');
      const t0 = performance.now();
      const scoreStep = (now) => {
        if (!resultVisible) return;
        const prog = Math.min(1, (now - t0) / 900);
        const eased = 1 - Math.pow(1 - prog, 3);
        const cur = Math.round(targetVal * eased);
        victoryScore.textContent = (isShiftOver || isDailySummary) ? `${cur} pt` : (targetVal > 0 ? `+${cur} pt` : '0 pt');
        if (prog < 1) {
          celScoreRaf = requestAnimationFrame(scoreStep);
        } else {
          celScoreRaf = 0;
          celebrationSettled = true;
          if (tier === 'masterpiece') launchCornerFountains('masterpiece');
          audio.playVictoryFanfare(tier);
        }
      };
      celScoreRaf = requestAnimationFrame(scoreStep);
    }

    function renderDailySummary() {
      const totalStars = dailyResults.reduce((acc, r) => acc + (r.stars || 0), 0);
      const cutItems = dailyResults.filter((r) => typeof r.cutPct === 'number' && !r.cutSkipped);
      const avgCut = cutItems.length ? Math.round(cutItems.reduce((a, r) => a + r.cutPct, 0) / cutItems.length) : 100;
      const isRecord = score > dailyBest;
      if (isRecord) {
        dailyBest = score;
        safeStorageSet(`pulcinella-banco-daily-${dailyDateKey}`, String(dailyBest));
      }
      updateBarMeta();

      const summaryLines = dailyResults.map((r, i) => `${i + 1}. ${r.title}: ${r.stars}/3 stelle, ${r.earned} pt${r.cutSkipped ? ' (½ metro)' : `, taglio ${r.cutPct}%`}`);
      lastCopiedDailyText = [
        `Pizzeria Pulcinella - Turno del Giorno (${formatDateIt(dailyDateKey)})`,
        `Totale: ${score} pt | Stelle: ${totalStars}/15 | Taglio medio: ${avgCut}% | Record oggi: ${dailyBest} pt`,
        ...summaryLines
      ].join('\n');

      const overallStars = totalStars >= 13 ? 3 : totalStars >= 9 ? 2 : totalStars >= 5 ? 1 : 0;
      const tier = overallStars === 3 ? 'masterpiece' : overallStars === 2 ? 'great' : overallStars === 1 ? 'good' : 'miss';

      renderCelebration({
        stars: overallStars,
        tier,
        isDailySummary: true,
        subtitle: `Turno del Giorno · ${formatDateIt(dailyDateKey)}`,
        title: isRecord ? 'Nuovo record di oggi!' : 'Turno completato!',
        totalScore: score,
        nextLabel: 'Rigioca oggi',
        badges: [
          { label: 'Stelle', value: `${totalStars}/15`, accent: totalStars >= 12 ? 'gold' : 'green' },
          { label: 'Media taglio', value: `${avgCut}%`, accent: avgCut >= 85 ? 'green' : '' },
          { label: 'Record oggi', value: `${dailyBest}`, accent: isRecord ? 'gold' : '' }
        ],
        notes: dailyResults.map((r, i) => ({
          cls: r.stars === 3 ? 'is-ok' : r.stars === 0 ? 'is-missing' : '',
          text: `${i + 1}. ${r.title}`,
          right: `${r.stars}/3 · ${r.earned} pt`
        }))
      });
    }

    function loseHeart(reason) {
      lives = Math.max(0, lives - 1);
      combo = 1;
      masterpieceStreak = 0;
      nextTimerBonusSec = 0;
      audio.playHeartLost();
      updateBarMeta();
      showFloat(reason, true);
      if (lives <= 0) {
        shiftOver = true;
        if (score > bestScore) { bestScore = score; safeStorageSet('pulcinella-banco-best', String(bestScore)); }
        updateBarMeta();
        renderCelebration({
          stars: 0,
          tier: 'miss',
          subtitle: 'Fine turno',
          title: 'Fine turno · Sabato Sera',
          totalScore: score,
          isShiftOver: true,
          badges: [
            { label: 'Record', value: `${bestScore}` },
            { label: 'Servite', value: `${servedCount}` },
            { label: 'Combo max', value: `×${maxCombo}` }
          ],
          notes: [{ cls: 'is-missing', text: reason }]
        });
      } else {
        setTimeout(() => { if (challengeActive && !shiftOver) loadNewChallenge(); }, 650);
      }
    }

    function evaluateChallenge(bakeQuality, cutEval) {
      if (!challenge) return;
      let diff = { missing: [], extra: [], totalDiff: 0 };
      let dietErrors = 0;
      let dietBonus = 0;
      const dietNotes = [];

      if (challenge.format === 'half' && Array.isArray(challenge.targets)) {
        const actualSections = parseSections();
        const d00 = diffServings(actualSections[0] || {}, challenge.targets[0]);
        const d11 = diffServings(actualSections[1] || {}, challenge.targets[1]);
        const d10 = diffServings(actualSections[1] || {}, challenge.targets[0]);
        const d01 = diffServings(actualSections[0] || {}, challenge.targets[1]);
        const useSwap = (d10.totalDiff + d01.totalDiff) < (d00.totalDiff + d11.totalDiff);
        const parts = useSwap ? [d10, d01] : [d00, d11];
        const missing = [];
        const extra = [];
        parts.forEach((p, idx) => {
          const prefix = `Metà ${idx + 1}: `;
          for (const m of p.missing) missing.push(prefix + m);
          for (const x of p.extra) extra.push(prefix + x);
        });
        diff = { missing, extra, totalDiff: parts[0].totalDiff + parts[1].totalDiff };
      } else {
        const actual = parseServings();
        diff = diffServings(actual, challenge.target);
        if (challenge.requireGlutenFree) {
          if ($('#pizza-gluten-free')?.checked) {
            dietBonus += 15;
          } else {
            dietErrors += 1;
            dietNotes.push({ cls: 'is-missing', text: 'Mancava opzione: Senza glutine' });
          }
        }
        if (challenge.requireLactoseFree) {
          if ($('#pizza-lactose-free')?.checked) {
            dietBonus += 15;
          } else {
            dietErrors += 1;
            dietNotes.push({ cls: 'is-missing', text: 'Mancava opzione: Mozzarella senza lattosio' });
          }
        }
        if ((challenge.requireGlutenFree || challenge.requireLactoseFree) && dietErrors === 0) {
          dietBonus = 30;
        }
      }

      const hasDietReq = Boolean(challenge.requireGlutenFree || challenge.requireLactoseFree);
      let stars = diff.totalDiff === 0 ? 3 : diff.totalDiff === 1 ? 2 : diff.totalDiff === 2 ? 1 : 0;
      if (dietErrors > 0) stars = Math.max(0, stars - dietErrors);
      if (bakeQuality === 'burnt' && stars > 1) stars -= 1;
      if (challenge.format !== 'half') {
        if (challenge.requestedSlices > 0 && cutEval.pct < 40 && stars > 1) stars -= 1;
        if (challenge.requestedSlices === 0 && !cutEval.ok && stars > 1) stars -= 1;
      }

      const cutPerfect = challenge.format === 'half' || cutEval.pct >= 88;
      const isPerfect = stars === 3 && bakeQuality === 'perfect' && cutPerfect && dietErrors === 0;
      const basePts = stars === 3 ? 100 : stars === 2 ? 60 : stars === 1 ? 25 : 0;
      const bakeBonus = bakeQuality === 'perfect' ? 50 : bakeQuality === 'good' ? 15 : 0;
      const cutBonus = challenge.format === 'half' ? 0 : cutEval.bonus;
      const speedBonus = stars >= 2 ? Math.round(timeLeft * 0.8) : 0;
      const memoryBonus = stars >= 2 && !ingredientsOpenedThisOrder ? 25 : 0;

      if (stars === 3) {
        streak += 1;
        servedCount += 1;
        combo = Math.min(4, combo + (isPerfect ? 1 : 0));
        if (combo > maxCombo) maxCombo = combo;
      } else {
        streak = 0;
        if (stars >= 1) servedCount += 1;
        combo = 1;
      }

      const comboMult = challengeModeType === 'saturday' ? combo : 1;
      const orderMult = challenge.scoreMult || 1;
      const mult = comboMult * orderMult;
      let earned = (basePts + bakeBonus + cutBonus + dietBonus + speedBonus + memoryBonus) * mult;
      score += earned;

      const rhythmBadges = [];
      if (challengeModeType === 'saturday') {
        if (isPerfect) {
          masterpieceStreak += 1;
          nextTimerBonusSec = 5;
          rhythmBadges.push({ label: 'Ritmo', value: '+5s', sub: 'Prossima', accent: 'green' });
          if (masterpieceStreak % 3 === 0) {
            if (lives < 3) {
              lives += 1;
              audio.playHeartRestore();
              rhythmBadges.push({ label: 'Serie ×3', value: '+1 Vita', sub: 'Recuperata', accent: 'green' });
              showFloat('+1 vita recuperata!');
            } else {
              earned += 75;
              score += 75;
              rhythmBadges.push({ label: 'Serie ×3', value: '+75 pt', sub: 'Vite piene', accent: 'gold' });
            }
          }
        } else {
          masterpieceStreak = 0;
          nextTimerBonusSec = 0;
        }
        if (score > bestScore) { bestScore = score; safeStorageSet('pulcinella-banco-best', String(bestScore)); }
        if (stars === 0 || bakeQuality === 'burnt') {
          lives = Math.max(0, lives - 1);
          audio.playHeartLost();
        }
      } else if (challengeModeType === 'daily') {
        dailyResults[dailyIndex] = {
          title: challenge.title,
          stars,
          earned,
          cutPct: challenge.format === 'half' ? null : cutEval.pct,
          cutSkipped: challenge.format === 'half'
        };
      } else {
        safeStorageSet('pulcinella-banco-score', String(score));
      }
      updateBarMeta();

      if (earned > 0) {
        showFloat(`+${earned} pt${mult > 1 ? ` (×${mult})` : ''}${isPerfect ? ' · Capolavoro!' : ''}`);
      }

      if (challengeModeType === 'saturday' && lives <= 0) {
        shiftOver = true;
        renderCelebration({
          stars,
          tier: 'miss',
          subtitle: 'Fine turno',
          title: 'Fine turno · Sabato Sera',
          totalScore: score,
          isShiftOver: true,
          badges: [
            { label: 'Record', value: `${bestScore}` },
            { label: 'Servite', value: `${servedCount}` },
            { label: 'Combo max', value: `×${maxCombo}` }
          ],
          notes: [{ cls: 'is-missing', text: bakeQuality === 'burnt' ? 'Pizza bruciata: finite le vite.' : 'Ordine errato: finite le vite.' }]
        });
        return;
      }

      const recipeRawStars = diff.totalDiff === 0 ? 3 : diff.totalDiff === 1 ? 2 : diff.totalDiff === 2 ? 1 : 0;
      const bakeSub = bakeQuality === 'perfect'
        ? (challenge.bakeStyle === 'well-done' ? 'Ben cotta' : 'Perfetta')
        : bakeQuality === 'good' ? 'Buona' : bakeQuality === 'raw' ? 'Indietro' : 'Bruciata';
      const recipeSub = diff.totalDiff === 0
        ? (stars < recipeRawStars ? 'Pen. extra' : 'Esatta')
        : `${diff.totalDiff} diff.`;
      const cutSub = challenge.format === 'half'
        ? 'Su pala'
        : challenge.requestedSlices === 0 ? (cutEval.ok ? 'Intera' : 'Tagliata') : `${cutEval.pct}%`;
      const tier = isPerfect ? 'masterpiece' : stars === 3 ? 'great' : stars >= 1 ? 'good' : 'miss';

      const meta = tier === 'masterpiece'
        ? { title: 'Capolavoro al banco!', subtitle: challenge.isTavolata ? 'Tavolata perfetta' : 'Pizzaiolo Stellato' }
        : tier === 'great'
          ? { title: 'Ottimo lavoro!', subtitle: 'Servizio al top' }
          : stars === 2
            ? { title: 'Quasi perfetta!', subtitle: 'Ci sei quasi' }
            : stars === 1
              ? { title: 'Buon tentativo!', subtitle: 'Riprova per 3 stelle' }
              : { title: 'Da rifare!', subtitle: 'Ordine incompleto' };

      const badges = [
        { label: 'Ricetta', value: basePts > 0 ? `+${basePts}` : '0', sub: recipeSub, accent: diff.totalDiff === 0 ? 'green' : '' },
        { label: 'Cottura', value: bakeBonus > 0 ? `+${bakeBonus}` : '0', sub: bakeSub, accent: bakeQuality === 'perfect' ? 'gold' : '' }
      ];
      if (challenge.format !== 'half') {
        badges.push({ label: 'Taglio', value: cutBonus > 0 ? `+${cutBonus}` : '0', sub: cutSub, accent: cutEval.pct >= 88 ? 'green' : '' });
      }
      if (hasDietReq) {
        badges.push({ label: 'Opzioni', value: dietErrors === 0 ? `+${dietBonus}` : '0', sub: dietErrors === 0 ? 'Esatte' : 'Mancanti', accent: dietErrors === 0 ? 'green' : 'red' });
      }
      if (challenge.isTavolata) {
        badges.push({ label: 'Tavolata', value: '×2', sub: '½ metro', accent: 'gold' });
      }
      if (memoryBonus > 0) badges.push({ label: 'Memoria', value: `+${memoryBonus}`, sub: 'Senza lista', accent: 'gold' });
      if (speedBonus > 0) badges.push({ label: 'Velocità', value: `+${speedBonus}`, sub: `${Math.ceil(timeLeft)}s` });
      if (comboMult > 1) badges.push({ label: 'Combo', value: `×${comboMult}`, sub: 'Sabato Sera', accent: 'red' });
      badges.push(...rhythmBadges);

      const notes = [];
      if (challenge.format !== 'half') {
        notes.push({ cls: cutEval.ok ? 'is-ok' : 'is-extra', text: `${challenge.requestedSlices === 0 ? `${cutEval.verdict} (${cutEval.pct}%)` : `Taglio ${cutEval.pct}% · ${cutEval.verdict}`}${cutBonus ? ` (+${cutBonus})` : ''}` });
      }
      if (diff.totalDiff === 0 && bakeQuality === 'perfect' && dietErrors === 0) {
        notes.unshift({ cls: 'is-ok', text: `${challenge.title} eseguita e sfornata al punto giusto.` });
      } else {
        if (bakeQuality === 'perfect') notes.push({ cls: 'is-ok', text: 'Cottura perfetta.' });
        else if (bakeQuality === 'burnt') notes.push({ cls: 'is-missing', text: 'Cottura oltre la zona dorata.' });
        else if (bakeQuality === 'raw') notes.push({ cls: 'is-extra', text: 'Sfornata un po’ presto.' });
        notes.push(...dietNotes);
        for (const m of diff.missing) notes.push({ cls: 'is-missing', text: `Mancava: ${m}` });
        for (const x of diff.extra) notes.push({ cls: 'is-extra', text: `In più: ${x}` });
      }

      const isDailyLast = challengeModeType === 'daily' && dailyIndex >= 4;
      renderCelebration({
        stars,
        tier,
        subtitle: meta.subtitle,
        title: meta.title,
        totalScore: earned,
        nextLabel: isDailyLast ? 'Riepilogo del turno' : null,
        mult,
        badges,
        notes
      });
    }

    function commitRealOrder() {
      bypassBake = true;
      addOrderBtn.click();
      bypassBake = false;
    }

    /* Event bindings */
    if (!existingToggle) {
      challengeToggle.addEventListener('click', () => {
        audio.unlock();
        startChallenge(challengeModeType);
      });
    }
    exitBarBtn.addEventListener('click', stopChallenge);
    classicTab.addEventListener('click', () => { if (challengeModeType !== 'classic') { audio.playUiClick(); startChallenge('classic'); } });
    saturdayTab.addEventListener('click', () => { if (challengeModeType !== 'saturday') { audio.playUiClick(); startChallenge('saturday'); } });
    dailyTab.addEventListener('click', () => { if (challengeModeType !== 'daily') { audio.playUiClick(); startChallenge('daily'); } });
    musicBtn.addEventListener('click', () => {
      audio.unlock();
      audio.setMusicEnabled(!audio.isMusicEnabled(), challengeActive && !shiftOver);
      syncMusicBtn();
      audio.playUiClick();
    });
    audioBtn.addEventListener('click', () => {
      audio.unlock();
      audio.setEnabled(!audio.isEnabled());
      syncAudioBtn();
    });
    viewIngBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playPaperFlip();
      setIngredientsVisible(!ingredientsVisible);
      viewIngBtn.blur();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        audio.stopMusic();
      } else if (challengeActive && !shiftOver && audio.isMusicEnabled()) {
        audio.startMusic(challengeModeType === 'saturday' ? 'saturday' : 'classic');
      }
    });
    skipBtn.addEventListener('click', () => {
      if (challengeModeType === 'saturday') {
        loseHeart('Comanda saltata');
      } else if (challengeModeType === 'daily') {
        dailyResults[dailyIndex] = {
          title: challenge?.title || `Comanda ${dailyIndex + 1}`,
          stars: 0,
          earned: 0,
          cutPct: challenge?.format === 'half' ? null : 0,
          cutSkipped: challenge?.format === 'half'
        };
        if (dailyIndex >= 4) renderDailySummary();
        else { dailyIndex += 1; loadNewChallenge(); }
      } else {
        loadNewChallenge();
      }
    });
    pullBtn.addEventListener('click', () => pullHandler?.());
    cutUndoBtn.addEventListener('click', () => {
      if (!cutPhaseActive || !cuts.length) return;
      cuts.pop();
      audio.playRemove();
      updateCutCard();
      renderCutOverlay();
    });
    serveBtn.addEventListener('click', finishCuttingAndServe);

    const goNextOrder = () => {
      audio.playUiClick();
      if (shiftOver) {
        startChallenge('saturday');
      } else if (challengeModeType === 'daily') {
        if (dailySummaryVisible) {
          startChallenge('daily');
        } else if (dailyIndex >= 4) {
          renderDailySummary();
        } else {
          dailyIndex += 1;
          loadNewChallenge();
        }
      } else {
        loadNewChallenge();
      }
    };
    copyDailyBtn.addEventListener('click', async () => {
      if (!lastCopiedDailyText) return;
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(lastCopiedDailyText);
          copied = true;
        }
      } catch {
        copied = false;
      }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = lastCopiedDailyText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.append(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          copied = true;
        } catch { /* ignore */ }
      }
      copyDailyBtn.classList.add('is-copied');
      copyDailyBtn.textContent = copied ? 'Copiato!' : 'Pronto';
      setTimeout(() => {
        if (dailySummaryVisible) {
          copyDailyBtn.classList.remove('is-copied');
          copyDailyBtn.textContent = 'Copia risultato';
        }
      }, 2000);
    });
    resNextBtn.addEventListener('click', goNextOrder);
    peekNextBtn.addEventListener('click', goNextOrder);
    peekBtn.addEventListener('click', () => {
      audio.playUiClick();
      setPeeking(true);
    });
    unpeekBtn.addEventListener('click', () => {
      audio.playUiClick();
      setPeeking(false);
    });
    resRetryBtn.addEventListener('click', () => {
      clearCelebration();
      resultTier = null;
      resultVisible = false;
      comanda.hidden = false;
      activeView.hidden = false;
      clearCuts();
      resetBakedVisual();
      startTimer(false);
    });
    resOrderBtn.addEventListener('click', commitRealOrder);

    function afterBake(quality) {
      if (challenge?.format === 'half') {
        lastCutPrecision = 100;
        lastCutVerdict = 'Servita su pala (½ metro)';
        evaluateChallenge(quality, { pct: 100, bonus: 0, verdict: lastCutVerdict, ok: true, skipped: true });
      } else {
        startInlineCut(quality);
      }
    }

    /* Intercept #add-order ONLY in Challenge Mode! Normal mode commits directly. */
    addOrderBtn.addEventListener('click', (event) => {
      if (!challengeActive || shiftOver || bypassBake || addOrderBtn.disabled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      audio.unlock();
      startInlineOven(afterBake);
    }, true);

    document.addEventListener('keydown', (event) => {
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      const inputType = tag === 'INPUT' ? (activeEl.type || '').toLowerCase() : '';
      const isTextField = tag === 'TEXTAREA' || activeEl?.isContentEditable || (tag === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(inputType));

      if (activeEl?.id === 'search' && event.key === 'Escape') {
        event.preventDefault();
        activeEl.value = '';
        activeEl.dispatchEvent(new Event('input', { bubbles: true }));
        activeEl.blur();
        return;
      }

      if (isTextField) return;

      if (challengeActive && !shiftOver && !inlineOvenActive && !cutPhaseActive && !resultVisible && event.key === '/') {
        event.preventDefault();
        const searchInput = $('#search');
        if (searchInput) {
          searchInput.focus();
          searchInput.select?.();
        }
        return;
      }

      if (challengeActive && resultVisible && !celebration.classList.contains('is-peeking') && !event.repeat && (event.code === 'Space' || event.code === 'Enter')) {
        if (performance.now() - resultShownAt >= 220) {
          event.preventDefault();
          event.stopPropagation();
          goNextOrder();
        }
        return;
      }

      if (challengeActive && !shiftOver && event.code === 'Space') {
        event.preventDefault();
        if (event.repeat) return;
        if (inlineOvenActive) {
          event.stopPropagation();
          if (performance.now() - ovenStartedAt >= 150) pullHandler?.();
        } else if (cutPhaseActive) {
          const req = challenge?.requestedSlices || 0;
          const needed = req / 2;
          if (req === 0 || cuts.length >= needed) {
            event.stopPropagation();
            finishCuttingAndServe();
          }
        } else if (!resultVisible && !addOrderBtn.disabled) {
          event.stopPropagation();
          if (activeEl && activeEl.tagName === 'BUTTON') {
            activeEl.blur();
          }
          audio.unlock();
          startInlineOven(afterBake);
        }
        return;
      }
      if (cutPhaseActive && event.code === 'Enter' && !event.repeat) {
        const req = challenge?.requestedSlices || 0;
        const needed = req / 2;
        if (req === 0 || cuts.length >= needed) {
          event.preventDefault();
          finishCuttingAndServe();
        }
      }
    }, true);

    window.PulcinellaBancoGame = {
      ready: true,
      version: 'v11',
      startChallenge: (mode) => {
        audio.unlock();
        startChallenge(mode || challengeModeType);
      },
      stopChallenge,
      resetWidths: resetPanelWidths,
      realPieceSizePx,
      setNextChallengeSlices(n) {
        nextForcedSlices = n === 0 || n === 4 || n === 6 ? n : null;
      },
      setNextChallengeSpec(spec) {
        nextForcedSpec = spec && typeof spec === 'object' ? { ...spec } : null;
      },
      getDailyOrders(dateStr = todayKey()) {
        return buildDailyOrders(dateStr).map((o) => ({
          title: o.title,
          format: o.format,
          requestedSlices: o.requestedSlices,
          requireGlutenFree: o.requireGlutenFree,
          requireLactoseFree: o.requireLactoseFree,
          bakeStyle: o.bakeStyle,
          isTavolata: o.isTavolata,
          target: { ...o.target },
          targets: o.targets ? o.targets.map((t) => ({ ...t })) : null
        }));
      },
      getState: () => {
        const stageRect = stage.getBoundingClientRect();
        return {
          version: 'v11',
          active: document.body.classList.contains('pbg-active'),
          layout: hasStudioLayout ? 'desktop-studio' : 'atelier',
          pizzaDiameterPx: Math.round(stageRect.width),
          pizzaCenterOffsetPx: Math.round((stageRect.left + stageRect.width / 2) - window.innerWidth / 2),
          sideWidthPx: sideWidth,
          leftWidthPx: Math.round(pantry.getBoundingClientRect().width),
          rightWidthPx: Math.round(recipePanel.getBoundingClientRect().width),
          recipeThumbsCount: recipeItems ? recipeItems.querySelectorAll('.recipe-row-thumb, .pbg-row-thumb').length : 0,
          lastDropSizePx,
          pageOverflowY: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          servings: parseServings(),
          sections: parseSections(),
          challengeActive,
          challengeModeType,
          challengeTitle: challenge?.title || null,
          challengeFormat: challenge?.format || null,
          challengeTarget: challenge ? { ...challenge.target } : null,
          challengeTargets: challenge?.targets ? challenge.targets.map((t) => ({ ...t })) : null,
          requireGlutenFree: Boolean(challenge?.requireGlutenFree),
          requireLactoseFree: Boolean(challenge?.requireLactoseFree),
          bakeStyle: challenge?.bakeStyle || 'standard',
          isTavolata: Boolean(challenge?.isTavolata),
          scoreMult: challenge?.scoreMult || 1,
          requestedSlices: challenge?.requestedSlices ?? null,
          cutPhaseActive,
          cutsMade: cuts.length,
          sliceSeparated,
          lastCutPrecision,
          lastCutVerdict,
          lastCutCallout,
          ingredientsVisible,
          inlineOvenActive,
          ovenGauge,
          ovenZoneMin: currentOvenZone.min,
          ovenZoneMax: currentOvenZone.max,
          timeMax,
          timeLeft,
          resultVisible,
          resultTier,
          peeking: celebration.classList.contains('is-peeking'),
          celebrationSettled,
          dailyDateKey,
          dailyIndex,
          dailyTotal: 5,
          dailyBest,
          dailySummaryVisible,
          lastCopiedDailyText,
          masterpieceStreak,
          nextTimerBonusSec,
          lives,
          combo,
          servedCount,
          score,
          bestScore,
          sfxEnabled: audio.isEnabled(),
          musicEnabled: audio.isMusicEnabled(),
          musicPlaying: audio.isMusicPlaying(),
          musicBpm: audio.getMusicBpm(),
          audioContextState: audio.getContextState(),
          audioPeakRms: audio.getPeakRms(),
          addOrderLabel: addOrderBtn.textContent.trim()
        };
      }
    };

    if (window.__pbgAutoStart) {
      window.__pbgAutoStart = false;
      audio.unlock();
      startChallenge('classic');
    }
  }

  function boot() {
    const check = () => {
      const loading = $('#loading');
      if (window.Pulcinella && window.PizzaFormats && $('#pizza-canvas') && (!loading || loading.hidden)) {
        start();
        return;
      }
      setTimeout(check, 80);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check, { once: true });
    else check();
  }

  boot();
})();
