'use strict';

const http = require('http');
const https = require('https');

function createJpegFrameParser(onFrame, maxBufferBytes = 5 * 1024 * 1024) {
  let buffer = Buffer.alloc(0);
  return (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    if (buffer.length > maxBufferBytes && buffer.indexOf(Buffer.from([0xff, 0xd8])) < 0) {
      buffer = Buffer.alloc(0);
      return;
    }

    while (buffer.length >= 4) {
      const start = buffer.indexOf(Buffer.from([0xff, 0xd8]));
      if (start < 0) {
        buffer = buffer.subarray(Math.max(0, buffer.length - 1));
        return;
      }
      const end = buffer.indexOf(Buffer.from([0xff, 0xd9]), start + 2);
      if (end < 0) {
        buffer = buffer.subarray(start);
        if (buffer.length > maxBufferBytes) buffer = Buffer.alloc(0);
        return;
      }
      onFrame(Buffer.from(buffer.subarray(start, end + 2)));
      buffer = buffer.subarray(end + 2);
    }
  };
}

class MjpegCamera {
  constructor(url, onFrame, onStatus = () => {}) {
    this.url = url;
    this.onFrame = onFrame;
    this.onStatus = onStatus;
    this.request = null;
    this.lastFrameAt = 0;
  }

  start() {
    const cameraUrl = new URL(this.url);
    if (!['http:', 'https:'].includes(cameraUrl.protocol)) {
      return Promise.reject(new Error('Use an HTTP or HTTPS MJPEG URL'));
    }

    const headers = {};
    if (cameraUrl.username || cameraUrl.password) {
      const username = decodeURIComponent(cameraUrl.username);
      const password = decodeURIComponent(cameraUrl.password);
      headers.Authorization = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
      cameraUrl.username = '';
      cameraUrl.password = '';
    }

    const transport = cameraUrl.protocol === 'https:' ? https : http;
    return new Promise((resolve, reject) => {
      this.request = transport.get(cameraUrl, { headers, timeout: 10000 }, (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          reject(new Error(`Camera returned HTTP ${response.statusCode}`));
          return;
        }
        const parseChunk = createJpegFrameParser((frame) => {
          const now = Date.now();
          if (now - this.lastFrameAt < 100) return;
          this.lastFrameAt = now;
          this.onFrame(frame);
        });
        response.on('data', parseChunk);
        response.on('end', () => this.onStatus({ connected: false, error: 'Camera stream ended' }));
        resolve({ connected: true });
      });
      this.request.on('timeout', () => this.request.destroy(new Error('Camera connection timed out')));
      this.request.on('error', (error) => {
        this.onStatus({ connected: false, error: error.message });
        reject(error);
      });
    });
  }

  stop() {
    if (this.request) this.request.destroy();
    this.request = null;
    this.onStatus({ connected: false });
  }
}

module.exports = { createJpegFrameParser, MjpegCamera };
