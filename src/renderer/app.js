'use strict';

const I18N = {
  es: {
    tabLive: 'En vivo',
    tabEvents: 'Eventos',
    tabAlerts: 'Alertas',
    tabSecurity: 'Seguridad',
    securityTitle: 'Bloqueo de CamSentry',
    securityDescription: 'El código se cifra con el almacén seguro de Windows.',
    newPinLabel: 'NUEVO CÓDIGO',
    confirmPinLabel: 'CONFIRMAR CÓDIGO',
    currentPinLabel: 'CÓDIGO ACTUAL PARA QUITARLO',
    savePin: 'Activar código',
    disablePin: 'Quitar código',
    pinEnabled: 'Código activado',
    pinDisabled: 'Código eliminado',
    pinError: 'Código incorrecto o no válido',
    pinGateTitle: 'CamSentry está bloqueado',
    unlockPinLabel: 'CÓDIGO',
    unlockPin: 'Desbloquear',
    pinLocked: 'Demasiados intentos. Espera 30 segundos.',
    mobileTitle: 'Vista móvil',
    mobileDescription: 'Disponible solo en la red local y protegido por el código de CamSentry.',
    startMobile: 'Activar acceso móvil',
    stopMobile: 'Desactivar',
    mobileActive: 'Acceso local activo',
    mobileStopped: 'Acceso móvil desactivado',
    mobileCertNote: 'El navegador del móvil puede mostrar un aviso por el certificado local.',
    openDirBtn: 'Carpeta',
    sourceStatus: '100% local · Sin nube',
    lblSource: 'FUENTE DE VÍDEO',
    arm: 'Armar vigilancia',
    disarm: 'Vigilancia ARMADA',
    lblSens: 'SENSIBILIDAD',
    lblMinArea: 'ÁREA MÍNIMA (%)',
    lblMinDuration: 'DURACIÓN MÍNIMA',
    lblAlertTarget: 'TIPO DE OBJETO',
    lblDetectedObject: 'OBJETO LOCAL',
    modelLoading: 'Cargando modelo local',
    modelReady: 'Modelo local listo',
    modelError: 'Modelo no disponible',
    targetPerson: 'Persona',
    targetVehicle: 'Vehículo',
    targetPet: 'Mascota',
    targetAny: 'Cualquier objeto',
    categoryPerson: 'Persona',
    categoryVehicle: 'Vehículo',
    categoryPet: 'Mascota',
    categoryUnknown: 'Objeto no identificado',
    lblCooldown: 'ESPERA ENTRE ALERTAS',
    lblZones: 'ZONAS EN PANTALLA',
    lblZoneHint: 'Pulsa un modo y arrastra sobre el vídeo para vigilar solo una puerta o ignorar una ventana.',
    addWatch: '+ Vigilar',
    addIgnore: '+ Ignorar',
    clearZones: 'Limpiar',
    lblMotionNow: 'MOVIMIENTO ACTUAL',
    lblLastEvent: 'ÚLTIMO EVENTO',
    lblEventsTitle: 'Historial de movimiento grabado',
    lblEventsSub: 'Capturas PNG y clips WebM guardados 100% en tu equipo',
    clearEvents: 'Limpiar todo',
    lblTgSub: 'Recibe foto instantánea en tu móvil cuando haya movimiento',
    lblDcSub: 'Envía captura y hora exacta a tu canal privado de Discord',
    saveAlerts: 'Guardar',
    testAlerts: 'Enviar alerta de prueba',
    simSource: 'Simulador de cámara (vídeo local)',
    ipSource: 'Cámara IP MJPEG',
    ipConnect: 'Conectar cámara IP',
    ipHint: 'Compatible con cámaras que ofrecen un flujo MJPEG por HTTP o HTTPS.',
    fileSource: 'Archivo de vídeo local...',
    noEvents: 'Sin eventos de movimiento grabados todavía.',
    playClip: 'Ver vídeo',
    openFolder: 'Abrir',
    delBtn: 'Borrar',
    savedToast: 'Configuración guardada',
    alertSentToast: 'Alerta de prueba procesada',
    drawWatchToast: 'Arrastra sobre la imagen para crear zona de vigilancia',
    drawIgnoreToast: 'Arrastra sobre la imagen para crear zona de exclusión'
  },
  en: {
    tabLive: 'Live',
    tabEvents: 'Events',
    tabAlerts: 'Alerts',
    tabSecurity: 'Security',
    securityTitle: 'CamSentry lock',
    securityDescription: 'The code is encrypted with Windows secure storage.',
    newPinLabel: 'NEW CODE',
    confirmPinLabel: 'CONFIRM CODE',
    currentPinLabel: 'CURRENT CODE TO REMOVE IT',
    savePin: 'Enable code',
    disablePin: 'Remove code',
    pinEnabled: 'Code enabled',
    pinDisabled: 'Code removed',
    pinError: 'Incorrect or invalid code',
    pinGateTitle: 'CamSentry is locked',
    unlockPinLabel: 'CODE',
    unlockPin: 'Unlock',
    pinLocked: 'Too many attempts. Wait 30 seconds.',
    mobileTitle: 'Mobile view',
    mobileDescription: 'Available only on the local network and protected by the CamSentry code.',
    startMobile: 'Enable mobile access',
    stopMobile: 'Disable',
    mobileActive: 'Local access is active',
    mobileStopped: 'Mobile access disabled',
    mobileCertNote: 'The phone browser may show a warning for the local certificate.',
    openDirBtn: 'Folder',
    sourceStatus: '100% local · No cloud',
    lblSource: 'VIDEO SOURCE',
    arm: 'Arm Sentry',
    disarm: 'Sentry ARMED',
    lblSens: 'SENSITIVITY',
    lblMinArea: 'MIN AREA (%)',
    lblMinDuration: 'MINIMUM DURATION',
    lblAlertTarget: 'OBJECT TYPE',
    lblDetectedObject: 'LOCAL OBJECT',
    modelLoading: 'Loading local model',
    modelReady: 'Local model ready',
    modelError: 'Model unavailable',
    targetPerson: 'Person',
    targetVehicle: 'Vehicle',
    targetPet: 'Pet',
    targetAny: 'Any object',
    categoryPerson: 'Person',
    categoryVehicle: 'Vehicle',
    categoryPet: 'Pet',
    categoryUnknown: 'Unidentified object',
    lblCooldown: 'ALERT COOLDOWN',
    lblZones: 'ON-SCREEN ZONES',
    lblZoneHint: 'Pick a mode and drag across the feed to watch a doorway or mask a window.',
    addWatch: '+ Watch',
    addIgnore: '+ Ignore',
    clearZones: 'Clear',
    lblMotionNow: 'CURRENT MOTION',
    lblLastEvent: 'LAST EVENT',
    lblEventsTitle: 'Recorded Motion Timeline',
    lblEventsSub: 'PNG snapshots and WebM clips stored 100% locally',
    clearEvents: 'Clear all',
    lblTgSub: 'Receive instant snapshots on mobile when motion triggers',
    lblDcSub: 'Send snapshot and exact timestamp to your Discord channel',
    saveAlerts: 'Save',
    testAlerts: 'Send test alert',
    simSource: 'Camera simulator (local video)',
    ipSource: 'MJPEG IP camera',
    ipConnect: 'Connect IP camera',
    ipHint: 'Works with cameras that provide an MJPEG stream over HTTP or HTTPS.',
    fileSource: 'Local video file...',
    noEvents: 'No motion events recorded yet.',
    playClip: 'Play clip',
    openFolder: 'Open',
    delBtn: 'Delete',
    savedToast: 'Settings saved',
    alertSentToast: 'Test alert processed',
    drawWatchToast: 'Drag on the camera feed to add a watch zone',
    drawIgnoreToast: 'Drag on the camera feed to add an exclusion zone'
  }
};

