# Word puzzles

Advert-free word games, published with GitHub Pages.

- `data/`: the puzzles, one file per game
- `js/`: one file per game, plus shared code. `isLow` in `js/common.js` sets when the "time to ask for more" message appears
- `tools/`: puzzle generators. Run `npm install` there, then `node check.js` after changing any puzzles

Progress is saved in the browser on each device. To play locally, run `python3 -m http.server` and open the address it shows.
- Before publishing any change, run `tools/stamp.sh` so browsers pick it up straight away
- Star Battle batches: see the top of `tools/build-stars.js`
