'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { MobileViewer } = require('../src/main/mobileServer');

function request(url, { method = 'GET', body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const requestUrl = new URL(url);
    const req = https.request({
      hostname: requestUrl.hostname,
      port: requestUrl.port,
      path: requestUrl.pathname,
      method,
      headers,
      rejectUnauthorized: false,
      agent: false
    }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({
        status: response.statusCode,
        headers: response.headers,
        body: Buffer.concat(chunks)
      }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

test('MobileViewer serves frames only after HTTPS PIN pairing', async (context) => {
  const pinSecurity = {
    isEnabled: () => true,
    verifyPin: pin => ({ ok: pin === '2468', lockedUntil: 0 })
  };
  const viewer = new MobileViewer({
    pinSecurity,
    getEvents: () => [{ id: 'event-1', ts: 1200, sourceName: 'Camera', eventType: 'person', changedPct: 3.2, snapshotPath: 'private-path' }]
  });
  context.after(() => viewer.stop());

  const info = await viewer.start();
  viewer.setFrame(`data:image/jpeg;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64')}`);
  const origin = new URL(info.url).origin;

  const denied = await request(new URL('/api/login', info.url), {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: '0000' })
  });
  assert.equal(denied.status, 401);

  const allowed = await request(new URL('/api/login', info.url), {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin: '2468' })
  });
  assert.equal(allowed.status, 200);
  const cookie = allowed.headers['set-cookie'][0].split(';')[0];

  const frame = await request(new URL('/api/frame.jpg', info.url), { headers: { Cookie: cookie } });
  assert.equal(frame.status, 200);
  assert.equal(frame.headers['content-type'], 'image/jpeg');
  assert.deepEqual(frame.body, Buffer.from([0xff, 0xd8, 0xff, 0xd9]));

  const events = await request(new URL('/api/events?after=1000', info.url), { headers: { Cookie: cookie } });
  assert.equal(events.status, 200);
  assert.deepEqual(JSON.parse(events.body.toString()), {
    events: [{ id: 'event-1', ts: 1200, sourceName: 'Camera', eventType: 'person', changedPct: 3.2 }]
  });

  const unauthenticated = await request(new URL('/api/frame.jpg', info.url));
  assert.equal(unauthenticated.status, 401);
});

test('MobileViewer reuses its encrypted certificate across restarts', async (context) => {
  const baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'camsentry-mobile-cert-'));
  const safeStorage = {
    isEncryptionAvailable: () => true,
    encryptString: value => Buffer.from(value).reverse(),
    decryptString: value => Buffer.from(value).reverse().toString()
  };
  const pinSecurity = { isEnabled: () => true, verifyPin: () => ({ ok: true, lockedUntil: 0 }) };
  const first = new MobileViewer({ pinSecurity, safeStorage, baseDir });
  context.after(async () => {
    await first.stop();
    fs.rmSync(baseDir, { recursive: true, force: true });
  });
  await first.start();
  const firstCertificate = await first._getCertificate();
  const fingerprint = new crypto.X509Certificate(firstCertificate.cert).fingerprint256;
  await first.stop();

  const second = new MobileViewer({ pinSecurity, safeStorage, baseDir });
  context.after(() => second.stop());
  await second.start();
  const secondCertificate = await second._getCertificate();
  assert.equal(new crypto.X509Certificate(secondCertificate.cert).fingerprint256, fingerprint);
});