let lang = 'es';
let securityState = { enabled: false };
let mobileSharing = false;
let lastMobileFrameAt = 0;
let config = {
  lang: 'es',
  armed: false,
  pixelThreshold: 24,
  minAreaPct: 1.8,
  minMotionMs: 800,
  alertTarget: 'person',
  cooldownSec: 12,
  zones: []
};

// Lightweight embedded MotionDetector matching src/main/motionEngine.js
class LiveMotionDetector {
  constructor() {
    this.w = 64;
    this.h = 48;
    this.background = null;
  }
  reset() { this.background = null; }
  processRgba(rgba, zones, pixelThreshold, minAreaPct) {
    const total = this.w * this.h;
    const luma = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      luma[i] = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
    }
    if (!this.background) {
      this.background = luma;
      return { triggered: false, changedPct: 0, bbox: null };
    }

    const watch = zones.filter(z => z.type === 'watch');
    const ignore = zones.filter(z => z.type === 'ignore');

    let active = 0;
    let changed = 0;
    let minX = this.w, minY = this.h, maxX = -1, maxY = -1;

    for (let y = 0; y < this.h; y++) {
      const ny = y / this.h;
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        const nx = x / this.w;
        let use = watch.length === 0;
        if (!use) {
          for (const z of watch) {
            if (nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h) { use = true; break; }
          }
        }
        if (use) {
          for (const z of ignore) {
            if (nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h) { use = false; break; }
          }
        }
        if (use) {
          active++;
          if (Math.abs(luma[i] - this.background[i]) >= pixelThreshold) {
            changed++;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
        this.background[i] = this.background[i] * 0.92 + luma[i] * 0.08;
      }
    }

    const changedPct = Math.round((changed / Math.max(1, active)) * 1000) / 10;
    const triggered = changedPct >= minAreaPct && maxX >= minX;
    return {
      triggered,
      changedPct,
      bbox: triggered ? { x: minX / this.w, y: minY / this.h, w: (maxX - minX + 1) / this.w, h: (maxY - minY + 1) / this.h } : null
    };
  }
}

