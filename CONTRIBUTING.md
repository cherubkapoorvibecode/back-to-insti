# Contributing to back to insti

A good first change is one you can verify from the same point on campus. A missing turn at a hostel entrance, a blocked step, or a clipped phone control makes a useful issue.

## Report a place

1. Give the place name, a game link such as `?place=hostel2`, the approach direction and the year you remember.
2. Describe what the game shows and what should change. A dated public reference and a game screenshot taken from the same angle help.
3. Distinguish observation from recollection. Keep private rooms, faces, licence plates, contact details and precise live whereabouts out of public issues. Never attach an unreviewed feedback export.

For security or privacy problems use [the private reporting instructions](SECURITY.md).

## Run a change

Use Node 24 or newer with built-in SQLite for full coverage. Use a branch in your fork. Start a server with `npm start`, then visit [the game](http://127.0.0.1:4196/). There is no bundling step. Use `npm test` for the dependency-free checks.

For interactive tests use Chrome and Playwright. Version 1.62.1 was used for the release checks. If you need the optional automation dependency, install it in your own development environment with `npm install --no-save --package-lock=false playwright@1.62.1`. The tests use an existing Chrome installation. In a second terminal run `npm run test:browser`, or use a narrow test such as `node scripts/test-local.cjs` or `node scripts/test-journey.cjs`. A full pass takes several minutes. The checks exercise desktop and emulated touch layouts. Include any real-device observations separately.

## Review a change

- For chat, use two separate local browser sessions and fictional names. Check message isolation, leaving and expiry. Run `node scripts/test-circles.mjs` and `node scripts/test-friends.cjs`. Never commit transcripts or group codes. See [Campus life](CAMPUS-LIFE.md).
- Preserve direct links, saved progress, free exploration and the ability to skip. Test your change from a fresh session and after a reload.
- For map changes, separate a destination pin from its safe approach. Check on foot and in a vehicle. Retest route guidance, entry and exit. Keep the overlay usable at a width of 375 CSS pixels.
- For visual changes, include before and after views with the same camera, time and weather. Preserve lighting and visibility on mobile. Document estimates. See [data notes](docs/DATA.md).
- Check source terms before adding assets. Give the creator, source URL, license, modifications and attribution. Public availability alone is insufficient. Do not submit scraped imagery, commercial map tiles, third-party game art, unlicensed music, campus directories of people or private uploads.
- Update [credits](THIRD_PARTY.md) and the in-game sources. When reviewed assets change, update the group mapping in `scripts/assets.mjs` if needed, run `node scripts/assets.mjs` and inspect the inventory diff.
- Keep changes focused. Include the problem, approach, screenshots where useful, tested environments and outstanding limitations. Keep builds, secrets, local paths, private database files and generated screenshots out of commits.

Contribute only material you have the right to share under the applicable project terms. Original code contributions use MIT. Map data and external assets retain their own licenses. Please identify any additional terms before submitting.
