# The two desk performers

[Walk to the shared desk](../walk.html?detail=workspace) or [watch the sequence](../film/). These are fictional performers in an editorial reconstruction. Their faces, wardrobe and gestures do not identify anyone described in the story.

The film, opening shot and walk all instantiate the same two actors. Each has a separate anatomical surface, eyes, eyebrows, hair, garment and shoes. The seated poses are baked from skin weights. At run time, neck and wrist bones carry the head and forearms. Three additional shape changes animate eyelid closure and alternating groups of fingers. Motion is driven by the shot clock and is reproducible when scrubbing. The walk has its own continuously advancing performance clock.

## Asset sources

The meshes and texture atlases derive from [MakeHuman](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) and its [standard asset archive](https://download.tuxfamily.org/makehuman/assets/1.1/base/). The [MakeHuman asset license](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/LICENSE.ASSETS.md) and [bundled asset licensing notes](https://static.makehumancommunity.org/about/license.html) describe the CC0 system assets. The asset license is included alongside the packed meshes.

To regenerate, place the following originals in one working directory. The filenames correspond to the MakeHuman distribution unless a local suffix is shown.

- From the pinned source tree, use the human base under `3dobjs/base.obj`, weights from `rigs/default_weights.mhw` (save as `default_weights.mhw.data`), and the three macrodetail target files named in the build script.
- Use `eyes/high-poly/high-poly.mhclo`, the corresponding OBJ (save as `high-poly.obj.data`) and `eyes/materials/brown_eye.png` (save as `brown_eye.png.data`).
- From the standard assets, use the OBJ and MHClO files for short02, short04, eyebrow008, male_casualsuit01, male_casualsuit02 and shoes01. Include their diffuse PNGs, the eyebrow PNG and the young and middle-aged male skin diffuse PNGs named in the script.

Run `python tools/build-cast.py INPUT_DIRECTORY assets/cast` with NumPy, SciPy and Pillow available. Normal site use requires no Python, model account or third-party asset requests. The packing step removes covered body faces, transfers garment weights, preserves smooth normals at UV seams and compresses the images to WebP. Facial stubble, iris catchlights and a plain olive jersey are local adaptations.

## The curtain crossing

The rear of the miniature has a closed linen drop. The front remains accessible for the later desk shot. The camera films the opening from outside the rear wall. Two independently timed walk cycles cross its surface, followed by the pullback to the report.

The material combines two diffuse shadow masks with warm transmitted light, woven threads, folds, seams and a darker hem. It does not sample the room's colour buffer. This keeps facial features, clothing and monitor content hidden. The darker, sharper silhouette reads as closer to the fabric. The cycles are projected animation, so a reverse angle shows the separate desk set.

The masks are profiles of the clothed MakeHuman cast retargeted to MakeHuman's bundled [walk1.bvh](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/animations/walks/walk1.bvh). Place that file alongside the cast inputs and run `python tools/build-shadow-walk.py INPUT_DIRECTORY assets/curtain`. The browser interpolates the projected poses using the film clock. [Inspect the reverse camera](../walk.html?detail=curtain).
