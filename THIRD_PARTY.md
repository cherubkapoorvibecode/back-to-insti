# Sources, credits and reuse

The [MIT license](LICENSE) covers original code, documentation and original artwork. Third-party rights remain with their respective owners. The [asset inventory](docs/assets.json) maps every packaged image, JSON file and vendored module to a group below, with SHA-256 digests for review. A digest identifies bytes, not ownership.

## Software and illustration

- **Three.js** r180. The two minified modules in `public/vendor` are distributed with their [MIT notice](public/vendor/LICENSE), © 2010–2025 Three.js authors. [Upstream release](https://github.com/mrdoob/three.js/tree/r180).
- **Original artwork** includes the illustrated icon, the dawn scene in `public/powai-dawn.svg` and the procedural leaf atlas. See `scripts/leaf-atlas.cjs` for the leaf generator.
- **Game renders** in `public/references` are screenshots of this simulation. They contain map-derived views. Keep the map and imagery acknowledgements below with them. Some show earlier iterations of the game. No rights to third-party marks or institute identity are conveyed. The project is independent of IIT Bombay.

## Geographic data

**Campus database**. © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and [Overture Maps](https://docs.overturemaps.org/attribution/). The adapted geographic database, including building outlines, routes, land-use polygons, mapped parts of the directory, and road and landmark associations in code, is available under [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The editable database is supplied here under `public/`, especially `campus.json`, `directory-data.json`, `directory.js`, `landmark-pins.js` and `materials/`. Preserve attribution, offer changes to this database under the same terms, and keep the underlying layer credits when distributing derived works. The MIT grant on program logic does not replace these data terms.

The local grid includes smoothed elevations from [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), with modelled grading around roads, sports grounds and Convocation Hall. Global SRTM and GMTED2010 data courtesy of the U.S. Geological Survey. Global ETOPO1 data from NOAA. See [Tilezen attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Elevations are estimates.

Additional map and texture inputs come via [Vineet Gala’s IITB Simulator, pinned source and data license](https://github.com/vineetgala/iitbsimulator/blob/7656cbdbde8d9d0675e749703781bb6c6eb97e91/LICENSE-DATA.md). We used the following data layers and materials. We did not bundle the other simulator, its people database or its gameplay assets.

- **Landmark estimates**. Mapped footprint and way associations were aligned to the local campus grid. Some heights use [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via the pinned dataset. The [placement notes](public/materials/placement-sources.json) distinguish these from estimates using floors and photos.
- **Canopy estimates**. Meta and World Resources Institute, 2026. [Version 2 High Resolution Canopy Height Maps](https://registry.opendata.aws/dataforgood-fb-forestsv2/), source imagery © 2016 Vantor. Accessed 28 December 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Height samples were cropped, transformed, filtered and combined with colour and access tests. Road geometry also carries ODbL obligations. [Input hashes and method](public/materials/canopy-receipt.json). Individual trunks and species are approximate.
- **Sentinel colour**. Contains modified Copernicus Sentinel data 2026. `materials/powai.jpg` corresponds to `tex/sat.jpg` in the pinned release. It provides low-resolution ground colour and a vegetation check. See the [Copernicus legal notice](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice).
- **Ground textures**. [Poly Haven CC0](https://polyhaven.com/license) textures packed by Vineet Gala as `tex/surf.webp` and `tex/surfn.webp`, stored here as `surfaces.webp` and `normal.webp`. The lighting coefficients in `irradiance.js` use [Pretoria Gardens](https://polyhaven.com/a/pretoria_gardens), also CC0.

## Place references and exclusions

**Directory** and **Sample dishes**. These entries are location notes and short simulated menus. Venue names and general locations were cross-checked against [IIT Bombay guides](https://www.iitb.ac.in/), [InstiMap](https://www.insti.app/map), [Campus Daily](https://campusdaily.in/visit?tab=food), student accounts and the credited maps. Positions may indicate an area or road approach. See [directory](public/directory.html) and [reference notes](public/walk.html) for individual sources. No wholesale menu or price list is offered.

[Field notes](public/sources.html) link to institutional plans, Commons photographs by Shishirdasika and Arne Hückelheim, and other visual references. Prateek Karandikar’s [lecture hall photograph](https://commons.wikimedia.org/wiki/File:IITB_Large_hall_in_lecture_hall_complex.JPG) helped inform the classroom. External photographs, tour videos, commercial basemap tiles and recordings remain with their owners. A reference link does not grant permission to copy those works. This edition contains no soundtrack, user feedback store or hosted inbox.

### Additional visual references

The [campus notes](public/campus-notes.html) cite the IIT Bombay room tables, lecture hall gallery and housing references used for the new classrooms and residential exteriors. Room layouts, housing details and weather are visual estimates. No resident records or external photographs are bundled.

The shared wing and sports hall are original geometry. The [IITB sports map](https://www.math.iitb.ac.in/~assoc/Department%20Handbook.pdf#page=40) and [institute illustration](https://www.iitb.ac.in/deanpl/bldgs/recre/gym1.html) informed the pool-side hall. The wing and lighting take design cues from [IITB Simulator](https://github.com/vineetgala/iitbsimulator) and [MiniWorld City Kit](https://themini.world/city-kit/). These changes add no external models, code, textures or reference photos. The new Game renders were captured in this project.

The H2 geometry uses [the hostel footprint](https://www.openstreetmap.org/way/52656554) and the [east block](https://www.openstreetmap.org/way/622555494). The [H2 council photos](https://gymkhana.iitb.ac.in/~hostel2/), [Gala Dinner at Hostel 2](https://www.youtube.com/watch?v=aMWX38S9vJU&t=32s), [Spread the Word](https://www.youtube.com/watch?v=eOnkrtSBsr8&t=24s) and [IITB Simulator](https://iitbsimulator.vercel.app/) were visual references. The porch, room and chai images are screenshots of this game. No video frames or council photos are bundled.
