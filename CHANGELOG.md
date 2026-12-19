# Deepdelve changelog

Versions are v0.N until we call it v1.0. The current build is in `VERSION` near the top of the script in
`index.html` and shows on the title screen. Each repo build has a git tag (`v0.17`, ...).

How Deepdelve got from a first playable crawler to where it is now, newest first, with the feedback or
finding behind each change. Lessons learned are collected at the bottom.

**Keeping this up to date:** every change that a player would notice gets an entry here in the same commit,
with the next version number (bump `VERSION` too).
Say what changed and why. If something went wrong along the way or we learned something about the tools, add it to Lessons learned.

Builds v0.1-v0.16 were made on an iPhone on claude.ai (Nov 15-16, 2026), before the GitHub repo existed. Their
code is the first commit (`c54559b`). From v0.17 on, every build is a commit, so `git log` has the details.

---

## Builds in the repo

### v0.48: Millbrook, the first town mystery (Dec 19)
- **Trunelro's portal.** When the camp tutorial ends, Trunelro leaves a shimmering portal by the fire. Old heroes find it waiting too. USE it (the prompt reads ENTER) to step through to Millbrook.
- **Towns are point-and-click mysteries, not fights.** A town is a set of painted pixel scenes that fill the screen.
  - Tap a spot to look at it, talk to someone or take something. Arrows at the edges lead to other scenes.
  - Talk happens in Trunelro-style windows, with topics that open as you learn things.
  - Items you carry sit in the bar below. Tap one, then tap where to use it.
  - The JOURNAL keeps every clue and the current goal. TRUNELRO gives a hint when you're stuck.
- **The first mystery: the village well has gone foul.** It plays out across the square, the Tipsy Goose inn, the chapel, the mill and the mill's cellar.
  - You learn to look, talk, use an item and keep the journal.
  - The clues lead to a soured Mana knot under the mill.
- **You can't leave a town until the mystery is solved.** Tapping outside, B on a controller and the portal don't close it. The Escape menu still works, and saving and loading puts you back in the town.
- **Renown and the first legendary item.** Solving Millbrook gives a legendary weapon of your own weapon type, with three strong affixes and an orange "Legendary" rarity, plus 10 Renown. Clearing a new deepest floor gives 1 Renown. Renown shows on the Hero page.
- *Why:* the user wanted towns to play like Gabriel Knight, Phantasmagoria and Myst: clues and dialogue, not combat. Millbrook teaches the controls. Random town portals in the Labyrinth come next, and they get likelier as Renown grows.

### v0.47: Trunelro's camp tutorial (Dec 14)
- **Trunelro meets new heroes at camp.** The first time a new hero reaches camp (after clearing floor 1, or after falling there), Trunelro waits by the fire. His card leads the way and his talks fill in the rest:
  - **The pack:** open it and swipe to the HERO page, where skills and perks live.
  - **Crafting:** tell him what you'd like to make (weapons and metal armor, leather, cloth, or bows and staves) and he gives you 10 fine materials for it. Then craft something at that workbench.
  - **Merchants:** he gives you enough gold for a piece of gear (a weaponsmith and an armorer are always visiting this time). Buy something.
  - **Farewell:** a word on the trainer, quartermaster, stash and gate, and a promise: he has heard of a town that needs a delver and will open a way from camp. Then he vanishes in blue light.
- "I know my way around camp" skips it. Old saves never see it.
- **The weapon and spell boxes beside the hotbar are gone** in landscape and on PCs (phones in portrait already hid them). ATTACK, the CAST button, the spell-book slot and the mouse cover them.
- *Why:* the user asked for a camp tutorial built around the UI, crafting and vendors, where the hero tells Trunelro what materials they want and gets gold for a piece of gear. The town portal and town tutorial come next.

### v0.46: Right stick at the bottom, one spell-book slot (Dec 14)
- **On phones the right stick and the ATTACK/USE buttons swapped places.** The right stick now sits in the bottom-right corner, level with the left stick, and ATTACK and USE (or CAST) sit above it. In landscape the two buttons sit side by side so they stay clear of the minimap.
- **The hotbar has one spell slot, the spell book.** It shows the readied spell. Tapping it (or pressing 3) opens the book, where READY picks the spell you'll cast with the CAST button, the spell box, R or right-click. The book no longer casts spells itself.
- **Spells can't be swapped in the middle of a fight.** While something is hunting you, the book won't open ("No time to turn pages!"), its READY buttons are greyed out if you reach it from the menu pages, the mouse wheel won't cycle spells, and the spell slot shows greyed out.
- *Why:* the user's call. With both sticks at the bottom your thumbs rest the same way on each side. Swapping spells mid-fight made spells too easy to juggle, and one slot keeps the hotbar short.