const el = (id) => document.getElementById(id);
const detector = new LiveMotionDetector();
const motionGate = new window.CamSentryMotionGate();
const objectDetectorPromise = import('./objectDetection.js');
let currentStream = null;
let sourceMode = 'sim';
let ipFrameImage = null;
let ipFrameUrl = null;
let drawMode = null; // 'watch' | 'ignore' | null
let dragStart = null;
let dragCurrent = null;
let lastTriggerAt = 0;
let activeRecorder = null;
let continuousRecorder = null;
let preRollChunks = [];
let simTick = 0;
let classificationPending = false;

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function showToast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.remove('show'), 2300);
}

function showPinGate() {
  if (!securityState.enabled) return;
  el('appShell').classList.add('hidden');
  el('pinGate').classList.remove('hidden');
  el('unlockPinInput').focus();
}

function unlockApp() {
  el('pinGate').classList.add('hidden');
  el('appShell').classList.remove('hidden');
  document.body.classList.remove('initializing');
  el('unlockPinInput').value = '';
  el('pinGateMessage').textContent = '';
}

function applyTranslations() {
  const t = I18N[lang];
  el('tabLive').textContent = t.tabLive;
  el('tabEvents').firstChild.textContent = t.tabEvents + ' ';
  el('tabAlerts').textContent = t.tabAlerts;
  el('tabSecurity').textContent = t.tabSecurity;
  el('securityTitle').textContent = t.securityTitle;
  el('securityDescription').textContent = t.securityDescription;
  el('newPinLabel').textContent = t.newPinLabel;
  el('confirmPinLabel').textContent = t.confirmPinLabel;
  el('currentPinLabel').textContent = t.currentPinLabel;
  el('savePinBtn').textContent = t.savePin;
  el('disablePinBtn').textContent = t.disablePin;
  el('pinGateTitle').textContent = t.pinGateTitle;
  el('unlockPinLabel').textContent = t.unlockPinLabel;
  el('unlockPinBtn').textContent = t.unlockPin;
  el('mobileTitle').textContent = t.mobileTitle;
  el('mobileDescription').textContent = t.mobileDescription;
  el('startMobileBtn').textContent = t.startMobile;
  el('stopMobileBtn').textContent = t.stopMobile;
  el('openDirBtn').textContent = t.openDirBtn;
  el('sourceStatus').textContent = t.sourceStatus;
  el('lblSource').textContent = t.lblSource;
  el('armToggleBtn').textContent = config.armed ? t.disarm : t.arm;
  el('lblSens').textContent = t.lblSens;
  el('lblMinArea').textContent = t.lblMinArea;
  el('lblMinDuration').textContent = t.lblMinDuration;
  el('lblAlertTarget').textContent = t.lblAlertTarget;
  el('lblDetectedObject').textContent = t.lblDetectedObject;
  el('alertTargetSelect').options[0].textContent = t.targetPerson;
  el('alertTargetSelect').options[1].textContent = t.targetVehicle;
  el('alertTargetSelect').options[2].textContent = t.targetPet;
  el('alertTargetSelect').options[3].textContent = t.targetAny;
  el('lblCooldown').textContent = t.lblCooldown;
  el('lblZones').textContent = t.lblZones;
  el('lblZoneHint').textContent = t.lblZoneHint;
  el('addWatchZoneBtn').textContent = t.addWatch;
  el('addIgnoreZoneBtn').textContent = t.addIgnore;
  el('clearZonesBtn').textContent = t.clearZones;
  el('lblMotionNow').textContent = t.lblMotionNow;
  el('lblLastEvent').textContent = t.lblLastEvent;
  el('lblEventsTitle').textContent = t.lblEventsTitle;
  el('lblEventsSub').textContent = t.lblEventsSub;
  el('clearEventsBtn').textContent = t.clearEvents;
  el('lblTgSub').textContent = t.lblTgSub;
  el('lblDcSub').textContent = t.lblDcSub;
  el('saveAlertsBtn').textContent = t.saveAlerts;
  el('testAlertsBtn').textContent = t.testAlerts;
  el('connectIpCameraBtn').textContent = t.ipConnect;
  el('ipCameraHint').textContent = t.ipHint;
  el('langBtn').textContent = lang.toUpperCase();
}

