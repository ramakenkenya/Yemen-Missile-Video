# The Last Key

[Play in landscape](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=key&format=landscape) · [Play in portrait](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=key&format=portrait) · [Walk at dusk](https://ramakenkenya.github.io/Yemen-Missile-Video/walk.html?detail=courtyard&light=dusk)

Choose **Play with sound** to start the 12-second scene. Switch the score off to test the story without audio. Step by 1/24 second or copy a link to a paused composition. A 4K export is a still PNG. Existing MP4s are unchanged. The set uses Three.js geometry, skinned meshes, procedural surfaces and light. The silhouettes are a second view of the same desk. No image-generation or video-generation service supplies the frames.

## The cut

| Seconds | Picture and sound |
| --- | --- |
| 0–2 | Orchard shade moves across linen. Typing is audible before we enter. |
| 2–4.25 | The reader lifts the sheet. The lit corner holds while the light on the editor fades with the tilt. |
| 4.25–5.58 | The last keystroke lands at 4.38. The editor looks up and nods in the gap. |
| 5.58–6 | Cut back to the reader’s reply. |
| 6–9.38 | Rise from the desk to the book. An ink stroke draws across the citation. |
| 9.38–12 | Hold the full spread through the last note. |

The player follows the original 48 kHz stereo WAV. In a slow browser, playback can skip visual frames to keep pace with sound. Preview resolution drops after repeated slow frames. Pause to recover detail. The separate **Scene sound** control in the other studies and free walk combines wind with synthesised leaves, linen, typing and paper. Their balance changes with the camera or the visitor’s position. These are illustrative sound effects.

## Six ways to light the set

The menu in Camera studies and Free walk changes the same scene. Link a setting with the light query parameter. The following views are useful for comparison.

- [Morning](../studio/?shot=towers&light=morning&t=2) gives the courtyard long shadows.
- [Passing clouds](../studio/?shot=desk&light=cloud&t=1.55) moves a band of shade over the room. Play to watch the tilt.
- [Dusty afternoon](../studio/?shot=orchard&light=dust) deepens the warm haze.
- [Dusk](../studio/?shot=towers&light=dusk&t=2) puts the roofs against an orange sky.
- [Night](../studio/?shot=towers&light=night&t=2) lights individual panes at different intensities.
- [Interior focus](../studio/?shot=reader&light=interior&t=2.12) pools light over the desk.

## What changed in the model

- The report, printed inserts and loose page share a deterministic fibre pattern. Two faces show ink through the thin sheet. The miniature uses layered stone contours, mineral grain, softened earthen corners, varied plaster, roof caps and grit.
- Recessed glazing has deeper jambs and varied warm emission. The cup keeps its glossy glaze against worn wood, matte foliage, woven clothing and softer skin highlights.
- A shared clock drives ground dust, linen, gathered cloth, indoor motes, leaf twist, loose clothing, page flutter and a small wrist correction. Both wrists and the sheet share the correction. Leaf movement is applied to the shadow pass too.
- Orchard shade is a procedural branch pattern on the linen. A small animated fill approximates reflected paper light. Those effects are art-directed approximations. The sky, distance fog and terrain shade remain adjustable independently of the actor clock.
- Run `npm test` to check the cast, camera paths, rewind, lighting, soundtrack duration and cue timing.
