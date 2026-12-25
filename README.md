# Clover Burrow

[**Play Clover Burrow**](https://www.drewestes.com/clover-burrow/) · A browser game by Drew Estes

Help a family of groundhogs make a home beneath the Blue Ridge foothills. Dig a tunnel, furnish a reading nook, or put together a band. Keep an eye on the goat if you like your curtains.

[![The family reading, playing guitar and sharing their burrow with a goat](docs/clover-burrow.png)](https://www.drewestes.com/clover-burrow/)

## Getting started

- Click **Play now** on the cover. If this is a new burrow, choose **Start Digging**. Returning players resume their saved burrow. On desktop, use the plus or minus to change the size of the game without reloading it.

- Choose a groundhog in **Family** or tap one on the map. Tap soil to dig, open ground to walk, or a furnishing to use it.
- Tap **Dig** or press **1** to switch to **Fill**. Hold on a tunnel and release to fill it, or keep holding and drag along a branch. A quick tap still walks. Leave a route home and use **Undo** within 10 seconds to reopen the last stretch.
- Drag to look around. Pinch or use the mouse wheel to zoom. On a keyboard, use the arrow keys or WASD to pan.
- **Follow** keeps a selected resident in view. **Walk faster** doubles their walking pace. Drag the map to stop following.
- One of the treasures doubles as a ticket to the mountains. Look for the Shenandoah sign on the western edge of the map.
- **Room** adds space and **Furnish** makes it yours. The pencil on a room opens renovation options.
- Tap the journal or press **J** for milestones. Press **H** for help. There’s no time limit.

## Homer’s Hearth

Open the green door in Shenandoah by tapping it or pressing **F**. Walk downstairs to the feast. Tap the table to sit with the friends you’ve met. Drag the camera to look around or use **Q** and **E**. The windows share the outdoor sky and clock.

The green runner through the right arch leads to the Moonflower and Clover bedrooms. Continue straight to the study. Use either bed or the writing desk with **F** or a tap. Turn the pages of Pip’s journal at the desk. Stand up with **F**, the action button or a movement key. The house map (**M**) includes room shortcuts and a link to the trail map.

Crossing the threshold adds **Homer’s Hearth** to Burrow radio for the current save. The house music follows the trip’s mute control. Going outside restores the trail track. Returning to the burrow preserves the selected radio record.

## Keeping your burrow

The game autosaves in this browser every five seconds. Return with the same device, browser profile and site to keep playing. Clearing site data removes both the current game and the previous burrow. There are no accounts or cloud saves.

- Open **Settings** with the gear. **Export save** downloads a JSON file named with the real date, time and in-game day. Keep an extra copy before switching devices or clearing site data.
- Choose **Import save**, select a trusted Clover Burrow file and check the preview before confirming. Files are checked locally and are never uploaded. A transferred burrow keeps its discoveries, supplies and furnishings. Activities end and unfinished rooms are refunded.
- **New Game** asks twice. Starting over or importing keeps your current burrow as the single **Previous** copy in Settings. **Restore** swaps the two. Export any copy you want to keep long term.

## Run locally

The playable site is already in `docs/`. From the repository root, run this command with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The hosted build loads music and night sky artwork on demand, so use a web server when testing it.

## Make changes

Edit the game in `src/`. The entry files build the interactive cover at `docs/index.html`. Both Workbench links lead there. The cover loads `docs/play.html` in a same-origin frame only after Play now. Keep the main game URL for links and sharing. The game handles new burrows and returning players through the same save slot. The art and audio generation scripts are in `art/` and `audio/`. The rendered media is included. Rebuilding the game only requires Python 3 and Node.js.

```sh
python3 mountains/build.py
python3 build.py
python3 -m unittest -v
node test_audio.cjs
node test_hearth_music.cjs
node test_progress.cjs
node test_skyline.cjs
node mountains/tests/waterfall.cjs
node mountains/tests/hearth.cjs
```

The optional 3D outing uses WebGL 2. The game loads the mountain scene only when a player confirms the drive. The scene source is in `mountains/`. The rendered turn and trip audio in `docs/media/` are source assets for both builds. To regenerate the turn from `mountains/Pip.glb`, run `python3 mountains/bake_turn.py` with NumPy, ModernGL, EGL and FFmpeg installed.

Check the local game, then commit the source and updated `docs/` together. GitHub Pages serves `docs/` on the `main` branch. Keep asset links relative so the game runs at a project path.

To make a single HTML file that works offline, run `python3 build.py --offline` and open `dist/index.html`. The offline file embeds the recordings, artwork and fonts. An offline copy has its own browser storage.

## Credits

- Game by Drew Estes. “Slow My Breathing (Instrumental)” by Drew Estes.
- “Peaches on the Porch” uses guitar and piano samples adapted from [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) by Nicholaus Brosowsky (Iowa, Karoryfer, VSO2), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Samples were retuned, filtered and mixed into the performance.
- Nunito by the Nunito Project Authors, distributed under the [SIL Open Font License](src/OFL.txt).
- Fraunces and Nunito in the mountain scene are distributed under the [Fraunces](mountains/fraunces-OFL.txt) and [Nunito](mountains/nunito-OFL.txt) SIL Open Font Licenses.
