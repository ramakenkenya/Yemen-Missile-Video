// Start audio in a user gesture. Match the loop to the scene after seeks, tabs
// returning from the background, and slow frames on a handheld device.
import { roomTone } from './room-tone.js';
import { gust } from './desert-wind.js';
export function windListen(button, clock, active = () => true, perspective = () => ({})) {
  const room = roomTone();
  const audio = new Audio(new URL('../assets/audio/desert-wind.mp3', import.meta.url).href);
  audio.loop = true;
  audio.preload = 'none';
  let enabled = false,
    pending = false,
    epoch = 0;
  function label() {
    button.textContent = enabled ? 'Scene sound on' : 'Scene sound off';
    button.setAttribute('aria-pressed', String(enabled));
  }
  function sync() {
    const should = enabled && active() && !document.hidden;
    const t = clock(),
      view = perspective();
    room.update(t, should, view);
    if (!should) {
      if (!audio.paused || pending) {
        epoch++;
        pending = false;
        audio.pause();
      }
      return;
    }
    audio.volume = (0.65 + 0.33 * gust(t + 0.15)) * (1 - 0.63 * (view.near || 0));
    const target = ((t % 24) + 24) % 24;
    if (Number.isFinite(audio.duration)) {
      const diff = Math.abs(audio.currentTime - target);
      if (Math.min(diff, Math.abs(24 - diff)) > 0.38) audio.currentTime = target;
    }
    if (audio.paused && !pending) {
      let e = ++epoch;
      pending = true;
      audio
        .play()
        .catch(() => {
          if (e === epoch) {
            enabled = false;
            label();
          }
        })
        .finally(() => {
          if (e === epoch) pending = false;
        });
    }
  }
  button.onclick = () => {
    enabled = !enabled;
    if (enabled) room.start();
    label();
    sync();
  };
  document.addEventListener('visibilitychange', sync);
  audio.addEventListener('loadedmetadata', sync);
  label();
  return sync;
}