async function populateSources() {
  const sel = el('sourceSelect');
  sel.innerHTML = '';

  const t = I18N[lang];
  const simOpt = document.createElement('option');
  simOpt.value = 'sim';
  simOpt.textContent = t.simSource;
  sel.appendChild(simOpt);

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter(d => d.kind === 'videoinput');
    cams.forEach((c, idx) => {
      const opt = document.createElement('option');
      opt.value = `cam:${c.deviceId}`;
      opt.textContent = c.label || `Camera #${idx + 1}`;
      sel.appendChild(opt);
    });
  } catch {}

  const fileOpt = document.createElement('option');
  fileOpt.value = 'file';
  fileOpt.textContent = t.fileSource;
  sel.appendChild(fileOpt);

  const ipOpt = document.createElement('option');
  ipOpt.value = 'ip';
  ipOpt.textContent = t.ipSource;
  sel.appendChild(ipOpt);

  sel.value = sourceMode;
}

async function startSource(val) {
  await window.camSentry.stopIpCamera();
  ipFrameImage = null;
  if (ipFrameUrl) URL.revokeObjectURL(ipFrameUrl);
  ipFrameUrl = null;
  if (currentStream) {
    currentStream.getTracks().forEach(tr => tr.stop());
    currentStream = null;
  }
  const vid = el('hiddenVideo');
  el('ipSourceControls').classList.toggle('hidden', val !== 'ip');
  vid.pause();
  vid.srcObject = null;
  vid.removeAttribute('src');
  vid.load();
  detector.reset();

  if (val === 'sim') {
    sourceMode = 'sim';
    vid.loop = true;
    vid.src = '../../assets/simulation-living-room.mp4';
    try {
      await vid.play();
    } catch {
      showToast(lang === 'es' ? 'No se pudo cargar el vídeo de prueba' : 'Could not load the test video');
    }
    return;
  }
  if (val === 'ip') {
    sourceMode = 'ip';
    return;
  }
  if (val === 'file') {
    el('videoFileInput').click();
    return;
  }
  if (val.startsWith('cam:')) {
    const deviceId = val.slice(4);
    try {
      currentStream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : true,
        audio: false
      });
      vid.srcObject = currentStream;
      await vid.play();
      sourceMode = val;
    } catch (err) {
      showToast(`Camera error: ${err.message}`);
      el('sourceSelect').value = 'sim';
      await startSource('sim');
    }
  }
}

