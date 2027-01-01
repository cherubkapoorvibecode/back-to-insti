# back to insti

Take an auto down Main Gate Road, order chai and dosa at Gulmohar, or head straight to the Boat House for sunset. This unofficial browser game is a reconstruction of IIT Bombay in Powai. It combines mapped paths with modelled buildings, estimated vegetation and fictional activities. The real campus changes over time. Use the game for exploration, never for access or navigation in the real world.

![A ride along the tree-lined approach to campus](public/references/walk-avenue.jpg)

## Spend an evening at Old SAC

[Enter through the right arch](http://127.0.0.1:4196/?place=sac) and follow the turns to the stage. [Meet Asha](http://127.0.0.1:4196/?place=oat) for a rehearsal chase, or choose one of ten quick matches under **Things to do → Sports facilities**. The H2 porch now connects to the campus driveway in both directions.

Open the path to choose a short walk. Try [First day](http://127.0.0.1:4196/?walk=first-day), [H2 reunion](http://127.0.0.1:4196/?walk=wild-ones) or [A night at the OAT](http://127.0.0.1:4196/?walk=paf). See [controls, reference photos and testing notes](OLD-SAC.md).

## Explore together

Press **G** outdoors or open **Things to do → Friends & chat**. Pick **Meet students** to walk or cycle with one of three fictional companions. In **Group chat**, start a group in one window, then use its code in a separate browser session on this computer. Suggest a meeting spot and either follow the route or jump there. Each player controls their own view.

Try [44 teaching spaces](http://127.0.0.1:4196/?show=classes) or [eight campus housing walks](http://127.0.0.1:4196/?show=housing). These are reconstructions. [Campus life](CAMPUS-LIFE.md) covers room estimates, chat limits and local tests.

## Find your room

Walk straight up the H2 driveway or select **Enter H2**. On the verandah, hold **Hold to walk** and drag to look, or use WASD and the arrow keys. **Go upstairs** follows both flights. Walk into the open rooms, or choose **Explore a room**, then **Find friends** and **Join friends** for chai and carrom. **Back to corridor** returns to the same floor.

H2 has four staggered pairs of wings on three levels. Choose **Courtyard** for the lawn, or **Mess → Find a seat → Sit down** to join friends at lunch. Steer to interrupt a guided walk. Only sharing chai in the room earns the H2 journey stop.

Choose **Things to do → Hostel walks** for all 21 residences. Every walk has open rooms, stairs and shared spaces. In the 20 new sections, use **Floor guide** to walk to a destination or skip the camera movement. The diagram tracks playable corridors. The mapped footprint is shown separately. These are condensed models, with no representation of any real resident.

Choose **Sports facilities** for 17 walkable tours and 17 campus views and game entries. Use **Hall guide** to change stations. Basketball and swimming include playable leagues. For exact coverage, evidence and limitations, read [Hostels and sports](HOSTELS-SPORT.md) or [open the field guide locally](http://127.0.0.1:4196/field-guide.html).

Try these paths after starting the local server.

- [Walk into H2](http://127.0.0.1:4196/?place=hostel2&play=explore)
- [See the Badminton Hall](http://127.0.0.1:4196/?place=badminton)
- [Look across Powai at sunset](http://127.0.0.1:4196/?place=boat&play=1)

## Play locally

Use Node.js 24 or newer with built-in SQLite for chat and the full tests. Solo play also works on Node.js 20 with a WebGL 2 browser. The game uses the bundled Three.js modules. No package install, API key, build command, account or online map service is required.

```sh
npm start
```

Open [the Main Gate](http://127.0.0.1:4196/) or try [H2](http://127.0.0.1:4196/?place=hostel2), [Café 92](http://127.0.0.1:4196/?place=92&menu=Maggi) or [the Boat House](http://127.0.0.1:4196/?place=boat). The development server binds to loopback. Opening the HTML directly from disk prevents module and map loading. For a different port, set `PORT` when starting the server. The browser test suite uses port 4196 by default. Set the same `PORT` for the server and the suite to change it.

Tap a suggestion title for nearby ideas. Choose **Route** to follow the dots, **Jump in** to start a stop, or **Skip** to keep exploring. All eight stops are optional. In the pool, swim the whole length for credit. On touch screens use the on-screen controls and drag to look around.

| Action | Keyboard or mouse |
| --- | --- |
| Move and steer | WASD or arrow keys, Shift for speed |
| Look, zoom, change camera | Drag, scroll, V |
| Walk, cycle, auto, Tum-Tum | 1, 2, 3, 4 |
| Map, place details, order or sit | M, E, R |
| Friends outdoors | G |
| Postcard, activity, leave | C, Space, Esc |

## Inter-hostel leagues

Choose **Things to do → Inter-hostel leagues** to play basketball or swim a 50 m race for your hostel. Play three simulated opponents per season, follow the standings and replay unfinished fixtures. [Rules, controls and tests](LEAGUES.md) explain how it works.

You can also explore Old SAC and the Open Air Theatre, watch practice at Gymkhana or use the courts and pool for solo play.

## Local storage and privacy

Group chat is optional. Anyone with the group code can read recent messages. The loopback server holds messages in memory and forgets them on restart. Groups expire after two hours. See [chat privacy](CAMPUS-LIFE.md#data-and-limits) before testing.

Progress uses local storage. Postcards use IndexedDB when available. Clearing site data erases saved progress and the album. Choose your own local music through the speaker button. The recording used on the hosted edition is excluded. The selected track lasts for the current page session.

The feedback form downloads a JSON note with the selected place, optional game coordinates and an optional resized JPEG. It sends nothing to a server. Inspect exported notes and photos before sharing them. Removing photo metadata cannot remove visible faces or signs. The short menus are simulated, with no real orders, prices or payments. External references and creator links open other websites only when followed.

## Make a change

- `public/app.js` connects input, movement, routing and activities. `public/geo.js` loads the campus and exposes terrain and route helpers.
- `public/places.js` assembles the places. `public/directory.js` and `public/landmark-pins.js` handle map pins and safe approaches. `public/day.js` defines the suggested journey.
- `public/scene.js`, `public/campus-frontages.js`, `public/woodland.js` and `public/road-crowns.js` draw the world. `public/people.js` and `public/rider.js` animate it.
- `public/visit.js` handles food and seating. `public/activities.js`, `public/outings.js` and `public/postcards.js` connect the other experiences.
- `public/sources.html`, `public/walk.html` and `public/directory.html` document visual references, estimates and places. [Data and tooling notes](docs/DATA.md) explain how to inspect the packaged layers.

H2 uses `public/h2-layout.js` for navigation and the dimensions shared with its rendering modules. Run `node scripts/test-h2-layout.mjs` to check room, stair and return paths. Other hostels use `public/hostel-wing.js` for geometry and `public/hostel.js` for movement. After changes, run `node scripts/test-hostel.cjs` against the local server for keyboard and touch coverage.

Run `npm test` for offline checks. With the server running and Playwright plus Chrome already available, run `npm run test:browser` for the full interactive suite. [Contribution instructions](CONTRIBUTING.md) include setup, review and mobile checks. See [security and privacy](SECURITY.md) for sensitive reports.

## Credits and terms

Created by [Cherub Kapoor](https://cherubkapoor.com). Independent of IIT Bombay. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Overture Maps, adapted under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Additional layers via [Vineet Gala](https://github.com/vineetgala/iitbsimulator). Includes modified Copernicus Sentinel data 2026, Meta and WRI canopy estimates with source imagery © Vantor, and Google Open Buildings height estimates.

Read [LICENSE](LICENSE) for original code and [THIRD_PARTY.md](THIRD_PARTY.md) for dataset, artwork, attribution and redistribution terms. Preserve the credits with any copy of the game.
