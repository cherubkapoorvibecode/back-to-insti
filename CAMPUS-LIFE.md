# Campus life

[See the sources and approximations](public/campus-notes.html) for the teaching spaces, housing, canopy and sports. Start the source edition with `npm start` from the project root.

## Try a walk

- [Visit a class](http://127.0.0.1:4196/?show=classes). Choose one of 40 LHC codes or four IC entries. Try changing seats, running the board experiment, using **Rooms** to switch halls and finding **LT 105** in Map. Room codes and capacities come from public documents. Hall layouts use representative furniture and sightlines. IC capacities conflict across sources. Departmental classrooms outside this list are absent.
- [Follow a hillside road](http://127.0.0.1:4196/?show=housing). Eight residential approaches lead to exteriors. There are no real occupant names or private interiors. Tree shading and grass colour use the existing imagery and canopy coverage. No additional trunk positions were filled in.
- [Watch basketball practice](http://127.0.0.1:4196/?place=courts). Watch the passer turn, gather and release, then start a free throw. Practice clears from the active court. The league scoring rules are unchanged.
- [Meet students](http://127.0.0.1:4196/?social=friends). Join a fictional companion. Try walking or cycling, then open **Friends** again for a shared stop. Choose **Say bye** to go solo. Each three-stop outing saves progress in this browser, separately from the main journey.
- Tap the current stop title to see nearby ideas and the full path. **Route** gives directions. **Jump in** starts an activity. **Skip** changes the suggestion without crediting the stop.

## Test a group on one computer

Use Node 24 or newer with the built-in SQLite module. Open [Group chat](http://127.0.0.1:4196/?social=chat) in two independent browser sessions, for example a regular window and an incognito window. Both windows must point at the same running server. No account or separate database is needed.

1. Pick a nickname and start a group in the first window. Copy the group code.
2. Enter a different nickname and the code in the second window. Suggest H2 and send a message.
3. Use **Route** or **Go there** in the other window. The two players explore independently. A meetup shares a place, never live movement.
4. Try replying, muting someone via the roster, removing a message and reloading the page. Leave as the guest. **Close group** as the host ends the session for everyone.

The local server listens only on this computer. A static copy of `public/` supports solo play but cannot host groups. The older `scripts/preview-walks.mjs` entry point now uses this same server on its original port, 4277.

## Data and limits

- Only the group feature talks to the local chat server. The browser sends a nickname, chat text and any explicitly selected meetup spot. No photos, feedback, contact lists or coordinates are sent to chat. Chat text is readable by the server. Use fictional names and messages when testing.
- Anyone with the invitation code can join, subject to the eight-person limit, and read the last 60 messages. Messages can be up to 240 characters. The host may remove any message. A member may remove their own messages. Muting hides a participant in this tab.
- Session state lives in the tab’s session storage across reloads. An invitation code and a member token serve different purposes. Only a digest of the member token is stored by the server. Neither is put in a game link.
- Leaving frees a seat and retains prior messages. Closing a tab without leaving can hold the seat until expiry. A group becomes inaccessible two hours after creation. Expired rows are cleared on the next group creation or join. The host can close the group immediately. Restarting this local server erases every group.
- After joining, the browser polls every 2.5 seconds with chat open and every 14 seconds elsewhere. It pauses in a hidden tab. No chat requests occur before joining or restoring an existing session.

## Where to change it

`scripts/serve.mjs` handles the same-origin `POST /api/circles` route. `scripts/chat/circles.js` provides the handler, `scripts/chat/db.mjs` adapts in-memory SQLite, and `scripts/chat/circles.sql` defines only three group tables. No external service, private inbox or production database is included. Keep the local server on loopback. A public chat service would require its own deployment, moderation, abuse controls, data retention review and load testing.

Run `npm test` for the database and gameplay checks. With a local server running and Chrome and Playwright available, run these targeted checks from another terminal.

```sh
node scripts/test-friends.cjs
node scripts/test-teaching.cjs
node scripts/test-neighbourhoods.cjs
node scripts/test-local.cjs
```

The browser tests cover desktop and emulated phone layouts. They do not measure physical phone performance or public server capacity.
