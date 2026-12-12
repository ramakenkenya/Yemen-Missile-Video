// Time-parametrized quintic Hermite segments. Share velocity and acceleration
// at the intermediate framing marks so the crane never brakes mid-rise.
export const ease5 = (u) => {
  u = Math.max(0, Math.min(1, u));
  return u ** 3 * (10 + u * (-15 + 6 * u));
};
export function glide(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i],
    b = keys[i + 1],
    dt = b[0] - a[0],
    u = Math.max(0, Math.min(1, (t - a[0]) / dt));
  function velocity(k, j) {
    const prev = keys[k - 1],
      next = keys[k + 1];
    if (!prev || !next) return 0;
    const v = (keys[k][j] - prev[j]) / (keys[k][0] - prev[0]),
      w = (next[j] - keys[k][j]) / (next[0] - keys[k][0]);
    if (v * w <= 0) return 0;
    const mean = (next[j] - prev[j]) / (next[0] - prev[0]);
    return Math.sign(v) * Math.min(Math.abs(mean), 1.65 * Math.abs(v), 1.65 * Math.abs(w));
  }
  return a.slice(1).map((value, j) => {
    const v0 = velocity(i, j + 1),
      v1 = velocity(i + 1, j + 1);
    return (
      value +
      (b[j + 1] - value) * ease5(u) +
      dt * (v0 * u * (1 - u) ** 3 * (1 + 3 * u) - v1 * (1 - u) * u ** 3 * (4 - 3 * u))
    );
  });
}
export const openingKeys = [
  [2.1, -3.63, 2.6, -2.28, -3.85, 0.99, 1, 42],
  [3.08, -3.78, 1.34, -1.08, -3.9, 0.94, 1, 53],
  [5.85, -3.91, 1.31, -1.05, -3.88, 0.94, 1, 52],
  [6.46, -3.92, 1.34, -1.07, -3.88, 0.96, 1, 52],
  [7.63, -2.66, 5.45, 0.24, -3.3, 0.74, 1.1, 45],
  [9.08, 1, 8.68, 13.1, 0.06, 0.3, 0.2, 38],
  [10.5, 1.05, 8.78, 13.28, 0.1, 0.3, 0.18, 38],
];