function drawSimulatedRoom(ctx, w, h) {
  ctx.fillStyle = '#11110f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#e5dec9';
  ctx.font = `${Math.max(12, Math.round(w * 0.014))}px "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'es' ? 'Cargando vídeo de prueba…' : 'Loading test video…', w / 2, h / 2);
  ctx.textAlign = 'left';
}

function drawVideoFrame(ctx, video, w, h) {
  const sourceWidth = video.videoWidth || video.naturalWidth;
  const sourceHeight = video.videoHeight || video.naturalHeight;
  const scale = Math.max(w / sourceWidth, h / sourceHeight);
  const drawW = sourceWidth * scale;
  const drawH = sourceHeight * scale;
  ctx.drawImage(video, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
}

function startContinuousBuffer(canvas) {
  if (!config.armed || continuousRecorder) return;
  try {
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    continuousRecorder = new MediaRecorder(canvas.captureStream(12), { mimeType });
    preRollChunks = [];
    continuousRecorder.ondataavailable = (event) => {
      if (!event.data || !event.data.size) return;
      const now = Date.now();
      preRollChunks.push({ ts: now, data: event.data });
      preRollChunks = preRollChunks.filter(chunk => now - chunk.ts <= 5000);
    };
    continuousRecorder.onstop = () => {
      continuousRecorder = null;
    };
    continuousRecorder.start(500);
  } catch {
    continuousRecorder = null;
  }
}

function stopContinuousBuffer() {
  if (continuousRecorder && continuousRecorder.state !== 'inactive') {
    continuousRecorder.stop();
  }
  preRollChunks = [];
}

function startRecordingClip(canvas, eventId) {
  if (activeRecorder) return;
  try {
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const stream = canvas.captureStream(12);
    const rec = new MediaRecorder(stream, { mimeType });
    const preChunks = preRollChunks.map(chunk => chunk.data);
    const postChunks = [];
    rec.ondataavailable = (event) => {
      if (event.data && event.data.size) postChunks.push(event.data);
    };
    rec.onstop = async () => {
      activeRecorder = null;
      el('recBadge').textContent = config.armed ? 'ARMED' : 'STANDBY';
      el('recBadge').classList.remove('rec');
      if (preChunks.length || postChunks.length) {
        const blob = new Blob([...preChunks, ...postChunks], { type: 'video/webm' });
        const buf = await blob.arrayBuffer();
        await window.camSentry.saveClip(eventId, buf);
        loadEvents();
      }
    };
    activeRecorder = rec;
    el('recBadge').textContent = 'REC';
    el('recBadge').classList.add('rec');
    rec.start(500);
    setTimeout(() => {
      if (rec.state === 'recording') rec.stop();
    }, 4500);
  } catch {
    activeRecorder = null;
  }
}

function categoryLabel(category) {
  const labels = {
    person: I18N[lang].categoryPerson,
    vehicle: I18N[lang].categoryVehicle,
    pet: I18N[lang].categoryPet,
    unknown: I18N[lang].categoryUnknown
  };
  return labels[category] || I18N[lang].categoryUnknown;
}

async function classifyAndRecordMotion(canvas, changedPct, ts) {
  if (classificationPending) return;
  classificationPending = true;
  try {
    const { classifyFrame } = await objectDetectorPromise;
    const result = await classifyFrame(canvas, Number(config.minConfidence) || 0.35);
    if (!config.armed) return;

    const objectLabel = categoryLabel(result.category);
    el('valDetectedObject').textContent = objectLabel;
    if (config.alertTarget !== 'any' && result.category !== config.alertTarget) {
      motionGate.reset();
      return;
    }

    lastTriggerAt = ts;
    const eventId = `ev_${ts}`;
    const snapshotDataUrl = canvas.toDataURL('image/png');
    el('valLastEvent').textContent = new Date(ts).toLocaleTimeString();
    window.camSentry.recordMotionEvent({
      id: eventId,
      ts,
      sourceName: el('sourceSelect').selectedOptions[0]?.textContent || 'Camera',
      changedPct,
      eventType: result.category,
      snapshotDataUrl
    }).then(() => loadEvents());
    startRecordingClip(canvas, eventId);
  } catch {
    el('valDetectedObject').textContent = I18N[lang].modelError;
    motionGate.reset();
  } finally {
    classificationPending = false;
  }
}

function renderLoop() {
  const canvas = el('liveCanvas');
  const wrap = el('viewportWrap').getBoundingClientRect();
  if (wrap.width && wrap.height) {
    if (canvas.width !== Math.floor(wrap.width) || canvas.height !== Math.floor(wrap.height)) {
      canvas.width = Math.floor(wrap.width);
      canvas.height = Math.floor(wrap.height);
    }
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const vid = el('hiddenVideo');

    if (sourceMode === 'ip' && ipFrameImage && ipFrameImage.complete) {
      drawVideoFrame(ctx, ipFrameImage, w, h);
    } else if (vid.readyState >= 2 && vid.videoWidth && vid.videoHeight) {
      drawVideoFrame(ctx, vid, w, h);
    } else if (sourceMode !== 'sim') {
      ctx.fillStyle = '#090908';
      ctx.fillRect(0, 0, w, h);
    } else {
      drawSimulatedRoom(ctx, w, h);
    }

    const now = Date.now();
    if (mobileSharing && now - lastMobileFrameAt >= 1000) {
      lastMobileFrameAt = now;
      window.camSentry.publishMobileFrame(canvas.toDataURL('image/jpeg', 0.65));
    }

    // Motion analysis every ~140ms
    if (!renderLoop._lastCheck || now - renderLoop._lastCheck >= 140) {
      renderLoop._lastCheck = now;
      const pCanvas = el('procCanvas');
      const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
      pCtx.drawImage(canvas, 0, 0, 64, 48);
      const rgba = pCtx.getImageData(0, 0, 64, 48).data;
      renderLoop._lastMotion = detector.processRgba(rgba, config.zones, config.pixelThreshold, config.minAreaPct);

      const m = renderLoop._lastMotion;
      el('valMotionNow').textContent = `${m.changedPct.toFixed(1)}%`;

      const canTrigger = now - lastTriggerAt >= config.cooldownSec * 1000;
      if (motionGate.update(Boolean(config.armed && m.triggered), now, canTrigger)) {
        classifyAndRecordMotion(canvas, m.changedPct, now);
      }
    }

    // Draw saved zones
    for (const z of config.zones) {
      ctx.strokeStyle = z.type === 'watch' ? '#e5dec9' : '#cf6b6b';
      ctx.lineWidth = 1.5;
      ctx.setLineDash(z.type === 'ignore' ? [4, 4] : []);
      ctx.strokeRect(z.x * w, z.y * h, z.w * w, z.h * h);
      ctx.setLineDash([]);
    }

    // Draw active drag rectangle
    if (dragStart && dragCurrent) {
      ctx.strokeStyle = '#e5dec9';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        Math.min(dragStart.x, dragCurrent.x) * w,
        Math.min(dragStart.y, dragCurrent.y) * h,
        Math.abs(dragCurrent.x - dragStart.x) * w,
        Math.abs(dragCurrent.y - dragStart.y) * h
      );
    }

    // Draw motion bounding box
    const m = renderLoop._lastMotion;
    if (m && m.triggered && m.bbox) {
      ctx.strokeStyle = config.armed ? '#cf6b6b' : '#e5dec9';
      ctx.lineWidth = 2;
      ctx.strokeRect(m.bbox.x * w, m.bbox.y * h, m.bbox.w * w, m.bbox.h * h);
      ctx.fillStyle = config.armed ? '#cf6b6b' : '#e5dec9';
      ctx.font = '11px Consolas, monospace';
      ctx.fillText(`MOTION ${m.changedPct}%`, m.bbox.x * w + 4, Math.max(14, m.bbox.y * h - 4));
    }
  }
  requestAnimationFrame(renderLoop);
}

async function loadEvents() {
  const list = await window.camSentry.getEvents();
  el('eventCount').textContent = String(list.length);
  const grid = el('eventsGrid');
  const t = I18N[lang];
  if (!list.length) {
    grid.innerHTML = `<p class="text-dim">${escapeHtml(t.noEvents)}</p>`;
    return;
  }
  grid.innerHTML = list.map(ev => {
    const dt = new Date(ev.ts).toLocaleString();
    const playBtn = ev.clipPath
      ? `<button class="ctrl-btn ctrl-btn-xs ctrl-btn-accent" data-play="${escapeHtml(ev.clipPath)}" data-title="${escapeHtml(dt)}">${escapeHtml(t.playClip)}</button>`
      : '';
    return `
      <article class="event-card">
        <img class="event-thumb" src="file://${escapeHtml(ev.snapshotPath.replace(/\\/g, '/'))}" alt="snapshot" />
        <div class="event-info">
          <div class="event-meta mono">${escapeHtml(dt)} · ${ev.changedPct}%</div>
          <div class="event-meta">${escapeHtml(ev.sourceName)}</div>
          <div class="event-meta">${escapeHtml(categoryLabel(ev.eventType || 'unknown'))}</div>
          <div class="event-actions">
            ${playBtn}
            <button class="ctrl-btn ctrl-btn-xs" data-open="${escapeHtml(ev.clipPath || ev.snapshotPath)}">${escapeHtml(t.openFolder)}</button>
            <button class="ctrl-btn ctrl-btn-xs" data-del="${escapeHtml(ev.id)}">${escapeHtml(t.delBtn)}</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function syncArmedUi() {
  el('armedDot').classList.toggle('armed', Boolean(config.armed));
  el('armToggleBtn').classList.toggle('armed', Boolean(config.armed));
  el('armToggleBtn').textContent = config.armed ? I18N[lang].disarm : I18N[lang].arm;
  if (!activeRecorder) {
    el('recBadge').textContent = config.armed ? 'ARMED' : 'STANDBY';
  }
}

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const map = { live: 'panelLive', events: 'panelEvents', alerts: 'panelAlerts', security: 'panelSecurity' };
    el(map[btn.dataset.tab]).classList.add('active');
    if (btn.dataset.tab === 'events') loadEvents();
  });
});