### v0.45: Trunelro's welcome and the Threshold (Dec 14)
- **New heroes no longer start in camp.** A new hero now goes through three steps:
  - **The intro:** five illustrated cards in which Trunelro the Great Wizard tells the story of Serdoniia, the Mana and the never-ending Labyrinth. You can tap through them or skip them.
  - **The Threshold:** a short tutorial floor where Trunelro's card (top left) teaches each idea as you reach it: walking, looking, flow time, doors, picking up, fighting, potions, sneaking past a sleeping rat, a small guardian, and the stairs.
  - **Floor 1:** taking the Threshold's stairs leads there. Trunelro's last words point you at its guardian.
- **The Threshold is safe.** Dying there heals you ("My ward caught you"), and its guardian doesn't count toward your record or waypoints.
- **Old saves are unchanged.** Existing heroes count as having seen all of this.
- *Why:* the user wanted a short introduction to the world, told by Trunelro, then a tutorial instead of starting in camp. The lore (Serdoniia, the soured Mana, Trunelro's portals) was written with the user for this build.
- *Next:* when floor 1 is cleared, Trunelro meets you at camp for a camp tutorial and opens a portal to the first town.

### v0.44: No more bedroll (Dec 14)
- **The bedroll is gone from camp.** Everything it offered is elsewhere:
  - The character sheet and options are on the menu pages.
  - "Change hero" is Options → Save & Quit to Title.
  - Its hero record (deepest floor, guardians slain, deaths) now sits at the top of the Hero page.
- *Why:* the user didn't need it.

### v0.43: Right stick as quick as dragging (Dec 14)
- **The right stick now works like dragging the view.** Moving your thumb on it turns and looks by exactly the same amount per pixel as dragging on the screen, so a quick flick is a quick turn. Push your thumb out past the stick's rim and hold it there to keep turning without lifting your thumb.
- Before, the stick set a turn *speed* (up to 2.6 rad/s, after a dead zone). That felt slow and mushy next to dragging, where the view follows the finger directly.
- Turn sensitivity in Options applies to both. The look spring waits while your thumb is on the stick.
- New check: `node test/rstick.js` drags the stick and the view the same distance with real touch events and compares the results.
- *Why:* the user's feedback that the right stick should be as sensitive as dragging the screen.

### v0.42: Fewer perk points, room to tap outside on phones (Dec 14)
- **One perk point every 3 levels** (levels 3, 6, 9 and so on) instead of every level. Perks unlock when a skill reaches 25, 50, 75 or 100, and that comes much more slowly than levels: by weapon skill 25 (about 100 kills) a hero was around level 6, sitting on 5 points with only one perk to spend them on. The Hero page shows the level of your next point. Points already banked in old saves are kept. The rate is `BAL.ppEvery`.
- **Tap outside to close now really works on phones.** Most camp windows (forge, loom, tanner, alchemist, trainer, fletcher, lectern and visiting merchants) filled the whole phone screen, leaving only a 10 px edge, so there was nowhere to tap. On phones and tablets every window and menu page now leaves a clear margin all round (40 px above and below and 24 px at the sides in portrait; wider sides in landscape).
- The forge's material row no longer pushes its › button off the edge in a narrow window.
- New check: `node test/closeout.js` opens every camp window on three phone sizes and taps outside each one.
- *Why:* the user's feedback. Perk points piled up unused, and "tap outside to close" didn't work on the vendor windows, because on a phone there was no outside to tap.

### v0.41: Twin sticks, tap outside anything to close (Dec 14)
- **The left stick strafes by default.** Pushing it sideways steps left and right instead of turning. Options → Controls → Left stick switches back to TURN. A controller's left stick follows the same setting. The A/D keys still turn in flow mode.
- **A right stick above the ATTACK and USE/CAST buttons.** Push it sideways to turn and up or down to look, like a controller's right stick. It follows the Look spring setting. Dragging the view still turns too.
  - Portrait phones: to make room, the bars and hotbar sit left of the right stick, the hotbar wraps onto a second row when it's long, and the weapon/spell boxes are hidden (the ATTACK and round cast buttons show the same thing).
  - Landscape: the minimap is a little smaller so the stick fits below it.
- **Tapping outside a window closes it everywhere:** vendors and other camp visitors, crafting stations, the stairs prompt, the options menu and all the menu pages. The title and death screens still need a choice.
- *Why:* the user's control feedback. Strafing on the left stick and looking on the right is the standard twin-stick layout, and tap-outside-to-close should work the same on every window.

### v0.40: Tidier top-right HUD (Dec 14)
- **The minimap sits in the very top-right corner**, and the floor name (FLOOR 3, CAMP) is shown inside it along the bottom edge. With the minimap off (TAB), the floor name shows in the corner instead. On portrait phones the compass strip and the notifications now sit to the left of the map, so they don't overlap it.
- **Gold is gone from the HUD.** It still shows on the Pack/Hero page stats, when you pick it up, and in the shops.
- **Perk points show just above the mana bar** when you have some to spend.
- The compass strip's canvas now matches its on-screen width, so it stays crisp when narrowed.
- *Why:* the user's HUD feedback: gold isn't needed on screen, perk points belong with the bars, and the floor name and map belong together in the corner.

### v0.39: Look spring is an option, crosshair steps aside (Dec 14)
- **Look spring is now an option, off by default.** Drag up or down to look, and the view stays where you leave it, up to the same limit as before. Turn the spring on in Options → Controls → Look spring: tilting then resists more the further you go, and the view eases back to level when you let go. With the spring off, the controller's right stick moves the view up and down at a steady rate instead of springing.
- **The crosshair hides while a USE card is showing** (door, stairs, merchant, station), so it no longer sits on top of the card in the middle of the screen.
- *Why:* playtest feedback from the user. The spring should be a choice, not the default, and the crosshair cluttered the use card.

### v0.38: Smoother fights with small monsters (Dec 14)
- **No freeze on small kills.** Before, every kill froze the world for about a tenth of a second and shook the camera. Rats (6 HP) and spiders (9 HP) usually die in one hit, so fighting them meant a freeze and a shake on nearly every swing, which felt like a frame-rate drop. Now kills of foes under 10 HP give only a light shake. Tougher foes get a slightly shorter freeze, and bosses keep the full one. Critical hits only freeze on tough foes that survive the hit.
- **New option:** Options → Video → Hit-stop & shake turns the freeze and camera shake off.
- **Less garbage per sound.** Noise-based sounds (hits, swings, kills) reuse cached buffers instead of making a new one every time. The monster blood and corpse textures for a floor are built when the floor loads, not at the first kill, so the first kill no longer hitches.
- **Sprite drawing** uses one object shape for every sprite, so the browser can optimize the loop.
- *Why:* the user found the frame drop happened most with rats, less with spiders, and not noticeably with goblins. Measuring showed that drawing a rat costs the same as drawing a spider or goblin. The order matched how often each one dies in one hit (rat 6 HP, spider 9, goblin 11): the "drop" was the kill freeze firing on almost every swing.

### v0.37: Look up and down again, one menu window, faster drawing (Dec 14)
- **Vertical look is back, with a graduated spring.** Drag the view (or move the mouse, or the right stick) to look up or down. The further you tilt, the more it resists. When you let go, the view eases back to level without overshooting: lift your finger, rest the mouse for about half a second, or centre the stick.
- **Every menu page is the same window.** Pack, Hero, Spells, Map, Log and Options all have the same size, with the tab strip pinned on top. A big footer shows "‹ previous page", **CLOSE** and "next page ›", so it's obvious you can swipe. Tapping anywhere outside the window closes it, on every page. The Pack page scales to fit the window in landscape.
- **Faster drawing on phones.**
  - The screen canvas is capped at 2× pixel density. A 3× iPhone was redrawing about 2.3 million screen pixels every frame (1170×1992); now it's about 1 million (780×1328). The 3D view itself is unchanged.
  - New Options → Video → Auto resolution (on by default) lowers the 3D resolution a little when frames run long and raises it again when there's room.
  - The look-info card no longer forces a style pass every frame, and the stick's ring is drawn more cheaply.
- *Why:* playtest feedback. The user wanted vertical look back with a spring. The pages looked and felt different from each other, the small CLOSE buttons were hard to hit, and the frame rate dropped from v0.35 to v0.36. The frame rate dropped because free movement redraws the screen every frame while you walk or turn, where the grid mode only redrew during each short step. The cost per frame was the same as before; it just paid every frame now.

### v0.36: Time moves when you move (Dec 14)
- **Flow time** replaces the grid turn-based mode, and it's the new default. You walk and turn freely, but the dungeon only moves while you do. Stand still and everything freezes, a monster's raised weapon included. Walking passes time at the normal rate. Turning is free. Each swing lets a moment pass, scaled by the weapon: daggers and fists are quick, axes and maces slow. Spells, potions and doors each take a moment too. Options → Controls → Time switches to plain real time. Old settings saved as turn-based load as flow.
- **Sneaking has costs now.** You move at half speed, so the world gets twice the time per tile. Attacking from the shadows gives you away (the first strike still gets the sneak bonus). You can't start sneaking while a monster is hunting you; break its line of sight first. Dodge and block are halved while you're crouched.
- **No looking up or down.** Dragging and the mouse only turn you.
- **Console-style controls on phones and tablets.**
  - A fixed stick bottom-left: push to walk, push sideways to turn.
  - Bottom-right, a big ATTACK button and a smaller one that shows USE (OPEN, TALK, EXIT...) when something usable is in front of you, and your readied spell otherwise. Hold it for the spell list.
  - Drag anywhere on the view to turn; tap to strike. WAIT, POTION, HERO and PACK buttons are gone from the corners.
  - A/D and the controller's left stick turn too (no strafing in flow).
- **One menu with pages.** A pack button at the end of the hotbar opens Pack, Hero, Spells, Map, Log and Options as pages of one menu. Swipe left or right between them (not inside the backpack grid or paperdoll, which keep drag and drop), or tap the tabs on top. On a PC, I/K/M/L open a page and Q/E or the arrows flip; on a controller, LB/RB.
- **First-time hint** showing how to walk, turn and strike. It fades once you've walked a few tiles and doesn't come back.
- Monster wind-ups and cooldowns now run on a world clock. In real-time mode, closing a menu in the middle of a wind-up no longer lands the blow at once.
- `test/flow.js` replaces `test/turnbased.js` and `test/tbbot.js`.
- *Why:* playtest feedback. It wasn't obvious how to move, turning tile by tile felt rigid, looking up and down wasn't needed, and sneaking had no downside, so it was always on. The corners were cluttered.

### v0.35: Swipe to move, smooth walking (Dec 7)
- The on-screen arrow pad is gone by default; the whole view takes swipes. A swipe acts as soon as your finger has moved far enough (about 30 px), not when you lift it.
- Swipe up and hold to keep walking forward, swipe down and hold to keep walking back; lift your finger to stop. A left or right swipe turns once, even if you hold it.
- Walking several tiles is now one smooth glide: you speed up once, cruise at a steady pace (about 2.7 tiles a second) and slow down only at the last tile. Before, every tile sped up and slowed down on its own, which made a start-stop rhythm.
- The arrow pad is still there as an option (Options → Controls → Arrow pad).
- The head bob settles back to its rest pose whenever you stop.
- *Why:* playtest feedback: the movement buttons took up room, and walking across several tiles felt rhythmic.

### v0.34: A saunter, not a loop (Dec 7)
- Head bob in turn-based mode: each step forward or back, the view sways out to one side and dips, then comes back to centre. The next step sways to the other side. The weapon in your hand follows the same path.
- *Why:* playtest feedback: the old bob felt like going in circles. The camera only dipped, while the weapon mixed a vertical wave with a slower sideways one and traced a loop.

### v0.33: Notifications clear the camera cutout; weapon box attacks (Dec 7)
- The fading notifications are 30% smaller. On phones they, the compass, floor/gold info, minimap and button rows now keep clear of the camera cutout and rounded corners (the screen's safe areas), with a little extra margin.
- In landscape, the arrow pad and action buttons are a little smaller (50 px, still easy to tap) so the bars and hotbar fit between them at the bottom, and the minimap sits higher so it no longer covers the top of the action buttons.
- Tapping the weapon box (your weapon's icon next to the hotbar) now attacks, the same way the spell box casts. It used to open the hero screen; HERO still does that.
- *Why:* playtest feedback: in landscape the camera cutout hid the first words of each notification, and tapping the sword at the bottom centre opened the hero screen instead of attacking.

### v0.32: Inverted-T arrow pad, sneak on the hotbar (Dec 7)
- The arrow pad is now an inverted T: forward on top; turn left, back and turn right below.
- Sneak is a hotbar slot (key 2), next to the potion, and lights up blue while you're sneaking. Spells moved to keys 3 and up. X still toggles sneak. The separate floating SNEAK button is gone from the modern HUD; the classic layout keeps it.
- *Why:* playtest feedback: turns belong beside back, like a keyboard's arrow keys, and sneak should be used like a skill or spell.

### v0.31: Fluid steps and head bob, no strafing (Dec 7)
- Turn-based movement eases in and out instead of snapping. Holding forward starts the next step just before the current one ends, so walking flows. Steps take about a third of a second; turns are a little quicker.
- The view dips once per tile when you walk forward or back (head bob). Turning doesn't bob.
- No more strafing in turn-based mode. The arrow pad is turn left, forward, turn right on top, with back below. A/D and a controller's LB/RB now turn.
- Monsters ease into their new tile too, at a matching pace.
- Fix: in v0.29-v0.30, a leftover line from real-time movement snapped the camera to the new tile at the start of every step, so steps never glided; only turns did.
- *Why:* playtest feedback: movement felt too snappy, and strafing isn't needed.

### v0.30: Landscape HUD at the bottom (Dec 7)
- On phones and tablets in landscape, the health and mana bars, XP strip, weapon box, hotbar and spell box now sit at the bottom centre, between the arrow pad and the action buttons. They shrink a little if the gap is tight. On very small phones (iPhone SE size), where they wouldn't fit at a readable size, they sit just above the buttons instead.
- Portrait and PC layouts are unchanged.
- Fix: in turn-based mode, a key, d-pad or stick press held a little longer than one glide (about 0.2 s) took two steps. Now the first press acts at once and holding only repeats after 0.3 s, like the on-screen arrows.
- *Why:* playtest feedback: in landscape they sat in the middle of the screen, over the view.

### v0.29: Turn-based play is back (Dec 7)
- The default is now turn-based, Grimrock-style: you step one tile and turn 90 degrees at a time with a short glide. Every step, attack, spell, potion, door or WAIT is one turn, and then each monster takes its turn: it steps one tile toward you, or attacks if it's next to you. Turning is free. Nothing moves while you stand still.
- Phones: an arrow pad (turn left, forward, turn right / step left, back, step right) replaces the stick. Swipe the view left or right to turn, up or down to step; tap it to strike the foe in front of you. Holding an arrow keeps walking.
- PC: W/S or UP/DOWN step, A/D step sideways, LEFT/RIGHT turn. The mouse is not captured; click the view to strike, right-click to cast. Controllers: d-pad or left stick to step and turn, LB/RB to step sideways.
- A press made during a glide is queued, so quick taps are never lost.
- Melee hits only the foe in the tile you face. Bows, thrown weapons and bolt spells still fly straight ahead.
- Real time is still there: Options → Controls → Combat switches between TURN-BASED and REAL-TIME, even mid-floor.
- Balance is unchanged for now. A simple bot (`node test/turnbased.js`, which never shops, sneaks or retreats) died on floors 2, 2 and 5.
- *Why:* the game is meant mainly for phones, and real-time combat with a stick plus drag-to-look was hard to handle on a touch screen. We want to try turn-based play before redesigning the mobile UI.

### v0.28: Skills & perks tab (Nov 16, `9f49b66`)
- Inventory and Skills & Perks are now two tabs in one window. The tab shows unspent perk points, and skills are laid out in five columns on wide screens.
- Pressing I or K opens that tab, and pressing it again closes the window. HERO, the bedroll and the weapon box open the skills tab.
- *Why:* a separate character screen felt disconnected; skills and gear belong together, like in Diablo.

### v0.27: Inventory fits the screen (Nov 16, `f93f6a1`)
- Landscape layout: paperdoll, stats and backpack sit side by side. The panel scales itself to fit the window and re-fits on resize. Phones keep the stacked, scrollable layout.
- Starter tunic armor restored to 1.
- *Why:* you had to scroll the inventory on a PC.

### v0.26: Gear slots, jewelry, Diablo-style inventory (Nov 16, `ddd8d03`)
- Armor is now separate pieces: head, chest, arms, both wrists (bracers), hands, legs and feet, plus two rings and a necklace. Jewelry is always magic.
- A full suit adds up to what one suit of armor gave before. Smaller pieces carry weaker affixes.
- Mixed armor counts by weight share (cloth 1, leather 2, metal 3), so stealth, dodge, caster/martial bonuses and armor perks scale with how much of each type you wear.
- Paperdoll with a pixel avatar dressed in your gear, a stats panel with numbers and percentages, and a 10x5 backpack where items have sizes.
  - Drag items to move or equip them; right-click or double-click to quick-equip.
- Crafting recipes for every piece. The Armorer sells pieces, the Mystic sells jewelry.
- Old saves: the old suit becomes the chest piece plus a matching set of the same tier. Pack items that don't fit the new grid move to the stash.
- *Why:* the inventory read like a list; we wanted Diablo-style slots, sized items and visible character stats.

### v0.25: Show what you're looking at (Nov 16, `444a768`)
- A name card above the [E] prompt for crafting stations (with your craft skill), merchants and visitors (name and wares), camp staff, doors, stairs and the gate.
- The foe under the crosshair shows its name, awareness and a health bar.
- *Why:* you couldn't tell which crafting table or merchant was which.

### v0.24: Real-time combat overhaul (Nov 16, `7a7db8e`)
- Monsters move freely, surround you, path around walls and wind up before attacking. They show an attack pose, a red glow and a growl, so you can step back and make them miss.
- Melee hits the foe nearest the crosshair. Bows, thrown weapons and bolt spells fly along the crosshair.
- Screen shake when you're hit, and hit-stop on crits and kills.
- Starting health 26 → 32. Corner minimap (TAB). M opens *and* closes the map.
- *Why:* playtest bot finding: right after the real-time switch, 2 of 3 bot runs died on floor 1. Monsters
  hit with no warning and still moved like turn-based pieces.

### Tooling: real-time playtest bot (Nov 16, `7f93766`)
- `test/playtest.py` + `test/rtbot.js`: a bot plays a fresh hero in real time and reports what happened.
- The frame-time clamp was raised so a low frame rate no longer slows the world down.

### v0.23: Death animations and persistent corpses (Nov 16, `61bcb77`)
- Monsters flash, get knocked back, topple and stay on the floor as darkened corpses. Rats and spiders end up belly-up. Corpses are saved with the floor.
- The camp sky is now a fixed dome sampled by view angle, so the stars stay put.
- *Why:* in real time, monsters vanishing on death felt cheap. The sky slid along with the camera.

### v0.22: Native resolution and fullscreen by default (Nov 16, `9135fe9`)
- PCs default to native resolution; phones and tablets default to HD for speed.
- "Start in fullscreen" is on by default and kicks in on your first click, tap or key press. `play.bat` launches Edge fullscreen.

### v0.21: HUD scaling, weapon and spell boxes (Nov 16, `922a1f2`)
- The HUD scales from one CSS variable instead of CSS `zoom`. This fixed uneven text and misplaced click targets at 1080p.
- Weapon box (name underneath) on the left of the hotbar, readied-spell box on the right. Hotbar: 1 = potion, 2+ = spells.

### v0.20: Modern HUD (Nov 16, `8324d51`)
- Full-screen view, crosshair, Skyrim-style compass, fading notifications, bars, an XP strip and a hotbar. The classic layout is kept as an option.
- PC: the cursor only appears in menus. Click-and-drag look is gone.
- *Why:* the game should feel like Minecraft/Skyrim, not a classic CRPG panel.

### v0.19: Look up/down, E to interact, quit (Nov 16, `1db1be6`)
- Look up and down, with an invert option.
- E interacts with doors, NPCs, stations, the gate and stairs. Walking into things no longer uses them. An [E] prompt shows when something is usable.
- Q/E no longer turn. QUIT GAME added. Fullscreen started from the menu keeps Escape for the game; hold Escape to leave.

### Tooling: auto-sync (Nov 16, `ab73afe`)
- `play.bat` pulls the latest version before launching. `autosync.bat` pulls every 60 seconds. Both only fast-forward.

### v0.18: Real-time play (Nov 16, `48dd430`)
- Turn-based play is replaced entirely by free movement: WASD + mouse, a virtual stick + drag on touch, analog sticks on a controller.
- The world runs on a 700 ms clock and pauses in menus. Weapons have per-weapon cooldowns.
- The weapon is drawn in view with a walk bob and a swing. FOV and look sensitivity settings added.
- Jumping was considered and dropped.
- *Why:* the big swing: fluid movement and animated attacks. The last turn-based build is commit `af9c9ac`.

### v0.17: Save transfer and controller (Nov 16, `af9c9ac`)
- Export a hero as a compressed save code (copy, share or download) and import it on another device.
- Gamepad support: play with any standard controller, d-pad/A/B navigate every menu, Start opens the menu.

### v0.16 + options: first repo commit (Nov 16, `c54559b`)
- The game moved from the phone to a PC and onto GitHub Pages.
- Added the Escape main menu (sound, video and controls tabs) and native-resolution rendering.
- *Why:* an auto-converted Godot port came out as a shell of the real game, so we kept developing in the browser (see Lessons learned).

---

## Builds before the repo (v0.1-v0.16, Nov 15-16, made on an iPhone)

| Build | When | What changed | Why |
| --- | --- | --- | --- |
| v0.16 | Nov 15, eve | Gi (fighter cloth armor); bonus for martial fighters in cloth; bo staff; wizard staff; cleric's mace; Fletching renamed Woodworking, staves made there | Martial needed a cloth identity; requests for staves and caster weapons |
| v0.15 | Nov 15, eve | Phase 3b: 7 crafting stations and skills, 6 materials in 9 grades, salvaging, enchanting, spell empowerment; deep floors retuned | Crafting phase; the late game was too easy in simulation |
| v0.14 | Nov 15, eve | Throwing knives, shurikens, handwraps; item cards show skills used and armor build effects | More thrown/martial weapons, clearer cards |
| v0.13 | Nov 15, eve | Camp music rebuilt (warm 12-string guitar, reverb); material-tinted gear icons with rarity frames | Camp music was loud and harpsichord-like; gear needed real icons |
| v0.12 | Nov 15, eve | Phase 3a: walkable camp (palisade, night sky, campfire), trainer, quartermaster, stash, gate, bedroll; Bazaar-style visitors (pick 1 of 3) | Camp should be a place, not a menu |
| v0.11 | Nov 15, eve | Tap-to-expand log removed | It popped open by accident |
| v0.10 | Nov 15, eve | Death animations (flash, squash, dither fade), blood spray and stains, bouncing loot; armor materials per type | Requests for juice; "Iron Robe" naming bug |
| v0.9 | Nov 15, aft | Sleeping monsters, steadier idle facing, full log viewer | Monster backs were rarely visible; wanted to read the log |
| v0.8 | Nov 15, aft | Scrollable log with a LATEST button | Wanted to scroll back |
| v0.7 | Nov 15, aft | Sneak toggle, monster facing + vision cones, back sprites, losing track; metal hurts sneaking; one-tap casting; 5 retrievable javelins; calmer boss music | Stealth unclear, javelins overpowered, casting clunky |
| v0.6 | Nov 15, aft | Phase 2: 19 use-based skills, perks, weapon/armor types, shields, ranged, 9 spells and mana, magic/rare items, character sheet, sneak multipliers; 8-bit metal soundtrack | Elder Scrolls-style progression |
| v0.5 | Nov 15, aft | Phase 1: loot fix (gear stopped improving past floor ~12), difficulty reshaped (hard start, eases), redrawn monsters, minimap arrow, 3 save slots | 6-hour playtest feedback |
| v0.4 | Nov 15, morn | Clearing a floor returns you to camp; clearer merchant; new rat and skeleton; procedural chiptune | The continue/return choice had no risk or reward |
| v0.3 | Nov 15, morn | Built-in pixel font, no network, offline service worker | Playing on a flight |
| v0.2 | Nov 15, morn | Low-res raycaster, pixel textures, dithered light, pixel monsters, guardians, camp upgrades, persistent hero | More classic look; roguelite progression |
| v0.1 | Nov 15, early | First playable: grid movement, touch + swipes, turn-based combat, 9 monsters, loot, random floors, minimap, autosave | An Arena/Daggerfall-style crawler for iPhone |

---

## Lessons learned

### Process
- **Check landscape too when a screen splits into panels.** Millbrook's text window looked fine in portrait. In landscape, its topic buttons squeezed the text to three lines until the sizes were tightened for landscape.
- **Tests that skip steps can make errors the game never would.** The tutorial test sent a hero to the title screen without leaving camp, so camp kept drawing visitors for a hero who had none. Copy the game's own path (Quit clears the floor first), and guard cheap lookups anyway.
- **A test that counts how far something moved in wall-clock time is flaky in headless Chrome.** "Turning costs no time" asked for a 0.2 rad turn in half a second and sometimes got 0.1 when the machine was busy. Check the rule (no world time passed), with a loose threshold on the amount.
- **Names clash in a single file.** The intro's state was first called `IN`, which is already the input object: the whole script failed to load. Search for a short name before adding it.
- **Run tests from the scratchpad.** v0.42 committed two screenshots because a test ran from the repo folder and wrote them there.
- **Redraw when a card covers the view.** The renderer only redraws when something changes, so a HUD element that appears or moves (like Trunelro's card) must set `dirty=true`, or the old frame stays on screen.
- **Test a feature on the screen size it will be used on.** v0.41 made every window close on a tap outside and tested it on a PC screen, where there is plenty of outside. On a phone, most camp windows filled the screen and there was nothing to tap.
- **"It lags when X is on screen" may be feel, not frames.** Measure the per-type draw cost before optimizing art. A short freeze-frame (hit-stop) that fires on every swing reads as a frame drop. Effects meant for rare, big moments should scale with how big the moment is.
- **A playtest bot pays for itself.** It caught the late-game ease in v15 and the floor-1 death spike after the real-time switch, both before a human hit them.
- **Keep the old mode behind a switch when trying a big mechanic change.** v0.29 put turn-based play back as a setting instead of replacing real time, so both can be compared on the same build and the gear, inventory and look-info work from v0.19-v0.28 carried over untouched.
- **Check that an animation actually animates, not just where it ends.** v0.29's test checked that a step *ended* centred on the next tile, which a snap passes too. A frame-by-frame trace of one step found the snap. The turn-based test now also checks the head bob in the middle of a step.
- **Emulators don't have camera cutouts.** Playwright's phone emulation reports zero safe-area insets, so screenshots never showed the notch hiding text. On real phones, anything laid over the full-screen view needs `env(safe-area-inset-*)` margins.
- **Flaky tests can be real bugs.** The turn-based test failed 2 runs in 5, and only when the machine was busy: a late key-up made one W press take two steps. Running the test a dozen times in parallel made it show up every time, and that's how we found it.
- **Big rewrites rot the tests.** `test/curve.py` (balance simulator) and `test/camp.py` still assume turn-based play and the old camp layout. When the mechanics change, update or retire the tests in the same change.
- **Porting by auto-translation doesn't work.** The first Godot port lost most of the game. If we port, we move the rules and data (tables in JSON via `tools/export_from_html.py`) and rebuild the presentation natively. We don't translate the renderer line by line.
- **History belongs in the repo.** v0.1-v0.16 lived only in a claude.ai doc. This file exists so the story travels with the code.
- **Commit small, one feature per commit.** Every bad change is then one `git revert` away. We record commit hashes here, because pushing tags through the sandbox proxy failed.

### Browser and engine gotchas
- **Measure the canvas flush, not just your JavaScript.** Timing `render()` showed no change between v0.35 and v0.36, because the costly part (scaling the picture onto a full-density canvas) runs later, when the browser draws. Reading one pixel back (`getImageData`) after each frame forces that work, so a loop that does both measures the true per-frame cost.
- **Don't match the canvas to `devicePixelRatio` blindly.** On a 3× phone, a full-screen canvas is millions of pixels per frame; low-res pixel art gains nothing from it.
- **Headless Chrome can drop to a few frames a second under load.** The game clamps each frame to 0.1 s, so a clock that runs on frames loses time. Tests should wait for a condition (for example "the action's time has played out") or step the update loop with a fixed dt inside the page, not sleep a fixed time and expect a number.
- **Keep game timers on a game clock, not the wall clock.** Monster wind-ups used `performance.now()`, so they kept counting while a menu was open. One world clock (`WT`) fixed real time and made flow time possible.
- **CSS `zoom` breaks click targets** on positioned elements. Scale with `calc(px * var(--u))` instead.
- **Fullscreen and Keyboard Lock need a user gesture.** Escape only stays with the game in Chrome/Edge when fullscreen is entered from inside the page with `navigator.keyboard.lock`. F11 fullscreen can't keep it.
- **Sample skies by view angle, not by screen row.** Row-based sampling skewed when looking up and down, and clamping made streaks.
- **Clamp frame time generously.** A tight clamp made the whole world run slow on slow devices.
- **Collision-triggered interaction is a trap in real time.** Bumping a door or NPC by accident opened it. An explicit USE button fixed that.
- **Real time needs telegraphs.** Instant monster hits in real time feel unfair. A visible wind-up you can dodge fixes it.
- **Grid math: `Math.floor`, not `Math.round`,** when turning a pixel position into a grid cell (the drag-and-drop bug).
- **Check return shapes.** `gearIconTex` returns `{tex, u}`. Using it as a texture crashed the weapon box.

### Saves
- **Every data-shape change needs a migration** in `migrateHero` / `setupEq`, and it should be tested on an old save. The armor-suit → pieces split worked because we turned the old suit into a chest piece plus a matching set, and overflowed the pack into the stash instead of deleting items.

### Setup (Windows)
- After installing Git, **reopen PowerShell** so it's on PATH.
- When pasting several commands, check they ran in order.
