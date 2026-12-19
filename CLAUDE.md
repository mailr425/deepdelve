# Deepdelve

A first-person, real-time dungeon crawler on a tile map (Legend of Grimrock / Dungeon Master style),
built as a family learn-gamedev-with-AI project. The whole game is one file, `index.html`
(about 190 KB, no libraries, no network). It runs on phones, tablets and PCs, and works offline.

## Ground rules

- Keep it a single self-contained file: no external scripts, fonts, images or CDNs. Art is
  ASCII pixel data or procedural code; music and sound are WebAudio synths; the font is embedded base64.
- Keep it mobile-first: portrait, touch controls and swipes (swipe left turns left), 44 px or
  larger tap targets. Keyboard works too.
- Keep it offline: `sw.js` must sit next to `index.html`. Do not add anything that needs a server.
- Any new overlay buttons work with the controller automatically (they are found by query), as long as
  they are real `<button>` elements with `data-cmd`.
- Make small, surgical edits. The file is large, so use targeted edits, not rewrites.
- After a change, open the game and check for console errors. The quickest check is
  `python test/smoke.py`, which loads the page headless and reports errors.
- Resolution: the renderer draws `RW×RH` pixels; the preset sets pixels across the view's shorter
  side (classic = 160, the original look), capped at `RES_CAP` total pixels. New sounds must connect
  to `BUS.sfx` (or `BUS.mus` for music), never straight to `AC.destination`, so the volume sliders work.
- Gear: weapon (`H.weapon`), off-hand (`H.shield`) and `H.eq` = head, neck, chest, arms, lwrist, rwrist, hands, legs,
  feet, ring1, ring2. Armor pieces carry `sl` (slot) and decimal armor (`pieceA`); jewelry is `kind:'j'` (`jt` ring/neck),
  always magic. Armor-type rules (metal hurts stealth/dodge, cloth helps casters and martial, perks) scale with
  `armShare(type)`. Use `slotItem`/`setSlot`/`targetSlot`/`equip` rather than touching slots directly. Items in the
  pack have `gx/gy`; add them with `bagAdd`/`stash` (never `H.bag.push`), check room with `bagFits`.
- Saves live in localStorage (`deepdelve_slot_0..2`). Any new hero field needs a default in
  `migrateHero` / `ensureSkills` so old saves keep loading.
- Commit after each working change, with a clear message, and add an entry to `CHANGELOG.md` in the same
  commit with the next version (v0.N; bump `VERSION` in `index.html`; v1.0 only when the user says so) (what changed and why). Add anything that went wrong or surprised us to its Lessons learned section.
- Publishing: GitHub Pages serves `main` at https://mailr425.github.io/deepdelve/. The user gave a standing OK (2026-12-07)
  to push each working, tested build straight to `main` without asking (this repo only). After every push, give them
  that link and the version shown on the title screen.

## Map of index.html

The script is split by `// ===== SECTION =====` headers. Search for the header to jump there.

