'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { createJpegFrameParser, MjpegCamera } = require('../src/main/mjpegCamera');

test('MJPEG parser extracts complete frames across arbitrary chunks', () => {
  const frames = [];
  const parse = createJpegFrameParser(frame => frames.push(frame));
  parse(Buffer.from([0x00, 0xff]));
  parse(Buffer.from([0xd8, 0x11, 0x22, 0xff]));
  parse(Buffer.from([0xd9, 0xff, 0xd8, 0x33, 0x44, 0xff, 0xd9]));
  assert.deepEqual(frames, [
    Buffer.from([0xff, 0xd8, 0x11, 0x22, 0xff, 0xd9]),
    Buffer.from([0xff, 0xd8, 0x33, 0x44, 0xff, 0xd9])
  ]);
});

test('MJPEG camera rejects RTSP URLs instead of silently attempting a network request', async () => {
  const camera = new MjpegCamera('rtsp://192.168.1.20/stream', () => {});
  await assert.rejects(camera.start(), /HTTP or HTTPS MJPEG URL/);
});

test('MJPEG camera authenticates and forwards JPEG frames', async (context) => {
  const expectedAuth = `Basic ${Buffer.from('camera:secret').toString('base64')}`;
  const frame = Buffer.from([0xff, 0xd8, 0x11, 0x22, 0xff, 0xd9]);
  const server = http.createServer((request, response) => {
    if (request.headers.authorization !== expectedAuth) {
      response.writeHead(401);
      response.end();
      return;
    }
    response.writeHead(200, { 'Content-Type': 'multipart/x-mixed-replace; boundary=frame' });
    response.write(Buffer.concat([Buffer.from('--frame\r\nContent-Type: image/jpeg\r\n\r\n'), frame]));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));

  let resolveFrame;
  const frameReceived = new Promise(resolve => { resolveFrame = resolve; });
  const camera = new MjpegCamera(`http://camera:secret@127.0.0.1:${server.address().port}/stream`, resolveFrame);
  context.after(async () => {
    camera.stop();
    await new Promise(resolve => server.close(resolve));
  });

  await camera.start();
  assert.deepEqual(await frameReceived, frame);
});
