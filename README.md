# Myla's Zombie Mansion

A 2D cartoon browser game. Open `index.html`; there is nothing to install or build.

| Key | Action |
|---|---|
| ← → (or A D) | Walk |
| J | Jump |
| U (hold) | Go faster |
| H | Punch (resume, while paused) |
| T | Use the selected item |
| 1–5 | Choose blaster, cage, hammer, sandwich, disco ball |
| B | Build and shop, at home |
| ↓ | Drop off a ledge |
| 6 | Pause |
| M | Save |

- `js/art.js` draws everything and holds no game state.
- `js/game.js` holds the rules. The tuning numbers (prices, lives, day length, seal chance) are at the top.
- Saves live in the browser's `localStorage`.
