# Clover Burrow

[**Play Clover Burrow**](https://www.drewestes.com/clover-burrow/) · A browser game by Drew Estes

Help a family of groundhogs make a home beneath the Blue Ridge foothills. Dig a tunnel, furnish a reading nook, or put together a band. Keep an eye on the goat if you like your curtains.

[![The family reading, playing guitar and sharing their burrow with a goat](docs/clover-burrow.png)](https://www.drewestes.com/clover-burrow/)

## Getting started

- Choose a groundhog in **Family** or tap one on the map. Tap soil to dig, open ground to walk, or a furnishing to use it.
- Drag to look around. Pinch or use the mouse wheel to zoom. On a keyboard, use the arrow keys or WASD to pan.
- **Room** adds space and **Furnish** makes it yours. The pencil on a room opens renovation options.
- Tap the journal or press **J** for milestones. Press **H** for help. There’s no time limit.

The game saves automatically in this browser’s local storage. Return with the same browser profile on the same device and site to continue. Clearing site data removes the save. The game has no player accounts or cloud saves.

## Run locally

The playable site is already in `docs/`. From the repository root, run this command with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000/). The hosted build loads music and night sky artwork on demand, so use a web server when testing it.

## Make changes

Edit the game in `src/`. The art and audio generation scripts are in `art/` and `audio/`. The rendered media is included. Rebuilding the game only requires Python 3 and Node.js.

```sh
python3 build.py
python3 -m unittest -v
```

Check the local game, then commit the source and updated `docs/` together. GitHub Pages serves `docs/` on the `main` branch. Keep asset links relative so the game runs at a project path.

To make a single HTML file that works offline, run `python3 build.py --offline` and open `dist/index.html`. The offline file embeds the recordings, artwork and fonts. An offline copy has its own browser storage.

## Credits

- Game by Drew Estes. “Slow My Breathing (Instrumental)” by Drew Estes.
- “Peaches on the Porch” uses guitar and piano samples adapted from [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) by Nicholaus Brosowsky (Iowa, Karoryfer, VSO2), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Samples were retuned, filtered and mixed into the performance.
- Nunito by the Nunito Project Authors, distributed under the [SIL Open Font License](src/OFL.txt).
