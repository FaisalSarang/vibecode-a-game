# Vibecode a Game

**▶ Live demo: https://faisalsarang.github.io/vibecode-a-game/**

A 3-hour algorithms workshop in which students learn to write *specific* prompts
by building two educational browser games with an AI assistant. Each game turns an
algorithm into something you play yourself.

| | Game | Algorithm | Play |
|---|---|---|---|
| 2D | **Bubble Swap** | Bubble sort: decide whether to swap the two bars under the pointer | [Play](https://faisalsarang.github.io/vibecode-a-game/game1-bubble-sort/) · [4 versions](https://faisalsarang.github.io/vibecode-a-game/game1-bubble-sort/variants/) |
| 3D | **Fork in the Road** | Binary search tree insertion: steer parcels left (smaller) or right (bigger) | [Play](https://faisalsarang.github.io/vibecode-a-game/game2-fork-in-the-road/) · [4 versions](https://faisalsarang.github.io/vibecode-a-game/game2-fork-in-the-road/variants/) |

Every game is a single self-contained HTML file that works offline: download it and double-click.

## What's in the repo

```
index.html                    landing page: choose a game
Vibecode-a-Game.pptx          workshop slides (agenda, prompts, checks, showcase)
PRESENTER-SCRIPT.md           what to say on each slide (also in the speaker notes)
YOUR-OWN-GAME.md              group game topics, the recipe and example prompts
game1-bubble-sort/
  index.html                  the finished 2D game
  PROMPTS.md                  the 7 follow-along prompts students type
  checkpoints/step1-7.html    what the game should look like after each prompt
  variants/                   Ocean, Retro arcade, Card table: same logic, new look
game2-fork-in-the-road/
  index.html                  the finished 3D game (three.js, bundled)
  PROMPTS.md                  the 7 follow-along prompts, plus a restyle example
  checkpoints/step1-7.html    what the game should look like after each prompt
  variants/                   Sky Courier, Neon Night, Toy Railway
  src/engine.js               the game: tree, rules, HUD, camera
  src/themes/*.js             one file per look (classic, sky, neon, toy)
demo-comparison/              opening demo: one robot made three ways
```

## Workshop plan

| Time | Part |
|---|---|
| 0:00 | Why specific prompts beat vague ones |
| 0:10 | Game 1: everyone builds Bubble Swap with 7 prompts, checking after each one |
| 0:45 | Your 2D game: groups of 3 build a new game on another sorting algorithm |
| 1:15 | Game 2: everyone builds Fork in the Road with 7 prompts |
| 1:55 | Your 3D game: groups turn Fork in the Road into a tree or graph algorithm game |
| 2:30 | Showcase: each group plays its two games (3 minutes per group) |

The topic lists (12 per game, from the CS 5800 syllabus), the seven-prompt recipe
and two example prompts are in [YOUR-OWN-GAME.md](YOUR-OWN-GAME.md).

The pattern for every prompt: say exactly what to build, say what must stay the same
("keep all the game logic exactly as it is"), and check the result before moving on.

## Rebuilding Game 2

The 3D game is bundled from `src/` into single HTML files with esbuild. You need a folder
with `three@0.170.0` and `esbuild` installed:

```
npm install --prefix <deps> three@0.170.0 esbuild
cd game2-fork-in-the-road
node build.mjs <deps>
```

This writes `index.html` and `variants/{sky,neon,toy}.html`. To add a look, copy a file in
`src/themes/`, add an entry in `src/variants/` and a line in `build.mjs`.
