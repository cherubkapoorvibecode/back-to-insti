# Working with the map

The game reads the committed data directly. Coordinates are approximate local metres from 19.132° N, 72.915° E. Positive X points east, positive Z south. Heights use the scene’s vertical reference. Check the local ground with `alt(x,z)`. The geographic transform is approximate, so align against multiple local landmarks before moving a footprint.

| File | Purpose |
| --- | --- |
| `public/campus.json` | Building rings, road lines, ground polygons, water and a 10 m height grid. `h` has `nx × nz` entries. |
| `public/geo.js` | Game surface raster, elevation, movement constraints and route finding |
| `public/places.js` and `public/directory.js` | Player approach points, sight lines, map pins, search aliases and corrections |
| `public/directory-data.json` and `public/sample-menu.json` | Searchable guide and short menus. Each dish record stores category, optional label, name and an empty price field. Keep names and counts consistent with the in-game stops. |
| `public/canopy.json` and `public/gate-support.json` | Earlier crown placements and gate-area support data |
| `public/materials/woodland.json` | Additional crown groups, skirts, edges and low planting |
| `public/materials/road-canopy.json` | Branch attachments to existing parents. Parent indices depend on the order of the canopy and woodland arrays. |
| `public/materials/canopy-receipt.json` | Inputs, hashes, sampling limits, units and coverage tests |

## Place a landmark

Keep the map pin on the feature, the player on reachable ground and the initial camera facing the feature. A door, building centroid and safe stopping point can differ. Record the basis for each. Check a nearby route and approach in both directions. A label or map dot alone cannot establish a facade, fence, species or exact entrance. Avoid filling gaps with guessed trees. Require photo evidence and positive canopy support for new individual placements.

## Optional maintenance tools

No source rasters or historical snapshots are needed to run the game. The full upstream map extraction pipeline is outside this repository. The committed files are the starting point for changes. The Python tools require NumPy and Pillow and the exact licensed inputs recorded in the receipt. Substituting unrelated files invalidates the checks.

```sh
python3 scripts/audit-woodland.py /path/to/cover.npy /path/to/comparison-trees.json
python3 scripts/road-canopy.py /path/to/cover.npy /path/to/surface.bin --check
```

`cover.npy` is the original 2050 × 2130 local canopy grid. `comparison-trees.json` is the pinned tree sample file. `surface.bin` and `doors.json` come from the earlier local game geometry via `scripts/capture-ground.cjs`. These inputs are excluded. The optional `build-woodland.py` writes a replacement layer when given the grid and a directory containing those other three inputs. Running `road-canopy.py` without `--check` writes new road data. `leaf-atlas.cjs` renders an illustrated texture using Chrome. Run generators only in a disposable working copy, verify all checks and inspect changes before replacing reviewed assets.

See [third-party terms](../THIRD_PARTY.md) for source links and the [inventory](assets.json) for the shipped file hashes.
