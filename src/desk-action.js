// Local time of the same rehearsal, seen directly or projected into the linen.
const smooth = (t, a, b) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
export function deskBeat(time) {
  const t = ((time % 7.2) + 7.2) % 7.2;
  const lift = smooth(t, 0.63, 1.55) * (1 - smooth(t, 4.18, 5.04));
  const point = smooth(t, 1.62, 2.35) * (1 - smooth(t, 3.3, 4.05));
  const enter = smooth(t, 2.21, 2.38) * (1 - smooth(t, 2.46, 2.67));
  const checked = smooth(t, 2.94, 3.1) * (1 - smooth(t, 6.0, 6.8));
  const typing = 1 - smooth(t, 2.25, 2.41) * (1 - smooth(t, 4.42, 5.1));
  // The editor notices the page, stops typing, then nods. The reader waits
  // for the nod before meeting the editor's eyes and returning to the page.
  const attend = smooth(t, 2.28, 2.42) * (1 - smooth(t, 4.21, 4.48));
  const nod = smooth(t, 3.11, 3.32) * (1 - smooth(t, 3.33, 3.63));
  const reply = smooth(t, 3.31, 3.47) * (1 - smooth(t, 3.86, 4.08));
  return {
    attend,
    nod,
    reply,
    t,
    lift,
    point,
    enter,
    checked,
    typing,
    review: smooth(t, 0.72, 1.35) * (1 - smooth(t, 3.76, 4.5)),
  };
}
