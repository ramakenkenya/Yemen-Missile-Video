# The two desk performers

[Walk to the shared desk](../walk.html?detail=workspace) or [watch the sequence](../film/). These are fictional performers in an editorial reconstruction. Their faces, wardrobe and gestures do not identify anyone described in the story.

The camera studies, film, opening shot and walk all instantiate the same two actors. Each has a separate anatomical surface, eyes, eyebrows, hair, garment and shoes. The seated poses are baked from skin weights. At run time, an articulated spine and neck support the gaze. Each shoulder, elbow and wrist follows a hand target. Three additional shape changes animate eyelid closure and alternating groups of fingers. Motion is driven by the shot clock and is reproducible when scrubbing. The walk has its own continuously advancing performance clock.

## Asset sources

The meshes and texture atlases derive from [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) and its [standard asset archive](https://download.tuxfamily.org/makehuman/assets/1.1/base/). The [MakeHuman asset license](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md) and [bundled asset licensing notes](https://static.makehumancommunity.org/about/license.html) describe the CC0 system assets. The asset license is included alongside the packed meshes.

To regenerate, place the following originals in one working directory. The filenames correspond to the MakeHuman distribution unless a local suffix is shown.

- From the pinned source tree, use the human base under `3dobjs/base.obj`, weights from `rigs/default_weights.mhw` (save as `default_weights.mhw.data`), and the three macrodetail target files named in the build script.
- Use `eyes/high-poly/high-poly.mhclo`, the corresponding OBJ (save as `high-poly.obj.data`) and `eyes/materials/brown_eye.png` (save as `brown_eye.png.data`).
- From the standard assets, use the OBJ and MHClO files for short02, short04, eyebrow008, male_casualsuit01, male_casualsuit02 and shoes01. Include their diffuse PNGs, the eyebrow PNG and the young and middle-aged male skin diffuse PNGs named in the script.

Run `python tools/build-cast.py INPUT_DIRECTORY assets/cast` with NumPy, SciPy and Pillow available. Normal site use requires no Python, model account or third-party asset requests. The packing step removes covered body faces, transfers garment weights, preserves smooth normals at UV seams and compresses the images to WebP. Facial stubble, iris catchlights and a plain olive jersey are local adaptations.

## Reading the desk action

[Stand behind the linen](../walk.html?detail=curtain) to see two seated profiles. One types, pauses and presses Return. The other picks up a sheet, indicates it and lowers it. [Move to the open side](../walk.html?detail=workspace) to see the keyboard, screen response, chairs and page. These gestures are illustrative. The editor text is fictional.

Both views use the same clock and poses. The page and both wrists share a pose. A sculpted thumb and finger gap grips each long edge. The loose top of the page bends and responds to the breeze. The editor glances up, nods and waits for a response before resuming work. [Check the grip at 2.25 seconds](https://ramakenkenya.github.io/Yemen-Missile-Video/studio/?shot=reader&t=2.25). A second camera renders both performers and their furniture into a monochrome texture, with softer contrast for objects farther from the linen. The cloth diffuses this texture through folds and weave. No room colour or face texture passes through it.

## Wardrobe in the reconstruction

The editor wears an earth-toned jacket over a pale seated thobe with a folded sumada. The reviewer wears a sand-coloured thobe and a woven shawl over one shoulder. The headwrap follows the head as the editor looks down. The shawl follows the reviewer's upper body and stays clear of the paper. Both costumes cast their own silhouettes on the linen.

The [Berkeley Yemen cultural brief](https://bimi.berkeley.edu/sites/default/files/bimi_policy_brief_yemenbatul.pdf) describes thobes and sumadas. [Yemen in Perspective, page 64](https://fieldsupport.dliflc.edu/products/cip/yemen/Yemen.pdf) describes northern men's coats, long robes and the shawl worn on the head or shoulders. The colours, wrap folds and pairing of garments are costume design choices for these fictional individuals. Their clothing carries no unit or faction insignia.
