# The Lighthouse Keeper's Last Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/rren7975-cell/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/rren7975-cell/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original cozy-mystery point-and-click adventure, built for the
[best point-and-click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
on make.fun.

## The story

Wren's first night as lighthouse keeper, and the great lamp is dark. A storm is an
hour out. Light the lamp before it hits — that is the whole job.

## How to play

Serve `game/` with any static server and open `game/index.html` in a desktop browser.
It plays offline: no build step, no network request, no library.

- **Click the glowing spots** to look, take and use things. Each spot shows a tooltip
  and lights up on hover.
- **Click an item in your satchel**, then click where it belongs.
- **The chain:** take the butter biscuit → feed Brine the cat → she was hiding a brass
  key → unlock the desk drawer → take the Fresnel lens → take the oil can from the
  shelf → fit the lens in the great lamp → pour in the oil → light the lamp.
- The keeper's logbook always holds a hint for where you are.
- **Keyboard:** `Tab` / arrow keys move between spots, `Enter` uses one, `1`–`4` pick
  satchel items, `Esc` puts an item away, `M` mutes.

The dialogue types out line by line — click the dialogue box to finish a line, or to
move on to the next one. All sound is synthesized live with WebAudio: no audio files.

## What is in here

- `main.ts` — the entry point: copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit.
- `game/index.html` — the page: a hand-painted SVG lamp room, dialogue box and satchel.
- `game/src/` — the game itself: `config.js` (tuning, lines, hotspots), `state.js`
  (the puzzle rules), `scene.js` (rendering), `dialogue.js` (typewriter),
  `audio.js` (synthesized sounds), `input.js` (mouse and keyboard), `shots.js`
  (screenshot scenes), `main.js` (boot and wiring).
- `screenshots/` — four real renders of the game at 1280×800 (title, mid-game,
  the open drawer, the lit lamp).

Run `MAKEFUN_OUTPUT_DIR=out node main.ts` to build the dossier (Node 22 or later).

## License

MIT — see [LICENSE](LICENSE).
