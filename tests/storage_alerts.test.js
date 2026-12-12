'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { SentryStorage } = require('../src/main/storage');
const { buildMultipart } = require('../src/main/alerts');

test('SentryStorage persists config, snapshots, clips, and prunes maxEvents', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'camsentry-test-'));
  const st = new SentryStorage(tmpDir);
  st.saveConfig({ armed: true, maxEvents: 2 });

  const { filePath } = st.saveSnapshotPng('ev1', Buffer.from([137, 80, 78, 71]));
  st.addEvent({ id: 'ev1', ts: 1000, sourceName: 'Sim', changedPct: 4.5, snapshotPath: filePath, clipPath: '' });
  st.saveClipWebm('ev1', Buffer.from([1, 2, 3]));
  assert.ok(fs.existsSync(path.join(tmpDir, 'recordings', 'ev1.webm')));

  const s2 = st.saveSnapshotPng('ev2', Buffer.from([137, 80, 78, 71]));
  st.addEvent({ id: 'ev2', ts: 2000, sourceName: 'Sim', changedPct: 5.0, snapshotPath: s2.filePath, clipPath: '' });

  const s3 = st.saveSnapshotPng('ev3', Buffer.from([137, 80, 78, 71]));
  st.addEvent({ id: 'ev3', ts: 3000, sourceName: 'Sim', changedPct: 6.0, snapshotPath: s3.filePath, clipPath: '' });

  const reloaded = new SentryStorage(tmpDir);
  assert.equal(reloaded.config.armed, true);
  assert.equal(reloaded.events.length, 2);
  assert.equal(fs.existsSync(filePath), false);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('buildMultipart constructs valid form-data with image buffer', () => {
  const { boundary, body } = buildMultipart(
    { chat_id: '12345', caption: 'Motion' },
    { name: 'photo', filename: 'alert.png', contentType: 'image/png', buffer: Buffer.from('PNGDATA') }
  );
  const str = body.toString('utf8');
  assert.ok(str.includes(boundary));
  assert.ok(str.includes('name="chat_id"'));
  assert.ok(str.includes('filename="alert.png"'));
  assert.ok(str.includes('PNGDATA'));
});