el('sourceSelect').addEventListener('change', (e) => startSource(e.target.value));
el('connectIpCameraBtn').addEventListener('click', async () => {
  const url = el('ipCameraUrl').value.trim();
  if (!/^https?:\/\//i.test(url)) {
    showToast(lang === 'es' ? 'Introduce una URL HTTP o HTTPS de cámara MJPEG' : 'Enter an HTTP or HTTPS MJPEG camera URL');
    return;
  }
  try {
    await window.camSentry.startIpCamera(url);
    sourceMode = 'ip';
    detector.reset();
    showToast(lang === 'es' ? 'Cámara IP conectada' : 'IP camera connected');
  } catch (error) {
    showToast(`${lang === 'es' ? 'Error de cámara' : 'Camera error'}: ${error.message}`);
  }
});

window.camSentry.onIpFrame((frame) => {
  const bytes = frame instanceof Uint8Array ? frame : new Uint8Array(frame.data || frame);
  const nextUrl = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
  const image = new Image();
  image.onload = () => {
    if (ipFrameUrl) URL.revokeObjectURL(ipFrameUrl);
    ipFrameUrl = nextUrl;
    ipFrameImage = image;
  };
  image.onerror = () => URL.revokeObjectURL(nextUrl);
  image.src = nextUrl;
});

window.camSentry.onIpStatus((status) => {
  if (status.error) showToast(`${lang === 'es' ? 'Error de cámara' : 'Camera error'}: ${status.error}`);
});

el('videoFileInput').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) { el('sourceSelect').value = 'sim'; startSource('sim'); return; }
  const vid = el('hiddenVideo');
  vid.src = URL.createObjectURL(f);
  vid.loop = true;
  vid.play();
  sourceMode = 'file';
  detector.reset();
});

el('armToggleBtn').addEventListener('click', async () => {
  config.armed = !config.armed;
  await window.camSentry.saveConfig({ armed: config.armed });
  if (config.armed) {
    startContinuousBuffer(el('liveCanvas'));
  } else {
    stopContinuousBuffer();
  }
  syncArmedUi();
});

