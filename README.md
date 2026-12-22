# CAISSON 07

**FLOOD THE ROOM TO ESCAPE**

1 CHAMBER · 3 LOCKS · 3 TIDE LEVELS · 6 INTERLOCKED TOOLS

An original escape room game for desktop Chrome, played with keyboard and
mouse. A 1928 North-Sea tidal survey caisson has sealed itself in a storm.
Every lock sets the height of the seawater in the chamber's central well:
flooding the room floats what you need and charges the pipes, draining it
uncovers the floor, and only a full tide gives the hydraulic pressure that
opens the escape hatch.

One chamber in a single frame, three locks, a clue hidden in plain sight,
a sluice dial and a telegraph keypad, and an inventory of everything you
have found. The final lock rewards understanding the room, not trying
everything.

## Play

Static files, no build step, no network request:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the game: `index.html`, `styles.css`, one clear job per module
  under `game/src/`, vendored library under `game/vendor/`, local assets.
- `screenshots/` — four real browser renders of the game's own code; the
  first by name is the cover.
- `main.ts` — Node 22 hand-in program: stages `game/` and `screenshots/`
  and writes `dossier.json` with the kit's unchanged `vendor/makefun-game.ts`.
- `LICENSE` — MIT.

Entered in make.fun's best escape room game bounty
(`best-escape-room-game-20261221-1600`): https://make.fun

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ZenNM199/caisson-07/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ZenNM199/caisson-07/reward.svg)

Bounty: https://make.fun/bounty/best-escape-room-game-20261221-1600
