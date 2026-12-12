'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { MotionDetector } = require('../src/main/motionEngine');
const { MotionGate } = require('../src/renderer/motionGate');
const { categoryForLabel } = require('../src/main/objectDetector');

function makeFrame(w, h, bgVal = 30, rect = null, rectVal = 200) {
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const inRect = rect && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
      const v = inRect ? rectVal : bgVal;
      buf[idx] = v;
      buf[idx + 1] = v;
      buf[idx + 2] = v;
      buf[idx + 3] = 255;
    }
  }
  return buf;
}

test('MotionDetector detects moving object and returns bounding box', () => {
  const det = new MotionDetector({ width: 64, height: 48, pixelThreshold: 25, minAreaPct: 2.0 });
  const bg = makeFrame(64, 48, 25);
  const init = det.processRgba(bg);
  assert.equal(init.triggered, false);

  const moving = makeFrame(64, 48, 25, { x: 20, y: 12, w: 10, h: 12 }, 210);
  const res = det.processRgba(moving);
  assert.equal(res.triggered, true);
  assert.ok(res.changedPct >= 3.5);
  assert.ok(res.bbox.x >= 0.3 && res.bbox.x <= 0.35);
});

test('MotionDetector respects watch and ignore zones', () => {
  const det = new MotionDetector({
    width: 64,
    height: 48,
    pixelThreshold: 25,
    minAreaPct: 2.0,
    zones: [
      { type: 'watch', x: 0.5, y: 0, w: 0.5, h: 1 },
      { type: 'ignore', x: 0.6, y: 0.2, w: 0.2, h: 0.4 }
    ]
  });

  det.processRgba(makeFrame(64, 48, 20));

  // Motion strictly outside watch zone (left side) -> ignored
  const leftMove = det.processRgba(makeFrame(64, 48, 20, { x: 4, y: 10, w: 12, h: 14 }, 220));
  assert.equal(leftMove.triggered, false);

  // Motion strictly inside ignore zone -> ignored
  const ignoredMove = det.processRgba(makeFrame(64, 48, 20, { x: 40, y: 12, w: 8, h: 12 }, 220));
  assert.equal(ignoredMove.triggered, false);

  // Motion inside watch zone and outside ignore zone -> triggers!
  const rightMove = det.processRgba(makeFrame(64, 48, 20, { x: 52, y: 30, w: 10, h: 12 }, 220));
  assert.equal(rightMove.triggered, true);
});

test('MotionGate waits for continuous motion before emitting', () => {
  const gate = new MotionGate(800);
  assert.equal(gate.update(true, 1000), false);
  assert.equal(gate.update(true, 1799), false);
  assert.equal(gate.update(true, 1800), true);
  assert.equal(gate.update(true, 2400), false);
});

test('MotionGate resets after motion stops and respects cooldown eligibility', () => {
  const gate = new MotionGate(500);
  assert.equal(gate.update(true, 1000), false);
  assert.equal(gate.update(true, 1500, false), false);
  assert.equal(gate.update(true, 1600, true), true);
  assert.equal(gate.update(false, 1700), false);
  assert.equal(gate.update(true, 1800), false);
  assert.equal(gate.update(true, 2300), true);
});

test('Object labels map to person, vehicle, pet, and unknown categories', () => {
  assert.equal(categoryForLabel('person'), 'person');
  assert.equal(categoryForLabel('car'), 'vehicle');
  assert.equal(categoryForLabel('dog'), 'pet');
  assert.equal(categoryForLabel('sports ball'), 'unknown');
});
