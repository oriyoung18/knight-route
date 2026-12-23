const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('./puzzle.js');

test('diagonal, wraparound and rock landings are illegal', () => {
  const map = { walls:[9], gems:[4,12] };
  assert.deepEqual(P.moves(map,0),[15]);
  assert.equal(P.visit(map,{pos:0,mask:0},8),null);
  assert.equal(P.label(0),'A7');
  assert.equal(P.label(48),'G1');
});
test('shortest path collects both gems before finishing', () => {
  const map = {start:0,goal:39,gems:[9,24],walls:[]};
  const route = P.solve(map);
  assert.equal(route.length,3);
  assert.ok(!P.done(map,{pos:39,mask:2}));
  assert.equal(P.solve({...map,walls:[9,15]}),null);
});
test('each seed repeats and has a playable shortest route', () => {
  for (let seed = 0; seed < 160; seed++) {
    const map = P.generate(seed);
    assert.deepEqual(P.generate(seed),map);
    let state = {pos:map.start,mask:0};
    const path = P.solve(map);
    assert.ok(path && path.length >= 7 && path.length <= 11);
    for (const pos of path) {
      state = P.visit(map,state,pos);
      assert.ok(state);
    }
    assert.ok(P.done(map,state));
  }
});
