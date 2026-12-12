'use strict';

const https = require('https');

function buildMultipart(fields, fileField) {
  const boundary = `----CamSentryBoundary${Date.now().toString(16)}`;
  const chunks = [];

  for (const [key, val] of Object.entries(fields || {})) {
    chunks.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${key}"\r\n\r\n${val}\r\n`,
      'utf8'
    ));
  }

  if (fileField && fileField.buffer) {
    chunks.push(Buffer.from(
      `--${boundary}\r\nContent-Disposition: form-data; name="${fileField.name}"; filename="${fileField.filename}"\r\nContent-Type: ${fileField.contentType || 'image/png'}\r\n\r\n`,
      'utf8'
    ));
    chunks.push(fileField.buffer);
    chunks.push(Buffer.from('\r\n', 'utf8'));
  }

  chunks.push(Buffer.from(`--${boundary}--\r\n`, 'utf8'));
  return {
    boundary,
    body: Buffer.concat(chunks)
  };
}

function postMultipart(urlString, fields, fileField, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(urlString);
    const { boundary, body } = buildMultipart(fields, fileField);

    const req = https.request({
      hostname: parsed.hostname,
      port: parsed.port || 443,
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`,
        'Content-Length': body.length
      },
      timeout: timeoutMs
    }, (res) => {
      let data = '';
      res.on('data', d => { data += d; });
      res.on('end', () => {
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${data.slice(0, 180)}`));
        } else {
          resolve({ ok: true, status: res.statusCode, body: data });
        }
      });
    });

    req.on('timeout', () => req.destroy(new Error('Alert request timed out')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function sendTelegramAlert({ botToken, chatId, caption, imageBuffer }) {
  const token = String(botToken || '').trim();
  const chat = String(chatId || '').trim();
  if (!token || !chat) {
    return { ok: false, error: 'Missing Telegram bot token or chat ID' };
  }

  try {
    if (imageBuffer && imageBuffer.length) {
      await postMultipart(
        `https://api.telegram.org/bot${encodeURIComponent(token)}/sendPhoto`,
        { chat_id: chat, caption: String(caption || 'CamSentry Motion Detected') },
        { name: 'photo', filename: 'camsentry_alert.png', contentType: 'image/png', buffer: imageBuffer }
      );
    } else {
      await postMultipart(
        `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
        { chat_id: chat, text: String(caption || 'CamSentry Motion Detected') }
      );
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function sendDiscordAlert({ webhookUrl, message, imageBuffer }) {
  const url = String(webhookUrl || '').trim();
  if (!url || !url.startsWith('https://')) {
    return { ok: false, error: 'Invalid Discord webhook URL' };
  }

  try {
    await postMultipart(
      url,
      { payload_json: JSON.stringify({ content: String(message || 'CamSentry Motion Detected') }) },
      imageBuffer && imageBuffer.length
        ? { name: 'files[0]', filename: 'camsentry_alert.png', contentType: 'image/png', buffer: imageBuffer }
        : null
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

module.exports = {
  buildMultipart,
  sendTelegramAlert,
  sendDiscordAlert
};
