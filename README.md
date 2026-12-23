# Knight Route

Collect both gems, avoid the rocks and reach the flag in as few knight moves as possible. Everyone gets the same puzzle for a given UTC date.

![An example board with a knight, two gems and a flag](preview.svg)

## Play

[Download Knight Route](https://github.com/oriyoung18/knight-route/archive/refs/heads/main.zip), extract the folder and open `index.html`. Select a marked square to jump. Rocks block landings, but the knight can jump over them. You can visit the flag early and come back after collecting both gems.

**Hint** shows the next jump along a shortest route from your current position. **Undo** takes back the last move and restores the previous gem count. **Shuffle** generates a new challenge. Your best result for each puzzle stays in browser storage when available.

To replay the board above, append `#20261222` to the game address. **Copy puzzle** shares a seed on local files or a full link on a web server.

## What makes a route optimal?

A square can be worth visiting twice. Landing on B4 with one gem leaves a different problem from landing there with both. The solver tracks a square and two collection bits for each state. That bounds the search at 49 × 4 states. Each jump costs one, so breadth-first search reaches an optimal finish first.

A seeded shuffle places the pieces. The generator checks that it can find a complete route and aims for seven to eleven jumps. A fixed solvable board is available if the search budget is exhausted.

## Tests

Run `node --test test.cjs` with Node.js 20 or newer. The suite checks blocked and illegal moves, an optimal route on a small fixture, an unreachable goal and 160 repeatable puzzle seeds.

---

An [@oriyoung18](https://github.com/oriyoung18) project built with Codex.
