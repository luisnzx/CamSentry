'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const { SentryStorage } = require('./storage');
const { PinSecurity } = require('./pinSecurity');
const { sendTelegramAlert, sendDiscordAlert } = require('./alerts');
const { classifySnapshot, warmupModel } = require('./objectDetector');
const { MjpegCamera } = require('./mjpegCamera');
const { MobileViewer } = require('./mobileServer');
const QRCode = require('qrcode');

let mainWindow = null;
let tray = null;
let storage = null;
let pinSecurity = null;
let ipCameraStream = null;
let mobileViewer = null;
let isQuitting = false;

function resolveAssetPath(filename) {
  const devPath = path.join(__dirname, '..', '..', 'assets', filename);
  if (fs.existsSync(devPath)) return devPath;
  if (process.resourcesPath) {
    const resPath = path.join(process.resourcesPath, 'assets', filename);
    if (fs.existsSync(resPath)) return resPath;
  }
  return undefined;
}

function createTrayIcon() {
  const icoPath = resolveAssetPath('icon.ico');
  if (icoPath) {
    const img = nativeImage.createFromPath(icoPath);
    if (!img.isEmpty()) return img.resize({ width: 16, height: 16 });
  }
  const size = 16;
  const buf = Buffer.alloc(size * size * 4);
  return nativeImage.createFromBuffer(buf, { width: size, height: size });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1220,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0d0d0c',
    title: 'CamSentry',
    icon: resolveAssetPath('icon.ico'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0d0d0c', symbolColor: '#e5dec9', height: 34 },
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

  mainWindow.on('close', (e) => {
    if (!isQuitting && tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
  mainWindow.on('hide', () => {
    if (pinSecurity && pinSecurity.isEnabled()) {
      mainWindow.webContents.send('security:lock');
    }
  });
}

function rebuildTrayMenu() {
  if (!tray || !storage) return;
  const armed = Boolean(storage.config.armed);
  const isEs = storage.config.lang !== 'en';
  const menu = Menu.buildFromTemplate([
    {
      label: isEs ? 'Abrir CamSentry' : 'Open CamSentry',
      click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } }
    },
    {
      label: armed
        ? (isEs ? 'Desarmar vigilancia' : 'Disarm sentry')
        : (isEs ? 'Armar vigilancia' : 'Arm sentry'),
      click: () => {
        storage.saveConfig({ armed: !armed });
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('sentry:armed', !armed);
        }
        rebuildTrayMenu();
      }
    },
    { type: 'separator' },
    {
      label: isEs ? 'Salir' : 'Quit',
      click: () => { isQuitting = true; app.quit(); }
    }
  ]);
  tray.setContextMenu(menu);
}

function setupTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('CamSentry — Local Motion Sentry');
  rebuildTrayMenu();
  tray.on('double-click', () => {
    if (mainWindow) { mainWindow.show(); mainWindow.focus(); }
  });
}

