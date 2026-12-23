'use strict';
const Puzzle = (() => {
  const size = 7;
  const offsets = [[1,2],[-1,2],[2,1],[-2,1],[2,-1],[-2,-1],[1,-2],[-1,-2]];
  const label = pos => 'ABCDEFG'[pos % size] + (size - Math.floor(pos / size));
  const done = (map, state) => state.pos === map.goal && state.mask === 3;

  function moves(map, pos) {
    const row = Math.floor(pos / size), col = pos % size;
    return offsets.map(([dx,dy]) => [col + dx,row + dy])
      .filter(([x,y]) => x >= 0 && x < size && y >= 0 && y < size)
      .map(([x,y]) => y * size + x)
      .filter(n => !map.walls.includes(n));
  }

  function visit(map, state, pos) {
    if (!moves(map,state.pos).includes(pos)) return null;
    const i = map.gems.indexOf(pos);
    return { pos, mask: i < 0 ? state.mask : state.mask | (1 << i) };
  }

  // Breadth-first search on (square, collected gems). A return visit with
  // another gem in the bag can be necessary, so square alone is insufficient.
  function solve(map, start = {pos:map.start, mask:0}) {
    const queue = [{ ...start, path:[] }];
    const seen = new Set([start.pos * 4 + start.mask]);
    for (let i = 0; i < queue.length; i++) {
      const here = queue[i];
      if (done(map, here)) return here.path;
      for (const pos of moves(map,here.pos)) {
        const next = visit(map,here,pos);
        const key = 4 * pos + next.mask;
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push({ ...next, path:[...here.path,pos] });
      }
    }
    return null;
  }

  function generate(seed) {
    let s = seed >>> 0;
    function random() {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    }
    for (let attempt = 0; attempt < 100; attempt++) {
      const cells = Array.from({length:size*size}, (_,i) => i);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i+1));
        [cells[i],cells[j]] = [cells[j],cells[i]];
      }
      const map = {start:cells[0], goal:cells[1], gems:cells.slice(2,4), walls:cells.slice(4,12)};
      const path = solve(map);
      if (path && path.length >= 7 && path.length <= 11 && moves(map,map.start).length >= 3) return map;
    }
    return {start:42,goal:6,gems:[0,48],walls:[10,38,24]};
  }
  return { size, label, generate, solve, moves, visit, done };
})();
if (typeof module !== 'undefined') module.exports = Puzzle;
