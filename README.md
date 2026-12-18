# DARE-E-NIJAT — Finally, We Got Nijat!

A comic, retro-arcade browser mini-game inspired by the Pakistani drama *Dare-e-Nijat*.
Three battles, three different gameplay styles, and one happy family ending.

**Frontend-only:** plain HTML, CSS and JavaScript (canvas). There's no backend, no build step and no dependencies.
All sound effects and music are generated in the browser with WebAudio, so there are no audio files.

## Play locally

Open `index.html` in a browser by double-clicking it. That's all.

(Optional) serve it instead: `npx serve .` or `python -m http.server`, then open the printed URL.

## Deploy to Vercel

This is a static site, so no config is needed:

```bash
npx vercel        # or: drag the folder into vercel.com/new, framework preset "Other"
```

## The game

| Screen | What happens |
|---|---|
| Title → Story | Comic-panel intro to the three storylines |
| **Level 1 — Zaryab vs Zamil** | Arcade punch fight. Combos, counters (punch while he winds up), blocking, a "DEGREE DROP" super move, and "rishta" cards he throws at you. Win → Harvard degree. |
| **Level 2 — Abubakr vs Hamna** | Top-down stealth escape. Hamna patrols with a pink vision cone and a suspicion meter. Hide in curtains, wardrobes and plants, find the key (random spot each run), and reach the EXIT before the timer runs out. 3 lives. |
| **Level 3 — Bella vs Aman & Shada** | Final boss. Aman charges, slaps and stomps (shockwaves). Shada throws chappals, and Bella can swat them back. Zulekha tosses power-ups (chai, mirchi, dupatta shield), and **only Zulekha's belan can finish Aman**. Phase 2: chase Shada and knock all 6 jewelry pieces loose (she'll snatch back any you leave lying around). Shada isn't killed; she faints dramatically. |
| Finale | Zaryab, Abubakr, Bella and Zulekha celebrate together: "AND FINALLY... WE GOT NIJAT!" + Play Again |

Progress (level unlocks + best scores) is saved in `localStorage`, so it survives a refresh. **Play Again** or **Reset** clears it.

### Controls

| | Keyboard | Touch |
|---|---|---|
| Move | Arrows / WASD | on-screen D-pad |
| Action (punch / hide / swing) | Z or J | A |
| Special (power / call Zulekha) | X or K | B |
| Block / Hide / Jump | Space (L1 also ↓, L3 also ↑) | C |
| Pause | P / Esc | ⏸ button |

## Adding the real character faces

Every character is drawn by one reusable system (`js/characters.js`) as a big-head cartoon, so they look the same in every scene.

1. Crop each character's face from a drama screenshot. Use a square image with the face centered, ideally a PNG with a transparent background, about 300×300.
2. Save it in `assets/characters/`, e.g. `assets/characters/zaryab.png`.
3. Add the file name in `assets/characters/faces.js`:
   ```js
   zaryab: 'zaryab.png',
   ```

The photo replaces the drawn head **everywhere**: menus, level cards, HUD portraits, all three levels, victory screens and the finale. The cartoon body and animations stay.
Outfit, hair and skin colors for each character are at the top of `js/characters.js` (`N.CHARS`), so you can match them to the drama references.

Character ids: `zaryab, zamil, abubakr, hamna, bella, aman, shada, zulekha`.

## Project structure

```
index.html              screens (DOM overlays) + canvas
css/style.css           comic UI: panels, buttons, cards, wipe transition, touch controls
js/core.js              input, save data, drawing helpers (speech bubbles, halftone, bursts…)
js/audio.js             synthesized SFX + chiptune music (Bhairav-flavoured melodies, dhol drums)
js/fx.js                particles, POW!/BAM! pop-ups, confetti, fireworks
js/characters.js        character configs + procedural big-head character renderer
js/scenes/menus.js      title, story panels, level select
js/scenes/level1.js     punch fight
js/scenes/level2.js     stealth escape (tile map, BFS pathfinding, ray-cast vision cone)
js/scenes/level3.js     boss battle + jewelry chase
js/scenes/victory.js    per-level celebrations + final ending
js/main.js              game loop, scene manager, transitions, UI wiring
assets/characters/      optional face photos + faces.js manifest
```

### Dev shortcuts (URL params)

- `?scene=l1|l2|l3|select|ending|victory&level=2`: jump straight to a scene
- `&go`: skip the level intro panel
- `&unlock`: unlock every level for a demo session
- `&debug`: runtime errors show in the tab title, CSS animations off (for automated screenshots)
