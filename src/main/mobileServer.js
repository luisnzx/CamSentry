'use strict';

const crypto = require('crypto');
const fs = require('fs');
const https = require('https');
const os = require('os');
const path = require('path');
const selfsigned = require('selfsigned');

function isPrivateIPv4(address) {
  const parts = address.split('.').map(Number);
  return parts.length === 4 && (
    parts[0] === 10 ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168)
  );
}

function findPrivateAddress() {
  for (const addresses of Object.values(os.networkInterfaces())) {
    for (const address of addresses || []) {
      if ((address.family === 'IPv4' || address.family === 4) && !address.internal && isPrivateIPv4(address.address)) {
        return address.address;
      }
    }
  }
  throw new Error('No private IPv4 network is available');
}

function sendJson(response, status, value, headers = {}) {
  const body = Buffer.from(JSON.stringify(value));
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-store', ...headers });
  response.end(body);
}

function readJson(request, maxBytes = 2048) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request is too large'));
        request.destroy();
      } else {
        chunks.push(chunk);
      }
    });
    request.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('Invalid request body')); }
    });
    request.on('error', reject);
  });
}

class MobileViewer {
  constructor({ pinSecurity, safeStorage, baseDir, logoPath, getEvents = () => [] }) {
    this.pinSecurity = pinSecurity;
    this.safeStorage = safeStorage;
    this.baseDir = baseDir;
    this.logoPath = logoPath;
    this.getEvents = getEvents;
    this.server = null;
    this.host = null;
    this.port = null;
    this.frame = null;
    this.sessions = new Map();
  }

  async _getCertificate() {
    const certificatePath = this.baseDir && path.join(this.baseDir, 'mobile-certificate.json');
    if (certificatePath && fs.existsSync(certificatePath) && this.safeStorage?.isEncryptionAvailable()) {
      try {
        const saved = JSON.parse(fs.readFileSync(certificatePath, 'utf8'));
        const privateKey = this.safeStorage.decryptString(Buffer.from(saved.privateKey, 'base64'));
        const certificate = new crypto.X509Certificate(saved.cert);
        const sanMatches = String(certificate.subjectAltName || '')
          .split(',')
          .some(value => value.replace(/\s+/g, '') === `IPAddress:${this.host}`);
        if (sanMatches && Date.parse(certificate.validTo) > Date.now()) return { key: privateKey, cert: saved.cert };
      } catch {}
    }

    const generated = await selfsigned.generate(
      [{ name: 'commonName', value: this.host }],
      {
        keyType: 'ec',
        curve: 'P-256',
        algorithm: 'sha256',
        notAfterDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        extensions: [{ name: 'subjectAltName', altNames: [{ type: 7, ip: this.host }] }]
      }
    );

    if (certificatePath && this.safeStorage?.isEncryptionAvailable()) {
      const saved = {
        privateKey: this.safeStorage.encryptString(generated.private).toString('base64'),
        cert: generated.cert
      };
      fs.writeFileSync(certificatePath, JSON.stringify(saved), { mode: 0o600 });
    }
    return { key: generated.private, cert: generated.cert };
  }

  async start() {
    if (!this.pinSecurity.isEnabled()) throw new Error('Set a PIN before enabling mobile access');
    if (this.server) return this.getInfo();

    this.host = findPrivateAddress();
    const certificate = await this._getCertificate();
    this.server = https.createServer(certificate, (request, response) => {
      this.handleRequest(request, response).catch(() => {
        if (!response.headersSent) sendJson(response, 500, { error: 'Request failed' });
        else response.destroy();
      });
    });

    await new Promise((resolve, reject) => {
      this.server.once('error', reject);
      this.server.listen(0, this.host, () => {
        this.server.removeListener('error', reject);
        this.port = this.server.address().port;
        resolve();
      });
    });
    return this.getInfo();
  }

  getInfo() {
    return this.server ? { url: `https://${this.host}:${this.port}/`, host: this.host, port: this.port } : { url: '', host: '', port: 0 };
  }

