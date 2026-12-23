'use strict';
const $ = id => document.getElementById(id);
const daily = Number(new Date().toISOString().slice(0,10).replaceAll('-',''));
let seed, map, historyStack, par, suggestion, best;
const icon = id => `<svg aria-hidden="true" viewBox="0 0 64 64"><use href="#${id}"/></svg>`;
const current = () => historyStack.at(-1);

function load() {
  const raw = location.hash.slice(1);
  seed = /^\d{1,10}$/.test(raw) && +raw <= 4294967295 ? +raw : daily;
  map = Puzzle.generate(seed);
  par = Puzzle.solve(map).length;
  best = null;
  try { best = Number(localStorage.getItem('route:' + seed)) || null; } catch {}
  $('tag').textContent = (seed === daily ? 'Daily puzzle' : 'Free play') + '  /  ' + seed;
  $('daily').setAttribute('aria-pressed', String(seed === daily));
  $('par').textContent = par;
  restart();
}

function restart() {
  historyStack = [{pos:map.start,mask:0}];
  suggestion = null;
  render('The small dots show your legal jumps.');
}

function play(pos) {
  if (Puzzle.done(map,current())) return;
  const next = Puzzle.visit(map,current(),pos);
  if (!next) {
    $('message').textContent = 'Try a highlighted square. Rocks block landings.';
    return;
  }
  const previous = current();
  historyStack.push(next);
  suggestion = null;
  let note = 'Landed on ' + Puzzle.label(pos) + '.';
  if (next.mask !== previous.mask) note = next.mask === 3 ? 'Both gems collected. Head for the flag!' : 'One down. Find the second gem.';
  if (pos === map.goal) note = 'Grab both gems and come back to the flag.';
  render(note);
}

function render(message) {
  const state = current(), n = historyStack.length-1;
  const win = Puzzle.done(map,state);
  const choices = win ? [] : Puzzle.moves(map,state.pos);
  if (win) {
    message = n === par ? 'Perfect route! You matched the shortest path.' :
      `Solved in ${n} jumps. Can you save ${n-par} on a replay?`;
    best = Math.min(best || Infinity,n);
    try { localStorage.setItem('route:' + seed, best); } catch {}
  }
  $('board').classList.toggle('win',win);
  for (let i = 0; i < 49; i++) {
    const tile = $('board').children[i];
    const gem = map.gems.indexOf(i);
    const piece = i === state.pos ? 'horse' : map.walls.includes(i) ? 'rock' :
      i === map.goal ? 'flag' : gem !== -1 && !(state.mask & (1 << gem)) ? 'gem' : '';
    const open = choices.includes(i);
    tile.className = [open?'open':'', piece, i===suggestion?'suggest':''].join(' ');
    tile.setAttribute('aria-label', [Puzzle.label(i),piece,open?'legal jump':''].join(' ').trim());
    tile.innerHTML = (piece ? icon(piece) : '') +
      (i%7===0 ? '<span>'+(7-Math.floor(i/7))+'</span>' : '') +
      (i>=42 ? '<small>'+'ABCDEFG'[i%7]+'</small>' : '');
  }
  $('count').textContent = n;
  $('gems').textContent = ((state.mask&1) + (state.mask>>1)) + '/2';
  $('hint').disabled = win;
  $('undo').disabled = n === 0;
  $('best').textContent = best ? 'Best · '+best+' jumps' : 'Best · —';
  $('message').textContent = message;
}

for (let i = 0; i < 49; i++) {
  const tile = document.createElement('button');
  tile.onclick = () => play(i);
  $('board').append(tile);
}
$('hint').onclick = () => {
  const path = Puzzle.solve(map,current());
  suggestion = path[0];
  render(`Jump to ${Puzzle.label(suggestion)}. ${path.length} left from here.`);
};
$('undo').onclick = () => {
  if (historyStack.length > 1) historyStack.pop();
  suggestion = null;
  render('Last jump undone.');
};
$('reset').onclick = restart;
$('random').onclick = () => { location.hash = crypto.getRandomValues(new Uint32Array(1))[0]; };
$('daily').onclick = () => { if (seed !== daily) location.hash = daily; };
$('share').onclick = async () => {
  const text = location.protocol === 'file:' ? '#' + seed : location.href.split('#')[0] + '#' + seed;
  try {
    await navigator.clipboard.writeText(text);
    $('message').textContent = location.protocol === 'file:' ? 'Puzzle code copied. Append it to the game URL.' : 'Puzzle link copied.';
  } catch { prompt('Copy the puzzle link or code',text); }
};
window.addEventListener('hashchange',load);
load();