el('rangeSens').addEventListener('input', (e) => {
  config.pixelThreshold = Number(e.target.value);
  el('valSens').textContent = String(config.pixelThreshold);
  window.camSentry.saveConfig({ pixelThreshold: config.pixelThreshold });
});

el('rangeMinArea').addEventListener('input', (e) => {
  config.minAreaPct = Number(e.target.value);
  el('valMinArea').textContent = `${config.minAreaPct}%`;
  window.camSentry.saveConfig({ minAreaPct: config.minAreaPct });
});

el('rangeMinDuration').addEventListener('input', (e) => {
  const seconds = Number(e.target.value);
  config.minMotionMs = Math.round(seconds * 1000);
  motionGate.setMinimumMs(config.minMotionMs);
  el('valMinDuration').textContent = `${seconds.toFixed(1)}s`;
  window.camSentry.saveConfig({ minMotionMs: config.minMotionMs });
});

el('alertTargetSelect').addEventListener('change', (e) => {
  config.alertTarget = e.target.value;
  window.camSentry.saveConfig({ alertTarget: config.alertTarget });
  motionGate.reset();
});

el('rangeCooldown').addEventListener('input', (e) => {
  config.cooldownSec = Number(e.target.value);
  el('valCooldown').textContent = `${config.cooldownSec}s`;
  window.camSentry.saveConfig({ cooldownSec: config.cooldownSec });
});

el('addWatchZoneBtn').addEventListener('click', () => {
  drawMode = 'watch';
  showToast(I18N[lang].drawWatchToast);
});
el('addIgnoreZoneBtn').addEventListener('click', () => {
  drawMode = 'ignore';
  showToast(I18N[lang].drawIgnoreToast);
});
el('clearZonesBtn').addEventListener('click', async () => {
  config.zones = [];
  el('zoneCount').textContent = '0';
  await window.camSentry.saveConfig({ zones: [] });
});

el('liveCanvas').addEventListener('mousedown', (e) => {
  if (!drawMode) return;
  const r = e.target.getBoundingClientRect();
  dragStart = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  dragCurrent = dragStart;
});
el('liveCanvas').addEventListener('mousemove', (e) => {
  if (!dragStart) return;
  const r = e.target.getBoundingClientRect();
  dragCurrent = {
    x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
    y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
  };
});
window.addEventListener('mouseup', async () => {
  if (!dragStart || !dragCurrent || !drawMode) return;
  const w = Math.abs(dragCurrent.x - dragStart.x);
  const h = Math.abs(dragCurrent.y - dragStart.y);
  if (w > 0.03 && h > 0.03) {
    config.zones.push({
      type: drawMode,
      x: Math.min(dragStart.x, dragCurrent.x),
      y: Math.min(dragStart.y, dragCurrent.y),
      w,
      h
    });
    el('zoneCount').textContent = String(config.zones.length);
    await window.camSentry.saveConfig({ zones: config.zones });
  }
  dragStart = null;
  dragCurrent = null;
  drawMode = null;
});

el('eventsGrid').addEventListener('click', async (e) => {
  const playBtn = e.target.closest('button[data-play]');
  if (playBtn) {
    el('clipModalTitle').textContent = playBtn.dataset.title;
    el('clipPlayer').src = `file://${playBtn.dataset.play.replace(/\\/g, '/')}`;
    el('clipModal').classList.remove('hidden');
    return;
  }
  const openBtn = e.target.closest('button[data-open]');
  if (openBtn) {
    window.camSentry.showFileInFolder(openBtn.dataset.open);
    return;
  }
  const delBtn = e.target.closest('button[data-del]');
  if (delBtn) {
    await window.camSentry.deleteEvent(delBtn.dataset.del);
    loadEvents();
  }
});

el('closeClipBtn').addEventListener('click', () => {
  el('clipPlayer').pause();
  el('clipModal').classList.add('hidden');
});

el('clearEventsBtn').addEventListener('click', async () => {
  await window.camSentry.clearEvents();
  loadEvents();
});

el('openDirBtn').addEventListener('click', () => window.camSentry.openRecordingsDir());
el('langBtn').addEventListener('click', async () => {
  lang = lang === 'es' ? 'en' : 'es';
  await window.camSentry.saveConfig({ lang });
  applyTranslations();
  populateSources();
});

el('saveAlertsBtn').addEventListener('click', async () => {
  await window.camSentry.saveConfig({
    telegramToken: el('tgTokenInput').value.trim(),
    telegramChatId: el('tgChatInput').value.trim(),
    discordWebhook: el('dcWebhookInput').value.trim()
  });
  showToast(I18N[lang].savedToast);
});

