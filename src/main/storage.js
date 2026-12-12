'use strict';

const fs = require('fs');
const path = require('path');

class SentryStorage {
  constructor(baseDir) {
    this.baseDir = baseDir;
    this.configPath = path.join(baseDir, 'camsentry-config.json');
    this.eventsPath = path.join(baseDir, 'camsentry-events.json');
    this.recordingsDir = path.join(baseDir, 'recordings');
    this.config = {
      lang: 'es',
      armed: false,
      pixelThreshold: 24,
      minAreaPct: 1.8,
      minMotionMs: 800,
      cooldownSec: 12,
      zones: [],
      telegramToken: '',
      telegramChatId: '',
      discordWebhook: '',
      pinCiphertext: '',
      maxEvents: 150
    };
    this.events = [];
    this._ensureDirs();
    this._load();
  }

  _ensureDirs() {
    fs.mkdirSync(this.baseDir, { recursive: true });
    fs.mkdirSync(this.recordingsDir, { recursive: true });
  }

  _load() {
    try {
      if (fs.existsSync(this.configPath)) {
        const raw = JSON.parse(fs.readFileSync(this.configPath, 'utf8'));
        this.config = { ...this.config, ...raw };
      }
    } catch {}
    try {
      if (fs.existsSync(this.eventsPath)) {
        const rawEvents = JSON.parse(fs.readFileSync(this.eventsPath, 'utf8'));
        if (Array.isArray(rawEvents)) {
          this.events = rawEvents.slice(0, this.config.maxEvents);
        }
      }
    } catch {}
  }

  saveConfig(partial) {
    if (partial && typeof partial === 'object') {
      this.config = { ...this.config, ...partial };
    }
    fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2), 'utf8');
    return this.config;
  }

  _saveEvents() {
    fs.writeFileSync(this.eventsPath, JSON.stringify(this.events, null, 2), 'utf8');
  }

  saveSnapshotPng(id, dataUrlOrBuffer) {
    const buf = Buffer.isBuffer(dataUrlOrBuffer)
      ? dataUrlOrBuffer
      : Buffer.from(String(dataUrlOrBuffer || '').replace(/^data:image\/\w+;base64,/, ''), 'base64');
    const filePath = path.join(this.recordingsDir, `${id}.png`);
    fs.writeFileSync(filePath, buf);
    return { filePath, buf };
  }

  saveClipWebm(id, buffer) {
    const filePath = path.join(this.recordingsDir, `${id}.webm`);
    fs.writeFileSync(filePath, Buffer.from(buffer));
    const ev = this.events.find(e => e.id === id);
    if (ev) {
      ev.clipPath = filePath;
      this._saveEvents();
    }
    return filePath;
  }

  addEvent(eventObj) {
    this.events.unshift(eventObj);
    while (this.events.length > this.config.maxEvents) {
      const removed = this.events.pop();
      this._deleteEventFiles(removed);
    }
    this._saveEvents();
    return eventObj;
  }

  deleteEvent(id) {
    const target = this.events.find(e => e.id === id);
    if (target) this._deleteEventFiles(target);
    this.events = this.events.filter(e => e.id !== id);
    this._saveEvents();
    return this.events;
  }

  clearEvents() {
    for (const ev of this.events) {
      this._deleteEventFiles(ev);
    }
    this.events = [];
    this._saveEvents();
    return [];
  }

  _deleteEventFiles(ev) {
    if (!ev) return;
    for (const p of [ev.snapshotPath, ev.clipPath]) {
      if (p && fs.existsSync(p)) {
        try { fs.unlinkSync(p); } catch {}
      }
    }
  }
}

module.exports = { SentryStorage };
