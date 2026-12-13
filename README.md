# Chamber of Chess

Play a House bot, or watch two of them play each other. Victor, Gabe, Ethan, Jeremy, Asher, and Max cover ratings from 250 to 1100. Players, Fictional, and the Engine stay on the lobby as coming soon. After the game, download the PGN or walk through it with a coach.

Stockfish 19 labels candidate moves and does not choose. A move’s score is skill times that label, plus a style weight from the friend’s games, plus a small noise term. Skill rises from about 0.35 at 250 to about 0.85 at 1100. A position they have already played adds the move they chose. The six game exports are not in this repo yet, so the stored habit rates are flat and the skill term decides. The written opening books stay in the app for the review “Book” label.

The bots named for public players use those players’ published opening ideas. They are opponents in this app, not the people themselves.

## Run

```bash
npm install
npm test
npm run dev
```

The board is at http://127.0.0.1:5173. `npm start` serves a production build and the review API on port 8787 after `npm run build`.

## Deploy

Vercel imports this repo as a Vite app. `vercel.json` sends cross-origin isolation headers. The site root is `/`.

GitHub Pages builds from `.github/workflows/pages.yml` on every push to `main`. The workflow sets `BASE_PATH` to `/chamber-of-chess/` (the repository name). In the repository settings, Pages has to use GitHub Actions as the source. Stockfish 19 lite runs in the browser on both hosts.

Cerberus stays unavailable on both hosts. It needs the native binaries in `server/engines`, and those are not part of either deploy.

## Review

Stockfish 19 reviews in the browser. Cerberus (Patricia 4, then Velvet 8.1.1 Risky, then Velvet 8.1.1 Normal, chosen by how many pieces remain) reviews through `/api/cerberus` when `server/engines/patricia` and `server/engines/velvet` are present. Those binaries are built from their public sources and are not part of the app bundle. When they are missing, the picker says Cerberus is unavailable.

## Engines

Stockfish 19 lite and Fairy-Stockfish are GPL-3.0. Their license texts are in `public/engines/stockfish/Copying.txt` and `public/engines/fairy/Copying.txt`.
