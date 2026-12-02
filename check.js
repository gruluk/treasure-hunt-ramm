// Sanity-checks public/hunt.js. Run: npm run check
import assert from 'node:assert/strict';
import hunt from './public/hunt.js';
import { ROOMS } from './public/floorplan.js';

const ids = new Set();
const roomIds = new Set(ROOMS.map((r) => r.id));
assert.ok(hunt.firstRiddle && hunt.finale?.title, 'firstRiddle and finale are required');
assert.ok(hunt.clues.length > 0, 'need at least one clue');
hunt.clues.forEach((c, i) => {
  const at = `clue #${i + 1} (${c.id})`;
  assert.match(c.id ?? '', /^[a-z0-9-]+$/, `${at}: id must be lowercase letters, digits, dashes`);
  assert.ok(!ids.has(c.id), `${at}: duplicate id`);
  ids.add(c.id);
  assert.ok(roomIds.has(c.room), `${at}: unknown room "${c.room}" (see floorplan.js)`);
  if (c.spot) {
    const [x, y] = c.spot;
    const r = ROOMS.find((r) => r.id === c.room && x >= r.rect[0] && x <= r.rect[2] && y >= r.rect[1] && y <= r.rect[3]);
    assert.ok(r, `${at}: spot [${x}, ${y}] is not inside room "${c.room}"`);
  }
  if (i < hunt.clues.length - 1) assert.ok(c.riddle, `${at}: needs a riddle (leads to the next clue)`);
  if (c.question) assert.ok(c.question.prompt && c.question.answers?.length, `${at}: question needs prompt + answers`);
});
const placeholders = JSON.stringify(hunt).match(/PLACEHOLDER/g)?.length ?? 0;
console.log(`✓ ${hunt.clues.length} clues OK${placeholders ? ` — ${placeholders} PLACEHOLDER texts left` : ''}`);
