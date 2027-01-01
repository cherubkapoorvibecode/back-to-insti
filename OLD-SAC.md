# Old SAC and hostel walks

Start the source edition from the checkout root. Use Node.js 24 or newer for group chat.

```sh
npm start
```

Open http://127.0.0.1:4196/?place=sac and walk through the right arch. The arrow below the place name faces the next turn. E uses the current prompt. Tap a talk bubble or press Q to talk. In the rehearsal, hold B to look back, use Q for a whistle and E for the cue. The story and people are fictional. Chat runs locally in a temporary SQLite database. Feedback downloads a note on your device. The source edition uses sample menus and opens without the hosted soundtrack.

- `?place=oat` opens at the flights from the grounds. `?place=oat&play=chase` opens the rehearsal.
- `?place=hostel2` starts on the campus approach. Walk straight ahead to enter. The hostel loads at the porch. Choose **To road** to walk out, or turn and walk back manually.
- Under **Things to do → Sports facilities → Quick matches**, try badminton at H1, H3 or the hall, volleyball at H3, Old SAC or the indoor complex, and table tennis or carrom at H16 or New SAC.
- The path offers three optional walks, `?walk=first-day`, `?walk=wild-ones` and `?walk=paf`. The share button copies only the walk identifier. Anyone can select any stop. The main path retains its own progress.

## Verification

With the preview running and the existing Playwright and Chrome environment available, run these from another terminal. CAPTURE_DIR can point to an existing directory outside the project for diagnostic screenshots.

```sh
export BASE=http://127.0.0.1:4196/
node scripts/test-h2-layout.mjs
for suite in sac-entry rehearsal h2-road short-walks campus-matches campus-guide campus-academics visit-links visit-audit woodland road-canopy; do
  node "scripts/test-$suite.cjs" || exit 1
done
npm test
```

If the original canopy raster is available, run `node scripts/test-sports-cover.mjs /path/to/cover.npy`. It checks the input checksum and every cell touched by the three estimated crowns. There is no automatic download.

## Evidence limits

See public/sources.html and public/campus-notes.html for the references and uncertainties. The [Old SAC gallery](https://in.worldorgs.com/catalog/mumbai/community-center/student-activity-center) and [Insight figure 6](https://insightiitb.org/one-institute-for-all-exploring-campus-accessibility/) support two different entrance views. Their exact relative alignment is unverified. The [planning exchange](https://www.iitb.ac.in/deanpl/tenders/OAT%26SAC/PBQC.pdf#page=5) mentions multiple ground-side exits, but does not locate them all. This model is unsuitable for real accessibility guidance. Location-specific photos informed observation only. No third-party photos were added to the game in this update.
