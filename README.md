# The report comes alive
A browser film set by Rama Ken. An illustrated northern Yemen landscape unfolds on a printed report. Stage two visits to the same desk, travel through the orchard and reveal three editorial cards. The original 40-second camera study remains available alongside the full film.

![The illustrated report spread with orchard, miniature room and earthen towers](docs/set-preview.jpg)

## Compare The Last Key

[Version A · Original](https://ramakenkenya.github.io/Yemen-Missile-Video/last-key/?v=A) · [Version B · Atmosphere](https://ramakenkenya.github.io/Yemen-Missile-Video/last-key/?v=B) · [Version C · Cinema](https://ramakenkenya.github.io/Yemen-Missile-Video/last-key/?v=C)

Switch versions at the same frame with A, B or C. Compare the light on the linen, the reader’s grip, the editor’s glance and the pullback to the book. [Rendering and playback notes](docs/key-comparison.md)

## The Last Key · December 13

[Play the new 12-second 3D cut](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=key) · [Portrait](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=key&format=portrait) · [Lighting and sound notes](docs/last-key.md)

Use **Play with sound** for the original stereo score. The camera studio and free walk now offer morning, cloud, dust, dusk, night and interior light. The eight individual camera studies remain available alongside the new cut.

## Camera studies

[Review the eight live cameras](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/) · [Inspect the reader’s grip](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=reader&t=2.25) · [Read the production notes](./docs/world-update.md)

Switch between landscape and portrait, step by 1/24 second, copy a link to a paused frame, or export a 4K still. The live pages share the revised 3D scene. Previously rendered videos retain their original pictures.

## Full film
     
[Play the complete 86.5-second sequence](./film/?play=1). Jump to any of ten scenes, scrub by time, enable original foley, or read the transcript. The opening uses the same globe descent, miniature room and report reveal as the standalone intro. The full cut leaves the voice track open for Rama.

| Cue | What changes on the page |
| --- | --- |
| 00:00 | The camera descends over Yemen, enters the workroom, then pulls back to the printed source. |
| 00:10.5 | Three paper models rise in the order of the caption cues. |
| 00:23 | A hinged laptop opens. Three bars mark writing, research and review. |
| 00:29.8 | A simulation ledger turns to a single illustrated field-test record. |
| 00:38.7 | A pocket watch advances. On “within hours” the picture returns to the desk in dusk light. |
| 00:48.4 | A small letterpress stamps request slips. One passes through. The slip count is illustrative. |
| 00:55 | A loupe follows log entries. An access stamp lands and two sealed envelopes separate. |
| 01:03.9 | A cloth-bound case opens. The cartridge remains in its recess beside a disconnected plug. |
| 01:10.1 | Three hinged leaves reveal the toolkit activities in order. All marks are editorial illustrations. |
| 01:19.3 | The lens eases back from a source note on the limits of the evidence. |

`film/timeline.js` defines the caption and edit timings. The layered paper, fabric grain, brasswork, motes and camera animation are deterministic for scrubbing. `film/source/foley.py` synthesizes the optional stereo effects. The captions use a single reported field test, qualify its apparent failure and attribute the closing assessment to Anthropic.

## Open the set

Serve this directory over HTTP and open the local URL. No install, build, API key or asset downloads are required. The scene uses WebGL 2. All modules and the pinned Three.js runtime ship with the project.

    python3 -m http.server 8000

Open http://localhost:8000. For future GitHub Pages hosting, the static entry is the root index.html.

## Film and explore

| Control | Action |
| --- | --- |
| Play sequence / Pause | Run the directed pass or pause on a frame. |
| Timeline | Scrub the cameras, performers and paper props together. |
| Numbered bookmark or keys 1–7 | Jump to a composed shot. The program bookmark replays three paper sculptures in sequence. The archive bookmark shows the open folder. |
| Drag, right-drag, scroll | Orbit, pan and dolly. On touch screens, drag with one finger or pinch with two. |
| Explore | Stop the timeline and keep the current camera. Dragging the canvas also enters this mode. |
| Clean frame or H | Hide the interface for filming. Escape, H or double-tapping/double-clicking the canvas restores it where supported. A Show controls button remains available. |

Use `?t=20.8&clean` for a repeatable clean frame or `?shot=orchard` for a camera entry. The default camera opens on the workspace approach. Play dollies in, reveals the book and carries the lens between the seven stations.

## Walk the set

Open [the first-person camera](./walk.html). Use WASD or the on-screen arrows to move, drag to look, and use Q/E or the height buttons to adjust eye level. The lens slider zooms. Five starting positions take you to the orchard, sandstone, courtyard, program exhibits or workspace. The walk uses the same geometry as the film.

Procedural woven cloth, weathered earth, timber, cross-bedded rock, irregular relief geometry and articulated seated figures are in **src/workshop.js**. The camera route and prop timings can be edited independently.

## Direct the next shot

- **src/set.js** contains the seeded, editable Three.js scenery. Repeated leaves, fruit, windows and stone use GPU instancing. The handoff, card hinges, account notice and toolkit are updated from time in seconds.
- **src/shots.js** holds camera positions, targets, lenses, timings and prop cues. The desk and return shot share the same camera placement.
- **src/main.js** controls orbit, scrubbing, playback, clean framing and aspect-ratio adjustments.
- **vendor/** contains Three.js 0.180.0 and OrbitControls under the included MIT licence. The OrbitControls import points to the local runtime.
- Run `node --test tests/*.test.js` for camera, cue and scene-state checks.

## Editorial and production scope

The interior and village are designed miniatures. Saʿdah is a regional visual reference. There is no identified facility or geolocated field-test site. The program cards name the reported categories. The range is a stated goal, and the glide vehicle is a proposal. The book includes an independently typeset source credit for [Anthropic’s September 2026 report](https://www.anthropic.com/threat-intelligence-report-september-2026).

The build contains no narration, sound mix, map fly-in or finished film export. The original 4K footage and storyboard are visual references and are not redistributed here.

**Save frame** in the walk view downloads the current camera image without interface controls. The set remains an editorial miniature, with procedural assets and anonymous characters. The camera, lighting and materials can be revised without replacing the storyboard or the original reference cut.

## Three program exhibits

[Play the fold-out sequence](./?shot=programs&play=1) or [inspect the open spread](./?t=21.15).

![Three sculpted paper exhibits on the open spread](./docs/program-exhibits.jpg)

## Opening film

[Play the 10.5-second intro](./intro/). A cartographic globe descends over Yemen, dissolves into an illustrated workspace, then pulls back across the bound report. The voice is a temporary synthetic guide. The screen, room and figures are invented editorial illustrations. No exact site is marked.

The timeline is in `intro/scene.js`. The globe texture uses Natural Earth country geometry distributed with QGIS. Its surface shading is illustrative. `intro/source/atlas.py` rebuilds the texture from a Natural Earth country GeoJSON with a NAME attribute. Play, mute and scrub controls are in `intro/index.html`.

## Ten regional details

[Walk the field studies](./walk.html?detail=road). The Start at selector includes a view for each of the ten details. The film, original camera study and first-person walk all use the same geometry. The film's final pullback reveals the book margins.

![Ten close-ups from the model](docs/regional-studies.jpg)

The basin contains inclined Wajid-style beds, a gravel wadi, a thorn tree, an orchard, a vine and a banded earth courtyard. The Huth–Al-Harf road specimen is on its own base. A second base shows contour terraces and a magnified botanical specimen. A third shows the Ket Fah juniper study. These are regional illustrations; exact habitat, individual plant identity, historic vegetation survival and vine support are not claimed for an undisclosed test site.

The storyboard supplies the regional art direction. Additional checks include [the botanical revision, treatments 9 and 17a](https://doi.org/10.3897/phytokeys.268.168267), [photographic thorn-tree morphology](https://treesa.org/acacia-gerrardii-vachellia-gerrardii/) and [Yemen's UNESCO tentative-list submission](https://whc.unesco.org/en/tentativelists/6871/). The paper's Razih/Marran locality passage identifies V. melhanense. The model of V. yemense therefore carries a broader Yemen highland label.

### Desk performers

[Inspect the two seated performers](./walk.html?detail=workspace) · [See the close-up frames](./docs/desk-performers.jpg) · [Cast sources and build notes](./docs/actors.md).

[Watch the revised opening](./intro/) or [walk to the closed curtain](./walk.html?detail=curtain). The camera sees one seated figure type and the other raise a sheet in backlight, then rises to show the investigation report.

### Desert wind

[Walk into the wadi](./walk.html?detail=wadi) and select **Wind sound off** to switch it on. A crosswind carries short veils and saltating grains along the ground. Each gust also lifts the loose edge of the gathered curtain. The two seated figures and the laptop stay sheltered. Sound is optional in the walk, camera study and full film. The opening MP4 includes the wind under the temporary narration.

The stereo wind is an original synthesized ambience with a 24-second cycle. Run `python tools/build-wind.py` to recreate the loop and both mixes from the original guide and foley. The ground effect uses a seeded distribution, two draw calls and time-based motion so scrubbing selects the same gust.

## 4K footage

Open **4K export** from the film or the interactive set. Select a shot or a time range, match the frame rate of your footage, and render at 3840 × 2160. Captions are off by default so you can add your own in the edit. The video is a silent VP9 WebM. Use an up-to-date desktop browser with 4K VP9 WebCodecs encoding, such as Chrome. Export a short shot first to check your browser and editor.

For an editor that needs MP4, remuxing is insufficient. Transcode the VP9 picture to H.264:

```sh
ffmpeg -i shot.webm -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p shot.mp4
```

For a still of your own camera position, use **Save 4K frame** in **Walk the set**. The walkthrough keeps its regular live resolution, and each downloaded PNG is rendered independently at 3840 × 2160.
