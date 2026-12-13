// Local foley for the interactive cameras. The scored cut has its own fixed mix.
import { gust } from './desert-wind.js';
export function roomTone() {
  let ctx,
    mix,
    hiss,
    cloth,
    noise,
    previous = null;
  const taps = [
    0.07, 0.16, 0.42, 0.71, 0.85, 1.28, 1.47, 1.59, 1.88, 2.09, 2.38, 5.19, 5.37, 5.48, 5.81, 6.15, 6.36,
    6.65, 6.89,
  ];
  function start() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      mix = ctx.createGain();
      mix.gain.value = 0;
      mix.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const pcm = noise.getChannelData(0);
      let seed = 377;
      for (let i = 0; i < pcm.length; i++) pcm[i] = (seed = Math.imul(seed, 16807) >>> 0) / 2147483648 - 1;
      function air(freq, pan) {
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          g = ctx.createGain();
        const stereo = ctx.createStereoPanner();
        stereo.pan.value = pan;
        src.buffer = noise;
        src.loop = true;
        src.playbackRate.value = 1 + pan * 0.1;
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = 0.84;
        g.gain.value = 0;
        src.connect(filter).connect(g).connect(stereo).connect(mix);
        src.start();
        return g.gain;
      }
      hiss = air(4750, -0.36);
      cloth = air(420, 0.32);
    }
    ctx.resume().catch(() => {});
  }
  function accent(freq, vol, duration, pan, grain = false) {
    const time = ctx.currentTime,
      env = ctx.createGain(),
      p = ctx.createStereoPanner();
    p.pan.value = pan;
    const src = grain ? ctx.createBufferSource() : ctx.createOscillator();
    if (grain) {
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      src.connect(filter).connect(env);
    } else {
      src.frequency.setValueAtTime(freq, time);
      src.frequency.exponentialRampToValueAtTime(freq * 0.72, time + duration);
      src.connect(env);
    }
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(vol, time + duration * 0.1);
    env.gain.exponentialRampToValueAtTime(0.00001, time + duration);
    env.connect(p).connect(mix);
    src.start(time);
    src.stop(time + duration + 0.01);
  }
  function update(t, enabled, { near = 0, leaf = 0, linen = 0, pan = -0.32 } = {}) {
    if (!ctx) return;
    if (!enabled) {
      if (previous !== null) mix.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
      previous = null;
      return;
    }
    if (previous === t) return;
    const wind = gust(t + 0.12);
    mix.gain.setTargetAtTime(0.86, ctx.currentTime, 0.019);
    hiss.setTargetAtTime(0.047 * leaf * wind * (0.58 + 0.36 * Math.sin(t * 17)), ctx.currentTime, 0.08);
    cloth.setTargetAtTime(0.11 * linen * wind * (0.66 + 0.26 * Math.cos(t * 8)), ctx.currentTime, 0.09);
    if (previous !== null && t > previous && t - previous < 0.28 && near > 0.01) {
      const crossed = (q) => Math.floor((previous - q) / 7.2) < Math.floor((t - q) / 7.2);
      const hit = taps.find(crossed);
      if (hit) {
        const amt = near * (hit === 2.38 ? 1.3 : 0.82);
        accent(334 + 32 * Math.sin(hit * 15), 0.065 * amt, 0.073, pan);
        accent(2650, 0.041 * amt, 0.048, pan, true);
      }
      for (const q of [0.73, 1, 1.62, 4.21, 4.53, 4.92])
        if (crossed(q)) accent(2630 + 400 * Math.cos(q * 14), 0.062 * near, 0.28, -pan, true);
    }
    previous = t;
  }
  return { start, update };
}
