// The Lighthouse Keeper's Last Light — every sound is synthesized with WebAudio: no audio
// files, no network, nothing to load. A tiny helper builds short oscillator envelopes; the
// named sounds are one-liners on top of it. The context is created on the first user gesture
// (browsers forbid sound before one), and M or the speaker button mutes everything.

/** Note frequencies (equal temperament, A4 = 440). */
const NOTE = {
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25,
  D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5, G6: 1568.0,
};

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let thunderTimer = null;

  /** Build the context and master gain on first use (called from a user gesture). */
  function ensure() {
    if (ctx !== null) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  /** One oscillator note: frequency, waveform, start delay, length, peak volume, slide-to. */
  function tone(freq, { type = 'sine', at = 0, dur = 0.15, vol = 0.2, slideTo = null } = {}) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Filtered noise: a burst (thunder, rain) or a swell (pouring oil). */
  function noise({ at = 0, dur = 0.5, vol = 0.2, freq = 800, type = 'lowpass', q = 1 } = {}) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + at;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur);
  }

  const sounds = {
    /** A soft UI blip for any ordinary click. */
    click() {
      tone(660, { type: 'triangle', dur: 0.07, vol: 0.12 });
    },
    /** Two-note chime when something joins the inventory. */
    pickup() {
      tone(NOTE.E5, { dur: 0.12, vol: 0.18 });
      tone(NOTE.A5, { at: 0.09, dur: 0.2, vol: 0.18 });
    },
    /** A low buzz for a locked drawer or a wrong item. */
    error() {
      tone(110, { type: 'sawtooth', dur: 0.18, vol: 0.1, slideTo: 82 });
    },
    /** A metallic clunk: the key turning in the drawer. */
    unlock() {
      tone(220, { type: 'triangle', dur: 0.1, vol: 0.2, slideTo: 180 });
      tone(330, { type: 'triangle', at: 0.07, dur: 0.16, vol: 0.16 });
      noise({ at: 0, dur: 0.08, vol: 0.08, freq: 2400, type: 'highpass' });
    },
    /** The lens sliding home: a glassy ping. */
    fit() {
      tone(NOTE.C6, { dur: 0.25, vol: 0.14 });
      tone(NOTE.G5, { at: 0.08, dur: 0.3, vol: 0.12 });
    },
    /** Oil pouring: a filtered-noise swell with a low glug. */
    pour() {
      noise({ dur: 0.7, vol: 0.12, freq: 500 });
      tone(180, { type: 'sine', dur: 0.5, vol: 0.08, slideTo: 120 });
    },
    /** Brine's purr: a low trembling hum. */
    purr() {
      if (!ensure() || muted) return;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 55;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 22;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 18;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      lfo.start(t0);
      osc.stop(t0 + 1.4);
      lfo.stop(t0 + 1.4);
    },
    /** Lighting the lamp: a match strike, then a warm rising chord. */
    light() {
      noise({ dur: 0.12, vol: 0.14, freq: 3000, type: 'highpass' });
      tone(NOTE.C4, { at: 0.1, dur: 0.5, vol: 0.12 });
      tone(NOTE.E4, { at: 0.18, dur: 0.5, vol: 0.12 });
      tone(NOTE.G4, { at: 0.26, dur: 0.6, vol: 0.12 });
      tone(NOTE.C5, { at: 0.34, dur: 0.9, vol: 0.14 });
    },
    /** Thunder: a low rumble, called by the storm timer. */
    thunder() {
      noise({ dur: 1.6, vol: 0.22, freq: 140 });
    },
    /** The win fanfare: a rising major arpeggio with a held top note. */
    fanfare() {
      const seq = [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6, NOTE.E6];
      seq.forEach((freq, i) => tone(freq, { at: i * 0.13, dur: i === seq.length - 1 ? 1.1 : 0.3, vol: 0.16 }));
    },
  };

  return {
    /** Call from any user gesture so later sounds are allowed. */
    unlock() {
      ensure();
    },
    /** Play a named sound; unknown names are a plain click. */
    play(name) {
      if (muted) return;
      (sounds[name] ?? sounds.click)();
    },
    get muted() {
      return muted;
    },
    setMuted(value) {
      muted = value;
      if (master !== null) master.gain.value = value ? 0 : 0.5;
    },
    /** Distant thunder every 8-14 seconds while the lamp is dark; stops once it is lit. */
    startStorm(onFlash) {
      this.stopStorm();
      const schedule = () => {
        thunderTimer = window.setTimeout(() => {
          if (muted === false) sounds.thunder();
          if (onFlash) onFlash();
          schedule();
        }, 8000 + Math.random() * 6000);
      };
      schedule();
    },
    stopStorm() {
      if (thunderTimer !== null) {
        window.clearTimeout(thunderTimer);
        thunderTimer = null;
      }
    },
  };
}
