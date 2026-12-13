// Shared stock for loose notes, printed inserts and both folios. Never consume the set RNG.
export function fibres(ctx, w, h) {
  let seed = 7799;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  ctx.save();
  for (let i = 0; i < (w * h) / 58; i++) {
    let x = r() * w,
      y = r() * h,
      dx = (r() - 0.45) * 12,
      dy = (r() - 0.5) * 6;
    ctx.strokeStyle = r() < 0.52 ? 'rgba(122,72,33,.16)' : 'rgba(255,255,251,.55)';
    ctx.lineWidth = 0.3 + r() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + dx * 0.55, y + dy * 0.6 + 0.9, x + dx, y + dy);
    ctx.stroke();
  }
  ctx.restore();
}
