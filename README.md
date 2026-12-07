# The report comes alive
A browser film set by Rama Ken. An illustrated northern Yemen landscape unfolds on a printed report. Stage two visits to the same desk, travel through the orchard and reveal three editorial cards. This is a silent, 40-second camera study.

![The illustrated report spread with orchard, miniature room and earthen towers](docs/set-preview.jpg)

## Open the set

Serve this directory over HTTP and open the local URL. No install, build, API key or asset downloads are required. The scene uses WebGL 2. All modules and the pinned Three.js runtime ship with the project.

    python3 -m http.server 8000

Open http://localhost:8000. For future GitHub Pages hosting, the static entry is the root index.html. Pages has not been configured by this project.

## Film and explore

| Control | Action |
| --- | --- |
| Play sequence / Pause | Run the directed pass or pause on a frame. |
| Timeline | Scrub the cameras, performers and paper props together. |
| Numbered bookmark or keys 1–7 | Jump to a composed shot. The program and archive bookmarks show the open props. |
| Drag, right-drag, scroll | Orbit, pan and dolly. On touch screens, drag with one finger or pinch with two. |
| Explore | Stop the timeline and keep the current camera. Dragging the canvas also enters this mode. |
| Clean frame or H | Hide the interface for filming. Escape, H or double-tapping/double-clicking the canvas restores it where supported. A Show controls button remains available. |

Use `?t=20.8&clean` for a repeatable clean frame or `?shot=orchard` for a camera entry. The default view opens on the whole spread; Play starts the first sequence at the desk.

## Direct the next shot

- **src/set.js** contains the seeded, editable Three.js scenery. Repeated leaves, fruit, windows and stone use GPU instancing. The handoff, card hinges, account notice and toolkit are updated from time in seconds.
- **src/shots.js** holds camera positions, targets, lenses, timings and prop cues. The desk and return shot share the same camera placement.
- **src/main.js** controls orbit, scrubbing, playback, clean framing and aspect-ratio adjustments.
- **vendor/** contains Three.js 0.180.0 and OrbitControls under the included MIT licence. The OrbitControls import points to the local runtime.
- Run `node --test tests/*.test.js` for camera, cue and scene-state checks.

## Editorial and production scope

The interior and village are designed miniatures. Saʿdah is a regional visual reference. There is no identified facility or geolocated field-test site. The program cards name the reported categories. The range is a stated goal, and the glide vehicle is a proposal. The book includes an independently typeset source credit for [Anthropic’s September 2026 report](https://www.anthropic.com/threat-intelligence-report-september-2026).

The build contains no narration, sound mix, map fly-in or finished film export. The original 4K footage and storyboard are visual references and are not redistributed here.
