// Gobble Getaway — sound: every effect is a small WebAudio oscillator phrase.
// One job: turn game events into sounds. No audio files, no network, and the
// AudioContext is created on the first user gesture, so browsers allow it.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // One note: an oscillator with a pitch glide and a volume envelope.
  function note({ type = 'sine', from = 440, to = null, at = 0, dur = 0.12, vol = 0.15 }) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + at;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },

    // The turkey's gobble: two low square blips, the game's signature sound.
    gobble() { note({ type: 'square', from: 220, to: 160, dur: 0.09, vol: 0.1 }); note({ type: 'square', from: 190, to: 130, at: 0.1, dur: 0.11, vol: 0.1 }); },
    jump() { note({ type: 'sine', from: 300, to: 620, dur: 0.14, vol: 0.12 }); },
    dash() { note({ type: 'sawtooth', from: 500, to: 900, dur: 0.1, vol: 0.07 }); },
    corn() { note({ type: 'sine', from: 880, to: 1320, dur: 0.1, vol: 0.12 }); note({ type: 'sine', from: 1320, to: 1760, at: 0.07, dur: 0.09, vol: 0.1 }); },
    // A falling knife whistles down.
    knifeDrop() { note({ type: 'square', from: 1400, to: 300, dur: 0.22, vol: 0.06 }); },
    hurt() { note({ type: 'sawtooth', from: 320, to: 70, dur: 0.28, vol: 0.16 }); },
    // The farmer spots the turkey: a sharp two-note alarm.
    spotted() { note({ type: 'square', from: 660, to: 660, dur: 0.09, vol: 0.1 }); note({ type: 'square', from: 880, to: 880, at: 0.11, dur: 0.12, vol: 0.1 }); },
    cornered() { note({ type: 'square', from: 520, to: 520, dur: 0.08, vol: 0.1 }); note({ type: 'square', from: 520, to: 520, at: 0.1, dur: 0.08, vol: 0.1 }); note({ type: 'square', from: 780, to: 780, at: 0.2, dur: 0.14, vol: 0.1 }); },
    stage() { [523, 659, 784].forEach((f, i) => note({ type: 'triangle', from: f, at: i * 0.09, dur: 0.14, vol: 0.12 })); },
    caught() { [392, 311, 233, 175].forEach((f, i) => note({ type: 'sawtooth', from: f, at: i * 0.13, dur: 0.16, vol: 0.12 })); },
    escaped() { [523, 659, 784, 1047, 1319].forEach((f, i) => note({ type: 'triangle', from: f, at: i * 0.1, dur: 0.18, vol: 0.13 })); },
    click() { note({ type: 'sine', from: 700, to: 900, dur: 0.05, vol: 0.08 }); },
  };
}