function setupIpc() {
  ipcMain.handle('sentry:getConfig', () => storage.config);
  ipcMain.handle('mobile:start', async () => {
    const info = await mobileViewer.start();
    return { ...info, qrDataUrl: await QRCode.toDataURL(info.url, { width: 220, margin: 1 }) };
  });
  ipcMain.handle('mobile:stop', async () => {
    await mobileViewer.stop();
    return true;
  });
  ipcMain.handle('mobile:setFrame', (_e, dataUrl) => mobileViewer.setFrame(dataUrl));
  ipcMain.handle('sentry:startIpCamera', async (_e, url) => {
    if (ipCameraStream) ipCameraStream.stop();
    ipCameraStream = new MjpegCamera(url, (frame) => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('camera:ipFrame', frame);
    }, (status) => {
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('camera:ipStatus', status);
    });
    return ipCameraStream.start();
  });
  ipcMain.handle('sentry:stopIpCamera', () => {
    if (ipCameraStream) ipCameraStream.stop();
    ipCameraStream = null;
    return true;
  });
  ipcMain.handle('security:getState', () => ({ enabled: pinSecurity.isEnabled() }));
  ipcMain.handle('security:setPin', (_e, { pin, confirmation }) => pinSecurity.setPin(pin, confirmation));
  ipcMain.handle('security:verifyPin', (_e, pin) => pinSecurity.verifyPin(pin));
  ipcMain.handle('security:disablePin', (_e, pin) => pinSecurity.disablePin(pin));
  ipcMain.handle('sentry:getModelStatus', () => warmupModel());
  ipcMain.handle('sentry:classifySnapshot', (_e, { snapshotDataUrl, minimumScore }) => classifySnapshot(snapshotDataUrl, minimumScore));
  ipcMain.handle('sentry:saveConfig', (_e, partial) => {
    const cfg = storage.saveConfig(partial);
    rebuildTrayMenu();
    return cfg;
  });
  ipcMain.handle('sentry:getEvents', () => storage.events);
  ipcMain.handle('sentry:recordMotionEvent', async (_e, { id, ts, sourceName, changedPct, eventType, snapshotDataUrl }) => {
    const { filePath, buf } = storage.saveSnapshotPng(id, snapshotDataUrl);
    const ev = storage.addEvent({
      id,
      ts: ts || Date.now(),
      sourceName: sourceName || 'Camera',
      changedPct: Number(changedPct) || 0,
      eventType: eventType || 'unknown',
      snapshotPath: filePath,
      clipPath: ''
    });

    const cfg = storage.config;
    const caption = `CamSentry · ${ev.eventType} · ${ev.sourceName} · ${ev.changedPct}% motion · ${new Date(ev.ts).toLocaleString()}`;
    const alertResults = {};

    if (cfg.telegramToken && cfg.telegramChatId) {
      alertResults.telegram = await sendTelegramAlert({
        botToken: cfg.telegramToken,
        chatId: cfg.telegramChatId,
        caption,
        imageBuffer: buf
      });
    }
    if (cfg.discordWebhook) {
      alertResults.discord = await sendDiscordAlert({
        webhookUrl: cfg.discordWebhook,
        message: caption,
        imageBuffer: buf
      });
    }

    return { event: ev, alerts: alertResults };
  });

  ipcMain.handle('sentry:saveClip', (_e, { id, buffer }) => {
    const clipPath = storage.saveClipWebm(id, buffer);
    return { ok: true, clipPath };
  });
  ipcMain.handle('sentry:deleteEvent', (_e, id) => storage.deleteEvent(id));
  ipcMain.handle('sentry:clearEvents', () => storage.clearEvents());
  ipcMain.handle('sentry:openRecordingsDir', () => {
    shell.openPath(storage.recordingsDir);
    return true;
  });
  ipcMain.handle('sentry:showFileInFolder', (_e, filePath) => {
    if (filePath && fs.existsSync(filePath)) {
      shell.showItemInFolder(filePath);
      return true;
    }
    return false;
  });
  ipcMain.handle('sentry:testAlerts', async (_e, snapshotDataUrl) => {
    const cfg = storage.config;
    const buf = snapshotDataUrl
      ? Buffer.from(String(snapshotDataUrl).replace(/^data:image\/\w+;base64,/, ''), 'base64')
      : null;
    const msg = `CamSentry Test Alert · ${new Date().toLocaleString()}`;
    const out = {};
    if (cfg.telegramToken && cfg.telegramChatId) {
      out.telegram = await sendTelegramAlert({
        botToken: cfg.telegramToken,
        chatId: cfg.telegramChatId,
        caption: msg,
        imageBuffer: buf
      });
    }
    if (cfg.discordWebhook) {
      out.discord = await sendDiscordAlert({
        webhookUrl: cfg.discordWebhook,
        message: msg,
        imageBuffer: buf
      });
    }
    return out;
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    storage = new SentryStorage(app.getPath('userData'));
    pinSecurity = new PinSecurity({ safeStorage, storage });
    mobileViewer = new MobileViewer({ pinSecurity, safeStorage, baseDir: storage.baseDir, logoPath: resolveAssetPath('logo.png'), getEvents: () => storage.events });
    setupIpc();
    createWindow();
    setupTray();
  });
}

app.on('before-quit', () => {
  isQuitting = true;
  if (ipCameraStream) ipCameraStream.stop();
  if (mobileViewer) mobileViewer.stop();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
