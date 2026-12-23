# The Last Key • render comparison

[Original](../last-key/?v=A) · [Atmosphere](../last-key/?v=B) · [Cinema](../last-key/?v=C)

Each view plays a 12-second Three.js reconstruction. The image is rendered on the viewer’s GPU. The original camera path, aspect-specific framing, cast, edit points and stereo master are shared. The existing [studio](../studio/?shot=key) remains available.

Press A, B or C or use the version buttons. Switching pauses at the current time. Use the arrow keys for 1/24-second steps. **Copy link** preserves the version, time and framing. **Save 4K still** renders a PNG in the selected orientation.

| Cue | Look for |
| --- | --- |
| Linen · 1.15 s | Watch the canopy shade, weave and movement of the lower edge. |
| Desk · 2.46 s | Compare the window, table grain, cup and light on the hands. |
| Paper · 3.92 s | Check the sheet's free edge and the reader's grip. |
| Glance · 5.12 s | Watch the catchlight, head movement and screen spill. |
| Reveal · 10.50 s | Compare the ridge, courtyard, workers and printed page. |

## What changes

**A** uses the studio set and original optics with the passing-cloud light.

**B** adds relief and fractured stone, instanced vegetation and gravel, screened side walls, roof and facade details, the lane workers on the pullback, dust at foot plants and material variations. Shadows track the bounds of the shot. Depth-aware light shafts, contact shading, heat shimmer above the wadi, selective bloom and a film grade finish the image.

**C** adds a procedural high-dynamic-range environment on supported GPUs, a walnut reading table with brass-rimmed glasses and a pen, stronger edge lighting, finer set dressing, independent fingertip deformation and key travel, small eye movements and a spring model for cloth and paper movement. Extra temporal samples refine paused frames and stills. An eight-sample export spans a 1/48-second shutter within the cut. Playback uses one sample and can lower resolution to stay with the soundtrack.

This is a stylized miniature. Bounce lights, screen-space occlusion, skin light wrap and analytically projected shafts approximate optical effects. Cloth uses a wind-driven spring field with no collision solver. The original models and hair cards remain. No separate offline path-traced movie is loaded.

## Reproduce

Run `npm test` and serve the repository over HTTP. Go to `/last-key/?v=C&t=5.12`. WebGL 2 is required. Devices without floating point render targets use a standard range image buffer. Use a desktop GPU for 4K stills.
