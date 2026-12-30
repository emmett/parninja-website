/** node scripts/test-shot-camera.js — every swing in the sample round must fit on screen in the tilted view. */
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../watch/js/shotCamera.js');

const watch = path.join(__dirname, '../watch');
const page = { console };
page.window = page;
vm.createContext(page);
vm.runInContext(fs.readFileSync(path.join(watch, 'js/replayEngine.js'), 'utf8'), page);
const E = page.ReplayEngine;
const sizes = [
  { width: 393, height: 635, top: 92 },
  { width: 375, height: 430, top: 92 },
  { width: 852, height: 230, top: 24 },
  { width: 1280, height: 618, top: 24 },
];

let shots = 0;
for (const file of ['warm-springs-2026-09-11.json', 'sample-round.json']) {
  const round = E.normalizeRoundForReplay(JSON.parse(fs.readFileSync(path.join(watch, 'fixtures', file))));
  for (const hole of E.buildRoundReplayTimeline(round).holes) {
    const frames = E.buildRoundReplayTimeline(round).frames.filter((f) => f.holeNumber === hole.holeNumber);
    const aim = frames.at(-1).position;
    for (const n of new Set(frames.filter((f) => f.pathKind === 'swing').map((f) => f.strokeNumber))) {
      const swing = frames.filter((f) => f.strokeNumber === n && f.pathKind === 'swing');
      const shot = { from: swing[0].position, to: swing.at(-1).position };
      const length = C.distance(shot.from, shot.to);
      shot.peak = C.peakMetres(length, swing[0].club);
      for (const size of sizes) {
        const view = C.viewFor(shot, aim, size, size.top);
        if (!view) continue;
        shots += 1;
        for (const t of [0, 0.3, 0.6, 1]) {
          const ball = C.ballAt(shot, t);
          const at = C.project(view, size, ball.position, ball.height);
          const where = `${file} hole ${hole.holeNumber} shot ${n} (${Math.round(length)} m) at ${size.width}x${size.height}, t ${t}: ${JSON.stringify(at)}`;
          assert(at && at.x > 0 && at.x < size.width, where);
          assert(at.y >= size.top - 1 && at.y < size.height * 0.9, where);
        }
      }
    }
  }
}

const flat = { from: { latitude: 43.59, longitude: -116.16 }, to: { latitude: 43.592, longitude: -116.16 }, peak: 20 };
assert.equal(C.viewFor({ ...flat, to: flat.from }, flat.from, sizes[0], 90), null);
assert.equal(C.ballAt(flat, 0).height, 0);
assert(Math.abs(C.ballAt(flat, 1).height) < 0.001);
assert.equal(C.peakMetres(8, 'PU'), 0);
console.log(`ok: ${shots} views`);
