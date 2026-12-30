# Inter-hostel leagues

Open **Things to do → Inter-hostel leagues**, or select **Hostel league** while practising basketball or swimming. Pick any hostel from the campus directory. H2 is the initial selection. Each sport has its own season.

## Playing

- **Basketball** gives each side five alternating free throws. Hold the button or Space, then release in green. Gold shows your attempts and blue shows your opponent’s. A filled dot is a basket and a cross is a miss.
- **Swimming** starts with a push off. Tap or press Space once per sweep through green. Repeated taps during the same sweep give no extra speed. Your swimmer wears the gold cap. Both swimmers must touch the 50 m wall for a match result.
- **Leave** or Escape pauses the fixture. Resume it or leave to replay from the start. Only completed fixtures count towards standings. A completed 50 m swim also counts on the campus path, even if you lose.

## Season rules and saves

Each season is a fictional four-hostel round robin. You play three opponents. The other pairing on each matchday is simulated. Draws and opponent plans are deterministic for a saved season so reloading keeps the same challenge.

Wins earn three points, draws one and losses zero. Equal points are separated by the sum of baskets scored minus conceded, or the sum of the rival’s swim time minus your own in hundredths of a second. Teams still tied share a rank and can share the cup.

The current season for each sport is stored in the browser under `insti.league.1.courts` and `insti.league.1.pool`. Changing the selection in a new-season preview leaves the previous table intact until you confirm. If saving is unavailable, the season remains playable in memory until reload. No player accounts, remote standings or score submissions are involved.

## Local checks

Run `npm start` from this directory. Open [basketball](http://127.0.0.1:4196/?place=courts&league=basketball) or [swimming](http://127.0.0.1:4196/?place=pool&league=swimming). The static server is sufficient for the leagues.

Run the following from another terminal. The rules test uses Node alone. Browser checks use Playwright with the Chrome channel and WebGL 2. Set `BASE` to a different loopback URL ending in a slash if needed. The last test plays full seasons in real time and can take several minutes.

```sh
node scripts/test-league-rules.mjs
node scripts/test-league-play.cjs
node scripts/test-league-mobile.cjs
node scripts/test-leagues.cjs
```

The last command accepts `desktop` or `phone` to select one input mode. Set `CAPTURE_DIR` to a local directory to save screenshots. The phone check uses emulated touch input.