el('testAlertsBtn').addEventListener('click', async () => {
  await window.camSentry.saveConfig({
    telegramToken: el('tgTokenInput').value.trim(),
    telegramChatId: el('tgChatInput').value.trim(),
    discordWebhook: el('dcWebhookInput').value.trim()
  });
  const snap = el('liveCanvas').toDataURL('image/png');
  await window.camSentry.testAlerts(snap);
  showToast(I18N[lang].alertSentToast);
});

el('savePinBtn').addEventListener('click', async () => {
  try {
    await window.camSentry.setSecurityPin(el('newPinInput').value, el('confirmPinInput').value);
    securityState.enabled = true;
    el('pinStatus').textContent = I18N[lang].pinEnabled;
    el('newPinInput').value = '';
    el('confirmPinInput').value = '';
    showPinGate();
  } catch {
    el('pinStatus').textContent = I18N[lang].pinError;
  }
});

el('disablePinBtn').addEventListener('click', async () => {
  try {
    await window.camSentry.disableSecurityPin(el('currentPinInput').value);
    securityState.enabled = false;
    el('currentPinInput').value = '';
    el('pinStatus').textContent = I18N[lang].pinDisabled;
  } catch {
    el('pinStatus').textContent = I18N[lang].pinError;
  }
});

el('startMobileBtn').addEventListener('click', async () => {
  try {
    const access = await window.camSentry.startMobileViewer();
    mobileSharing = true;
    el('mobileUrl').href = access.url;
    el('mobileUrl').textContent = access.url;
    el('mobileUrl').classList.remove('hidden');
    el('mobileQr').src = access.qrDataUrl;
    el('mobileQr').classList.remove('hidden');
    el('mobileStatus').textContent = `${I18N[lang].mobileActive}. ${I18N[lang].mobileCertNote}`;
    el('startMobileBtn').disabled = true;
    el('stopMobileBtn').disabled = false;
  } catch (error) {
    el('mobileStatus').textContent = error.message;
  }
});

el('stopMobileBtn').addEventListener('click', async () => {
  await window.camSentry.stopMobileViewer();
  mobileSharing = false;
  el('mobileUrl').classList.add('hidden');
  el('mobileQr').classList.add('hidden');
  el('mobileStatus').textContent = I18N[lang].mobileStopped;
  el('startMobileBtn').disabled = false;
  el('stopMobileBtn').disabled = true;
});

el('pinGateForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await window.camSentry.verifySecurityPin(el('unlockPinInput').value);
  if (result.ok) {
    unlockApp();
  } else {
    el('unlockPinInput').value = '';
    el('pinGateMessage').textContent = result.lockedUntil > Date.now()
      ? I18N[lang].pinLocked
      : I18N[lang].pinError;
  }
});

window.camSentry.onSecurityLock(showPinGate);

window.camSentry.onArmedChanged((armed) => {
  config.armed = armed;
  if (config.armed) {
    startContinuousBuffer(el('liveCanvas'));
  } else {
    stopContinuousBuffer();
  }
  syncArmedUi();
});

(async () => {
  config = await window.camSentry.getConfig();
  securityState = await window.camSentry.getSecurityState();
  lang = config.lang || 'es';
  el('rangeSens').value = config.pixelThreshold;
  el('valSens').textContent = String(config.pixelThreshold);
  el('rangeMinArea').value = config.minAreaPct;
  el('valMinArea').textContent = `${config.minAreaPct}%`;
  config.minMotionMs = Number(config.minMotionMs ?? 800);
  el('rangeMinDuration').value = config.minMotionMs / 1000;
  el('valMinDuration').textContent = `${(config.minMotionMs / 1000).toFixed(1)}s`;
  motionGate.setMinimumMs(config.minMotionMs);
  config.alertTarget = config.alertTarget || 'person';
  el('alertTargetSelect').value = config.alertTarget;
  el('rangeCooldown').value = config.cooldownSec;
  el('valCooldown').textContent = `${config.cooldownSec}s`;
  el('zoneCount').textContent = String((config.zones || []).length);
  el('tgTokenInput').value = config.telegramToken || '';
  el('tgChatInput').value = config.telegramChatId || '';
  el('dcWebhookInput').value = config.discordWebhook || '';

  applyTranslations();
  syncArmedUi();
  el('valDetectedObject').textContent = I18N[lang].modelLoading;
  objectDetectorPromise.then(({ modelReady }) => modelReady)
    .then(() => { el('valDetectedObject').textContent = I18N[lang].modelReady; })
    .catch(() => { el('valDetectedObject').textContent = I18N[lang].modelError; });
  await populateSources();
  await startSource('sim');
  if (config.armed) startContinuousBuffer(el('liveCanvas'));
  await loadEvents();
  if (securityState.enabled) showPinGate();
  document.body.classList.remove('initializing');
  requestAnimationFrame(renderLoop);
})();