  setFrame(dataUrl) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/jpeg;base64,')) return false;
    const frame = Buffer.from(dataUrl.slice('data:image/jpeg;base64,'.length), 'base64');
    if (!frame.length || frame.length > 3 * 1024 * 1024) return false;
    this.frame = frame;
    return true;
  }

  _getSession(request) {
    const cookieHeader = request.headers.cookie || '';
    const match = cookieHeader.match(/(?:^|;\s*)camsentry_session=([A-Za-z0-9_-]+)/);
    if (!match) return false;
    const session = this.sessions.get(match[1]);
    if (!session || session.expiresAt < Date.now()) {
      this.sessions.delete(match[1]);
      return false;
    }
    return true;
  }

  async handleRequest(request, response) {
    const requestUrl = new URL(request.url, `https://${this.host}:${this.port}`);
    if (request.method === 'GET' && requestUrl.pathname === '/') {
      const page = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'mobile.html'));
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': page.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'self'; img-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'"
      });
      response.end(page);
      return;
    }

    if (request.method === 'GET' && requestUrl.pathname === '/assets/logo.png' && this.logoPath) {
      const logo = fs.readFileSync(this.logoPath);
      response.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': logo.length, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      response.end(logo);
      return;
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/login') {
      if (request.headers.origin !== `https://${this.host}:${this.port}`) {
        sendJson(response, 403, { error: 'Invalid origin' });
        return;
      }
      const body = await readJson(request);
      const result = this.pinSecurity.verifyPin(body.pin);
      if (!result.ok) {
        sendJson(response, 401, { error: 'Incorrect PIN', lockedUntil: result.lockedUntil });
        return;
      }
      const token = crypto.randomBytes(32).toString('base64url');
      this.sessions.set(token, { expiresAt: Date.now() + 60 * 60 * 1000 });
      sendJson(response, 200, { ok: true }, { 'Set-Cookie': `camsentry_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=3600` });
      return;
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/logout') {
      const token = this._getSessionToken(request);
      if (token) this.sessions.delete(token);
      sendJson(response, 200, { ok: true }, { 'Set-Cookie': 'camsentry_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0' });
      return;
    }

    if (request.method === 'GET' && requestUrl.pathname === '/api/frame.jpg') {
      if (!this._getSession(request)) {
        sendJson(response, 401, { error: 'Unlock required' });
        return;
      }
      if (!this.frame) {
        response.writeHead(503, { 'Retry-After': '1', 'Cache-Control': 'no-store' });
        response.end();
        return;
      }
      response.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': this.frame.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      response.end(this.frame);
      return;
    }

    if (request.method === 'GET' && requestUrl.pathname === '/api/events') {
      if (!this._getSession(request)) {
        sendJson(response, 401, { error: 'Unlock required' });
        return;
      }
      const after = Number(requestUrl.searchParams.get('after')) || 0;
      const events = this.getEvents()
        .filter(event => Number(event.ts) > after)
        .sort((left, right) => left.ts - right.ts)
        .slice(-20)
        .map(event => ({ id: event.id, ts: event.ts, sourceName: event.sourceName, eventType: event.eventType, changedPct: event.changedPct }));
      sendJson(response, 200, { events });
      return;
    }

    sendJson(response, 404, { error: 'Not found' });
  }

  _getSessionToken(request) {
    const match = String(request.headers.cookie || '').match(/(?:^|;\s*)camsentry_session=([A-Za-z0-9_-]+)/);
    return match && this.sessions.has(match[1]) ? match[1] : null;
  }

  stop() {
    this.sessions.clear();
    this.frame = null;
    if (!this.server) return Promise.resolve();
    const server = this.server;
    this.server = null;
    this.port = null;
    return new Promise(resolve => server.close(() => resolve()));
  }
}

module.exports = { MobileViewer, findPrivateAddress, isPrivateIPv4 };