| Section | What lives there |
| --- | --- |
| PIXEL ART | `SPR` item sprites, `MONSPR` monster sprites (24 px, mirrored halves, idle/attack/back frames), `TX` wall/floor textures |
| DATA | `MONS` monster table (hp, dmg, floor range, guardian names) |
| ITEMS | `TIERS`, `WTYPES`, `WVAR`, `ATYPES`, `SHIELDS`, `AFFIX`, `rollGear`, `wprop`, `gearDesc` |
| GEAR SLOTS | `SLOTDEF` (armor pieces: share of a full suit `sh`, affix strength `am`), `EQSLOTS`, `APIECE` names, jewelry `JMAT`, `armShare(type)` (mixed armor by weight), `setupEq` (slots, save migration, `H.armor` = chest accessor) |
| INVENTORY | `openBag` (tabs via `invTab`: inventory, skills = `skillsHTML`): paperdoll (`DOLLSLOTS`) + `drawAvatar`, `invStats`, backpack grid (`BAGW`x`BAGH`, `isz`, `bagGrid`, `fitsAt`, `findSpot`, `bagAdd`, `stash`), drag and drop (`IDR`), `invEquipBag`, `invUnequip` |
| SKILLS & PERKS | `SKILLS` (19 combat), `CRAFT_SK` (7 crafting), `PERKS`, `train`, `skNeed`; a perk point every `BAL.ppEvery` (3) levels |
| SPELLS | `SPELLS` (Holy, Nature, Arcane; 3 each), `cast` |
| BALANCE | `BAL`: every difficulty knob in one object |
| STATE | `H` (hero, saved) and `G` (current floor), save/load, `migrateHero` |
| GENERATION | Random floor carving, monster and loot placement, the guardian |
| FLOW | Descend, floor clear, return to camp, `die` |
| ACTIONS | `attack`/`strike`, ranged, sneak, pickup, potions (`tryMove`/`turn` are legacy grid moves) |
| MONSTERS | `monstersAct`: facing, vision cones, sleep, chase, `monAttack` |
| AUDIO / MUSIC | `SFX`, `TRACKS`, `setMusic`, chiptune voices, the Karplus-Strong camp guitar |
| RENDERER | `render(now)`: 160 px wide raycaster, floor/ceiling casting, Bayer-dithered light, sprites |
| HUD / MAP, SCREENS | HUD, minimap, log, title, slot picker, character sheet, death screen |
| GEAR ICONS | `gearIconTex`: procedural item icons |
| CAMP | `CAMP_MAP`, `enterCamp`, NPC visitors (`MERCH`, `EVENTS`), trainer, stash |
| MATERIALS & CRAFTING | `MATCAT`, `STATIONS`, `ELIXIRS`, `craftGear`, salvage, enchant, spellcraft |
| STORY | New-hero path: `INTRO` cards (`openIntro`, `introDraw` procedural scenes, `introDone`), the Threshold tutorial floor (`THRESH` map, `TUTS` steps, `startTutorial`, `tutTick`, `tutSay` = Trunelro's card `#tut`, `finishTutorial`). Then the camp tutorial (`ctOn`, `CTS` steps saved in `H.story.ct`, Trunelro's talks `openTrunelro`/`ctCmd`, `CT_ST` material choices, `ctGold`; a weaponsmith and an armorer always visit while it runs). `H.story` flags (`intro`, `tut`, `camp`, `ct`, `ctSt`, `crafted`, `bought`); old saves count as done. Check: `node test/tutorial.js` |
| TOWNS | Point-and-click town mysteries (v0.48): `TOWNS` (each a `goal()`, `hint()`, `people`, `scenes` with hotspots `hs` and exits), story items `TI`, `openTown`, `tScene`, `tTap`, `tTalk`, `tItem`, `tJournal`, `tHint`, `townDraw` (painted scenes on `#towncv`, helpers `tSky`/`tHouse`/`tPerson`/...), `leaveTown`, `makeLegendary` (rarity 3). State in `H.town` (saved; `enterCamp` reopens it, so you're locked in until solved). `H.renown` (+1 per new deepest floor, +10 per town). The camp portal shows when `H.story.town==='open'`. `#townov` ignores tap-outside and pad B. Check: `node test/town.js` |
| INPUT | Buttons, stick, view drag, keys; menu pages (`PAGES`, `goPage`); the `ovT` guard that stops taps falling through overlays |
| REAL-TIME MOVEMENT | `RT` (tick, speed, turn rate, collision radius), `rtUpdate` (free movement, collision, world clock), `rtAttack` (weapon cooldowns, auto-aim at adjacent foes), `drawWeapon` (weapon in view) |
| SETTINGS | `SET` (saved as `deepdelve_settings`): resolution preset, auto resolution (`SET.dyn`, `DYN.k` scales RW/RH from the frame time; the screen canvas is capped at 2× DPR in `resize`), brightness, UI scale, layout, flashes, volumes; `applyVideo`, `applyAudio`, audio buses `BUS.mus` / `BUS.sfx` |
| MAIN MENU / OPTIONS | Escape menu: `openMenu(tab)` with main, sound, video, controls and saves tabs |
| SAVE TRANSFER | Save codes `DDSAVE1:<z|p>:<base64>` (gzip via CompressionStream): `packSave`, `unpackSave`, export/import UI (`SV`, `saveCmd`) |
| CONTROLLER | Gamepad API polling (`padLoop`): buttons map onto `ACT` in the dungeon; in overlays the d-pad moves a `.padfocus` highlight (spatial nav), A clicks, B backs out, Start toggles the menu |
| BOOT | Font, service worker, title screen |

Facing codes are 0=N, 1=E, 2=S, 3=W, with `DX=[0,1,0,-1]` and `DY=[-1,0,1,0]`.

## Flow time (the default since v0.36)

- `SET.mode` is `'flow'` (default) or `'rt'`; `FLOW()` tells which. Options → Controls → Time toggles it. Old `'turn'`
  settings load as flow (the grid turn-based mode of v0.29-v0.35 was retired; see CHANGELOG).
- Movement is the free real-time movement below, but in flow the world only advances while you move or act. `rtUpdate`
  computes the world time `dtw` for each frame: the distance walked divided by your current speed (sneaking halves the
  speed, so twice the time per tile), or a burst owed by an action (`FLOWB`, ms, set with `spend(ms)`: a swing =
  `weaponCD()`, a spell = 1.1 ticks, anything that calls `endTurn()` = .7 ticks). Turning is free.
- `WT` is the world clock (ms). Monster timers (`m.wind`, `m.cd`, `m.wT`, `m.atkT`) and the render's lunge/glow use
  it, never `performance.now()`. `monUpdate(dtw, WT)` and `G.clock` → `worldTick()` advance only by `dtw`.
- Strafing in flow: A/D turn, but the left touch stick and the pad's left stick strafe (`SET.lstick='strafe'`, default since v0.41; 'turn' makes them turn). The right touch stick `#rstick` (bottom right, under ATTACK/USE since v0.46; `RST`) turns and looks exactly like dragging the view (same per-pixel rates); held past its rim it keeps turning (`IN.rx`). Check: `node test/rstick.js`.
- Vertical look: free by default (`P.pitch=P.lr`, clamped to ±`PITCH_MAX`). `SET.lspring` (Options → Controls → Look spring, off by default since v0.39) turns on the graduated spring (v0.37): Input adds to the raw tilt `P.lr`; the view uses `P.pitch=PITCH_MAX*tanh(lr/PITCH_MAX)`
  (the horizon `HZ` moves by `P.pitch*F`). Once released (finger up, mouse still for `LOOKREST` ms, right stick centred)
  `spring()` (critically damped, rate `LOOKW`) eases it back to 0. The right stick sets a target tilt instead.
- Head bob: `P.bob` advances π per tile walked; `CAMB.y` dips the horizon and `CAMB.x` sways the camera (`BOBY`, `BOBX`);
  it settles at rest. `drawWeapon` follows the same path.
- Sneak costs: half speed; `unSneak()` after any attack or offensive spell; `toggleSneak` refuses while `hunted()`;
  `dodgeCh`/`blockCh` × `snk()` (.5 while sneaking).
- Touch: fixed `#stick` bottom-left; `.acts` shows only ATTACK and `#secbtn` (`ACT.sec`: USE when `useMode()` isn't
  'wait', else cast; hold = spell list) in the modern HUD. Dragging the view turns; a tap is `tapView`.
- Menu pages: `PAGES` (inv, skills, spells, map, log, opts) over `bagov`/`castov`/`mapov`/`logov`/`menuov`. `show()` and
  each opener call `addStrip()`, which marks the overlay `.pg` (every page the same window: `.ov.pg .box`) and adds the
  sticky tab strip and footer (‹ prev, CLOSE = `pgclose`, next ›). Tapping outside closes (`closePages`); since v0.41 a tap outside closes every overlay except the title and death screens (one listener over all `.ov`). On touch screens every `.ov` keeps a margin (`body.touch .ov` padding) so there is always an outside; `node test/closeout.js` checks every camp window on three phone sizes. In `.pg`,
  `fitInv` zooms the `.inv` content to fit instead of the box. `goPage(k,d)`, `flipPage(d)`, `pageOf()`. Swipes start anywhere in an open page
  except `.bag/.doll/.slot/.it`/inputs. The hotbar's last slot (`k:'pk'`) opens the pack.
- First-time hint `#hint` (`body.hint`) until `HINT.walk` reaches 3 tiles, then `SET.hinted=1`.
- Check: `node test/flow.js 60` (time model, sneak, secondary button, pages, hint, then the real-time bot `rtbot.js`).

## Real-time model (`SET.mode='rt'`)

- The hero moves freely: `P.px/P.py` (tile units, tile centre = x+.5) and `P.a` (view angle, 0 = north,
  `fx=sin(a)`, `fy=-cos(a)`). `P.x/P.y` is the tile under the hero and `P.dir` the nearest facing, so all
  grid rules (items, doors, stairs, stealth, monster adjacency) still work. Code that teleports the hero
  just sets `P.x/P.y`; `rtUpdate` notices and re-syncs.
- The world advances every `RT.tick` ms (700) through `worldTick()` (monsters act, regen, autosave every
  4 ticks), and pauses while any overlay is open. `endTurn()` is now a light HUD refresh.
- Monsters move freely every frame (`monUpdate`): `m.px/m.py` is their position, `m.x/m.y` the tile under them.
  They steer along the shortest path (straight at you when close and in sight), keep apart from each other,
  and telegraph attacks: a wind-up (`m.wind`, attack frame + red glow + growl, `MON.wind` ms) after which the
  blow lands only if you are still within `MON.reach`. The world tick (`monstersAct`) now only handles
  noticing/waking/losing track and status-effect countdowns.
- Aiming: melee hits the foe nearest the crosshair within reach (`meleeTarget`); bows, thrown weapons and bolt
  spells fly along the crosshair ray (`lineMons`).
- Hit feedback: `shake(amp,ms)` on taking damage, and hit-stop (`hitStop(ms)` sets `HS`, world frozen ~70-160 ms) on kills and crits of foes with 10+ base HP and bosses only (small one-hit kills felt like lag, v0.38). `SET.shake` turns both off.
- Minimap: top-right corner map in the modern HUD (`SET.mini`, TAB toggles) with the floor name inside it (`#mloc`); `#tinfo` below it only shows the floor (when the map is off) and SNEAKING. Perk points sit above the mana bar (`#ipp`). The compass canvas width follows its CSS width (`CMPW`, re-measured in `resize`/`applyVideo`). M opens and closes the full map.
- Look info (`lookTarget`, `drawLookInfo`; `#xhair` hides while a card shows): a name card (station + craft skill, merchant name + wares, door, stairs,
  gate) above the [E] prompt, and the name + health bar of the foe under the crosshair at the top of the view.
- Player attacks use per-weapon cooldowns (`weaponCD`, about one tick). Nothing happens on collision: doors, NPCs,
  stations, the gate and stairs are used with USE (E key, B on a controller, the USE button, or tapping the
  view). A prompt like `[E] OPEN` shows in the view when something is usable (`useMode`).
- HUD: `body.imm` (default, `SET.hud`) is the modern full-screen layout: compass strip (`drawCompass`), crosshair,
  fading notifications (the `#log` restyled), bars + XP, and the
  hotbar (the weapon and spell boxes `#iwpn`/`#ispell` beside it are hidden since v0.47) (`immHud`, `hotbarSlots`, `hotbarUse`; keys 1-9: 1 = potion, 2 = sneak (`k:'sn'`, lit while sneaking; the floating `#sneakbtn` is classic-HUD only), 3 = the spell book (`k:'sb'`, shows the readied spell; `openBook`; the book's READY = `readysp`). Spells can't be swapped while `hunted()` (`bookLocked`): the book won't open, READY is disabled, the wheel won't cycle;
  mouse wheel cycles spells, right-click casts). `body.touch` (coarse pointer) shows the stick and action buttons
  over the view; on PCs the cursor only exists in menus (`tryLock` re-captures the mouse after any click/key while
  playing). `SET.hud='classic'` restores the original panel layout.
- Escape: in fullscreen started from the menu, Chrome/Edge's Keyboard Lock passes Escape to the game
  (hold Escape to leave fullscreen). Opening any overlay releases pointer lock (`show()`).

## Balance

All difficulty lives in `BAL` (plus `RT.tick` and `weaponCD` for pacing). For real time, `python test/playtest.py 120`
runs a bot (`test/rtbot.js`) that explores and fights from floor 1. NOTE: the bot simulator below was
written for the turn-based version (tag `turn-based-v16`) and needs updating for real time.
To check a change, run the bot simulator:

```
python test/curve.py '{"deepDmg":1.6}'
```

It plays three heroes to floor 30 (crafting, brewing, spending perks, selling) and prints
average attempts and end-of-floor HP% per floor. Target: hard start, easing as the hero grows,
never trivial late. The last run had floors 27-30 ending at about 65-90% HP, possibly a touch easy.
It needs `pip install playwright` and then `playwright install chromium`.

## Tools

- `tools/mkfont.py` rebuilds the 5x7 Delve font (`pip install fonttools`). Paste the base64 into the `@font-face`.
- `tools/art.py` is the monster sprite source; it writes `sprites.json` and a preview sheet.
- `tools/export_from_html.py` exports all tables to JSON and all art to PNGs (used by the Godot port).

## Backlog

- Phase 4, a richer labyrinth: multi-floor quests (retrieve, rescue, slay), set-piece floors,
  environment variety by depth (caves, crypts, forges, the void), props and decals.
- Phase 5, Trunelro's towns: Millbrook (v0.48) is the first; next, random town portals in the Labyrinth (at most 1 per floor, 1% at base Renown up to 30%, return to the same floor, quests scale to level), more mysteries, then a surface hub with shops and guilds.
- Anytime: better art, player weapon animations, and
  `test/camp.py` from the old test set needs rewriting for the current camp layout.
- `godot/` holds a paused Godot 4 port (stage 1 of 11). Ignore it unless asked.

## Full history

`CHANGELOG.md` has every build from v0.1 on, with the reasons and lessons learned. The handoff doc on claude.ai has the full build log (v0.1-v0.16), the design spec with every number,
and the reasoning behind the design decisions. If `HANDOFF.md` exists in this folder, read it for context.
