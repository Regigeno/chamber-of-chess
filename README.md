# Chamber of Chess

Play a bot, or watch two bots play each other. Every bot follows a short opening book and then a rating from 100 to 2800. After the game, download the PGN or walk through it with a coach.

Ratings from 1320 to 2800 use Stockfish 19 (`UCI_Elo`). Ratings from 100 to 1319 use Fairy-Stockfish skill levels, from −20 up to the point where Stockfish’s own dial begins. A short search means the top labels play a little under the number on the card. Nothing below 1320 is a measured human rating.

The bots named for public players use those players’ published opening ideas. They are opponents in this app, not the people themselves.

## Run

```bash
npm install
npm test
npm run dev
```

The board is at http://127.0.0.1:5173. `npm start` serves a production build and the review API on port 8787 after `npm run build`.

## Deploy

Vercel imports this repo as a Vite app. `vercel.json` sends the cross-origin isolation headers Fairy-Stockfish needs, so ratings under 1320 keep their skill levels. The site root is `/`.

GitHub Pages builds from `.github/workflows/pages.yml` on every push to `main`. The workflow sets `BASE_PATH` to `/chamber-of-chess/` (the repository name). In the repository settings, Pages has to use GitHub Actions as the source. Pages cannot send isolation headers, so a bot under 1320 plays a random legal move there. Stockfish 19, the opening books, review, and the PGN download still run in the browser.

Cerberus stays unavailable on both hosts. It needs the native binaries in `server/engines`, and those are not part of either deploy.

## Review

Stockfish 19 reviews in the browser. Cerberus (Patricia 4, then Velvet 8.1.1 Risky, then Velvet 8.1.1 Normal, chosen by how many pieces remain) reviews through `/api/cerberus` when `server/engines/patricia` and `server/engines/velvet` are present. Those binaries are built from their public sources and are not part of the app bundle. When they are missing, the picker says Cerberus is unavailable.

## Engines

Stockfish 19 lite and Fairy-Stockfish are GPL-3.0. Their license texts are in `public/engines/stockfish/Copying.txt` and `public/engines/fairy/Copying.txt`.
