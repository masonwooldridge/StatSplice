import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {act, complete, current, FINGERPRINT, fresh, POOL, restore, save, total} from '../src/draft-engine.js';
import {keys, score, stat, assertCompletablePool} from '../src/v6-stats.js';

test('the dataset is fictional, uniquely identified, playable, and fingerprinted', () => {
  assert.equal(POOL.length, 72);
  assert(POOL.every(p => /^dev-\d+$/.test(p.id)));
  assert(assertCompletablePool(POOL) >= 11);
  assert.equal(createHash('sha256').update(JSON.stringify(POOL)).digest('hex'), FINGERPRINT);
});
test('seed reproduces offer order and a different seed changes it', () => {
  assert.deepEqual(fresh(2026).deck, fresh(2026).deck);
  assert.notDeepEqual(fresh(2026).deck, fresh(2027).deck);
});
test('ten picks plus one reroll complete and replay exactly', () => {
  const initial = fresh(2026, 'visible');
  let run = act(initial, {type:'reroll'});
  assert.notEqual(current(run).id, current(initial).id);
  assert.throws(() => act(run, {type:'reroll'}), /already used/);
  for (const key of keys) run = act(run, {type:'pick', key});
  assert(complete(run));
  assert.equal(new Set(Object.values(run.picks)).size, 10);
  assert(total(run) >= 0 && total(run) <= 110);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(save(run)))), run);
  assert.throws(() => act(run, {type:'reroll'}), /Run complete/);
});
test('replay rejects duplicate picks, tampered fingerprints, and unknown versions', () => {
  const run = act(fresh(123), {type:'pick', key:keys[0]});
  assert.throws(() => act(run, {type:'pick', key:keys[0]}), /Invalid/);
  assert.throws(() => restore({...save(run), fingerprint:'bad'}), /Invalid/);
  assert.throws(() => restore({...save(run), version:'unknown'}), /Invalid/);
  assert.throws(() => restore({...save(run), actions:[{type:'pick', key:'bad'}]}), /Invalid/);
});
test('rank scoring rewards higher points, lower turnovers, and averages ties', () => {
  const peers = [1, 2, 2, 4].map((n,i) => ({...POOL[i],points:n * POOL[i].games,turnovers:n * POOL[i].games}));
  assert.equal(score(peers[3], 'points', peers), 110);
  assert.equal(score(peers[0], 'turnovers', peers), 110);
  assert(Math.abs(score(peers[1], 'points', peers)-55)<1e-10);
  assert.equal(score(peers[2], 'points', peers), score(peers[1], 'points', peers));
});
test('insufficient percentage attempts do not earn percentile points', () => {
  const player = {...POOL[0],ftm:40,fta:50};
  assert.equal(stat(player, 'ft').qualified, false);
  assert.equal(score(player, 'ft', [...POOL, player]), 0);
});
