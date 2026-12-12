'use strict';

const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { SentryStorage } = require('./storage');
const { sendTelegramAlert, sendDiscordAlert } = require('./alerts');

let mainWindow = null;
let tray = null;
let storage = null;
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
  ipcMain.handle('sentry:saveConfig', (_e, partial) => {
    const cfg = storage.saveConfig(partial);
    rebuildTrayMenu();
    return cfg;
  });
  ipcMain.handle('sentry:getEvents', () => storage.events);
  ipcMain.handle('sentry:recordMotionEvent', async (_e, { id, ts, sourceName, changedPct, snapshotDataUrl }) => {
    const { filePath, buf } = storage.saveSnapshotPng(id, snapshotDataUrl);
    const ev = storage.addEvent({
      id,
      ts: ts || Date.now(),
      sourceName: sourceName || 'Camera',
      changedPct: Number(changedPct) || 0,
      snapshotPath: filePath,
      clipPath: ''
    });

    const cfg = storage.config;
    const caption = `CamSentry · ${ev.sourceName} · ${ev.changedPct}% motion · ${new Date(ev.ts).toLocaleString()}`;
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
    setupIpc();
    createWindow();
    setupTray();
  });
}

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin' && isQuitting) {
    app.quit();
  }
});
