import test from 'node:test';
import assert from 'node:assert/strict';
import { Queue } from '../js/queue.js';

const queueOf = (...songs) => {
  const queue = new Queue(() => 0.3);
  queue.load(songs);
  return queue;
};

test('steps through the list and stops at both ends', () => {
  const queue = queueOf('a', 'b');
  assert.equal(queue.step(-1), false);
  assert.equal(queue.step(1), true);
  assert.equal(queue.current, 'b');
  assert.equal(queue.step(1), false);
  assert.equal(queue.current, 'b');
});

test('repeat all goes round in both directions', () => {
  const queue = queueOf('a', 'b', 'c');
  queue.cycleRepeat();
  assert.equal(queue.repeat, 'all');
  queue.step(-1);
  assert.equal(queue.current, 'c');
  queue.step(1);
  assert.equal(queue.current, 'a');
});

test('shuffle keeps the current song, then plays every other song once', () => {
  const queue = queueOf('a', 'b', 'c', 'd', 'e');
  queue.pick('c');
  queue.toggleShuffle();
  const played = [queue.current];
  while (queue.step(1)) played.push(queue.current);
  assert.equal(played[0], 'c');
  assert.deepEqual([...played].sort(), ['a', 'b', 'c', 'd', 'e']);
  assert.notDeepEqual(played.slice(1), ['a', 'b', 'd', 'e']);
});

test('turning shuffle off goes back to list order from the current song', () => {
  const queue = queueOf('a', 'b', 'c', 'd');
  queue.toggleShuffle();
  queue.pick('b');
  queue.toggleShuffle();
  assert.equal(queue.current, 'b');
  queue.step(1);
  assert.equal(queue.current, 'c');
});

test('an empty queue has no current song', () => {
  const queue = queueOf();
  assert.equal(queue.current, null);
  assert.equal(queue.step(1), false);
});
