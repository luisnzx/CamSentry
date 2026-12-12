'use strict';

const I18N = {
  es: {
    tabLive: 'En vivo',
    tabEvents: 'Eventos',
    tabAlerts: 'Alertas',
    openDirBtn: 'Carpeta',
    sourceStatus: '100% local · Sin nube',
    lblSource: 'FUENTE DE VÍDEO',
    arm: 'Armar vigilancia',
    disarm: 'Vigilancia ARMADA',
    lblSens: 'SENSIBILIDAD',
    lblMinArea: 'ÁREA MÍNIMA (%)',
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
    simSource: 'Simulador de prueba (sin cámara)',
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
    openDirBtn: 'Folder',
    sourceStatus: '100% local · No cloud',
    lblSource: 'VIDEO SOURCE',
    arm: 'Arm Sentry',
    disarm: 'Sentry ARMED',
    lblSens: 'SENSITIVITY',
    lblMinArea: 'MIN AREA (%)',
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
    simSource: 'Built-in Test Feed (no camera)',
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
let config = {
  lang: 'es',
  armed: false,
  pixelThreshold: 24,
  minAreaPct: 1.8,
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
let currentStream = null;
let sourceMode = 'sim';
let drawMode = null; // 'watch' | 'ignore' | null
let dragStart = null;
let dragCurrent = null;
let lastTriggerAt = 0;
let activeRecorder = null;
let simTick = 0;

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

function applyTranslations() {
  const t = I18N[lang];
  el('tabLive').textContent = t.tabLive;
  el('tabEvents').firstChild.textContent = t.tabEvents + ' ';
  el('tabAlerts').textContent = t.tabAlerts;
  el('openDirBtn').textContent = t.openDirBtn;
  el('sourceStatus').textContent = t.sourceStatus;
  el('lblSource').textContent = t.lblSource;
  el('armToggleBtn').textContent = config.armed ? t.disarm : t.arm;
  el('lblSens').textContent = t.lblSens;
  el('lblMinArea').textContent = t.lblMinArea;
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

  sel.value = sourceMode;
}

async function startSource(val) {
  if (currentStream) {
    currentStream.getTracks().forEach(tr => tr.stop());
    currentStream = null;
  }
  const vid = el('hiddenVideo');
  vid.srcObject = null;
  vid.removeAttribute('src');
  detector.reset();

  if (val === 'sim') {
    sourceMode = 'sim';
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
      sourceMode = 'sim';
      el('sourceSelect').value = 'sim';
    }
  }
}

function drawSimulatedRoom(ctx, w, h) {
  simTick += 0.03;
  const wall = ctx.createLinearGradient(0, 0, w, h);
  wall.addColorStop(0, '#242522');
  wall.addColorStop(0.52, '#32332f');
  wall.addColorStop(1, '#1b1c1a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  const vanX = w * 0.52;
  const vanY = h * 0.17;
  const polygon = (points, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fill();
  };

  polygon([[0, 0], [w, 0], [vanX, vanY], [w * 0.08, h * 0.38]], '#292a27');
  polygon([[0, 0], [w * 0.08, h * 0.38], [w * 0.08, h * 0.78], [0, h]], '#343530');
  polygon([[w, 0], [vanX, vanY], [w * 0.87, h * 0.78], [w, h]], '#252623');
  polygon([[w * 0.08, h * 0.78], [w * 0.87, h * 0.78], [w, h], [0, h]], '#353530');

  const floorGlow = ctx.createLinearGradient(0, h * 0.72, 0, h);
  floorGlow.addColorStop(0, 'rgba(177, 164, 133, 0.02)');
  floorGlow.addColorStop(1, 'rgba(177, 164, 133, 0.17)');
  ctx.fillStyle = floorGlow;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  ctx.strokeStyle = 'rgba(190, 184, 162, 0.13)';
  ctx.lineWidth = Math.max(1, w * 0.0013);
  for (let i = 0; i <= 8; i++) {
    const x = w * (0.08 + i * 0.09875);
    ctx.beginPath();
    ctx.moveTo(vanX, vanY);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const y = h * (0.78 + t * t * 0.22);
    ctx.beginPath();
    ctx.moveTo(w * (0.08 - t * 0.08), y);
    ctx.lineTo(w * (0.87 + t * 0.13), y);
    ctx.stroke();
  }

  ctx.fillStyle = '#171816';
  ctx.fillRect(w * 0.145, h * 0.19, w * 0.205, h * 0.535);
  ctx.fillStyle = '#514f47';
  ctx.fillRect(w * 0.158, h * 0.205, w * 0.178, h * 0.505);
  const doorway = ctx.createLinearGradient(w * 0.16, 0, w * 0.33, 0);
  doorway.addColorStop(0, '#252622');
  doorway.addColorStop(0.7, '#3c3b34');
  doorway.addColorStop(1, '#292a26');
  ctx.fillStyle = doorway;
  ctx.fillRect(w * 0.172, h * 0.22, w * 0.15, h * 0.485);
  ctx.fillStyle = 'rgba(201, 185, 143, 0.11)';
  ctx.fillRect(w * 0.176, h * 0.224, w * 0.035, h * 0.477);
  ctx.fillStyle = '#a99d7d';
  ctx.beginPath();
  ctx.arc(w * 0.302, h * 0.47, Math.max(2, w * 0.004), 0, Math.PI * 2);
  ctx.fill();

  polygon([[w * 0.08, h * 0.78], [w * 0.87, h * 0.78], [w * 0.87, h * 0.795], [w * 0.08, h * 0.795]], '#56564e');
  ctx.fillStyle = '#4b4a43';
  ctx.fillRect(w * 0.69, h * 0.59, w * 0.19, h * 0.035);
  ctx.fillStyle = '#292a26';
  ctx.fillRect(w * 0.71, h * 0.625, w * 0.16, h * 0.12);
  ctx.fillStyle = '#4a4941';
  ctx.fillRect(w * 0.725, h * 0.745, w * 0.018, h * 0.07);
  ctx.fillRect(w * 0.84, h * 0.745, w * 0.018, h * 0.07);

  ctx.strokeStyle = '#817d68';
  ctx.lineWidth = Math.max(2, w * 0.004);
  ctx.beginPath();
  ctx.moveTo(w * 0.79, h * 0.59);
  ctx.lineTo(w * 0.79, h * 0.48);
  ctx.stroke();
  ctx.fillStyle = '#77745f';
  ctx.beginPath();
  ctx.ellipse(w * 0.79, h * 0.47, w * 0.035, h * 0.024, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(201, 181, 132, 0.09)';
  ctx.beginPath();
  ctx.ellipse(w * 0.79, h * 0.51, w * 0.08, h * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  const progress = (simTick * 0.014) % 1.16 - 0.08;
  const px = w * progress;
  const groundY = h * (0.79 - Math.sin(Math.max(0, Math.min(1, progress)) * Math.PI) * 0.025);
  const scale = 1.2 + Math.max(0, Math.min(1, progress)) * 0.22;
  const stride = Math.sin(simTick * 1.7);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(px, groundY + h * 0.008, w * 0.022 * scale, h * 0.012 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(px, groundY);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = '#202321';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-5, -24);
  ctx.lineTo(-8 + stride * 5, -12);
  ctx.lineTo(-8 - stride * 9, 0);
  ctx.moveTo(5, -24);
  ctx.lineTo(8 - stride * 5, -12);
  ctx.lineTo(8 + stride * 9, 0);
  ctx.stroke();

  ctx.strokeStyle = '#171918';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8 - stride * 9, 0);
  ctx.lineTo(-13 - stride * 9, 1);
  ctx.moveTo(8 + stride * 9, 0);
  ctx.lineTo(13 + stride * 9, 1);
  ctx.stroke();

  const armSwing = stride * 4;
  ctx.strokeStyle = '#343a35';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, -48);
  ctx.lineTo(-16 - armSwing, -35);
  ctx.lineTo(-13 - armSwing, -25);
  ctx.moveTo(12, -48);
  ctx.lineTo(16 + armSwing, -35);
  ctx.lineTo(13 + armSwing, -25);
  ctx.stroke();

  ctx.fillStyle = '#444a43';
  ctx.beginPath();
  ctx.moveTo(-11, -53);
  ctx.lineTo(-7, -57);
  ctx.lineTo(8, -56);
  ctx.lineTo(13, -51);
  ctx.lineTo(11, -31);
  ctx.lineTo(8, -25);
  ctx.lineTo(-8, -25);
  ctx.lineTo(-12, -32);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190, 191, 170, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-8, -51);
  ctx.lineTo(-5, -29);
  ctx.moveTo(2, -54);
  ctx.lineTo(3, -28);
  ctx.stroke();

  ctx.fillStyle = '#777363';
  ctx.fillRect(-3, -61, 6, 6);
  ctx.fillStyle = '#aaa28c';
  ctx.beginPath();
  ctx.ellipse(0, -68, 7, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3b35';
  ctx.beginPath();
  ctx.ellipse(0, -71, 7.5, 4, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.15, w * 0.5, h * 0.48, h * 0.78);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(220, 216, 199, 0.42)';
  ctx.font = `${Math.max(10, Math.round(w * 0.012))}px Consolas, monospace`;
  ctx.fillText('CAM 01  |  TEST FEED', w * 0.025, h * 0.045);
  ctx.textAlign = 'right';
  ctx.fillText('LOCAL SIMULATION', w * 0.975, h * 0.045);
  ctx.textAlign = 'left';
}

function startRecordingClip(canvas, eventId) {
  if (activeRecorder) return;
  try {
    const stream = canvas.captureStream(12);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      activeRecorder = null;
      el('recBadge').textContent = config.armed ? 'ARMED' : 'STANDBY';
      el('recBadge').classList.remove('rec');
      if (chunks.length) {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const buf = await blob.arrayBuffer();
        await window.camSentry.saveClip(eventId, buf);
        loadEvents();
      }
    };
    activeRecorder = rec;
    el('recBadge').textContent = 'REC';
    el('recBadge').classList.add('rec');
    rec.start();
    setTimeout(() => {
      if (rec.state === 'recording') rec.stop();
    }, 4500);
  } catch {
    activeRecorder = null;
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

    if ((sourceMode.startsWith('cam:') || sourceMode === 'file') && vid.readyState >= 2) {
      ctx.drawImage(vid, 0, 0, w, h);
    } else {
      drawSimulatedRoom(ctx, w, h);
    }

    // Motion analysis every ~140ms
    const now = Date.now();
    if (!renderLoop._lastCheck || now - renderLoop._lastCheck >= 140) {
      renderLoop._lastCheck = now;
      const pCanvas = el('procCanvas');
      const pCtx = pCanvas.getContext('2d', { willReadFrequently: true });
      pCtx.drawImage(canvas, 0, 0, 64, 48);
      const rgba = pCtx.getImageData(0, 0, 64, 48).data;
      renderLoop._lastMotion = detector.processRgba(rgba, config.zones, config.pixelThreshold, config.minAreaPct);

      const m = renderLoop._lastMotion;
      el('valMotionNow').textContent = `${m.changedPct.toFixed(1)}%`;

      if (config.armed && m.triggered && (now - lastTriggerAt >= config.cooldownSec * 1000)) {
        lastTriggerAt = now;
        const evId = `ev_${now}`;
        const snapUrl = canvas.toDataURL('image/png');
        el('valLastEvent').textContent = new Date(now).toLocaleTimeString();
        window.camSentry.recordMotionEvent({
          id: evId,
          ts: now,
          sourceName: el('sourceSelect').selectedOptions[0]?.textContent || 'Camera',
          changedPct: m.changedPct,
          snapshotDataUrl: snapUrl
        }).then(() => loadEvents());
        startRecordingClip(canvas, evId);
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
    const map = { live: 'panelLive', events: 'panelEvents', alerts: 'panelAlerts' };
    el(map[btn.dataset.tab]).classList.add('active');
    if (btn.dataset.tab === 'events') loadEvents();
  });
});

el('sourceSelect').addEventListener('change', (e) => startSource(e.target.value));
el('videoFileInput').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) { el('sourceSelect').value = 'sim'; return; }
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

window.camSentry.onArmedChanged((armed) => {
  config.armed = armed;
  syncArmedUi();
});

(async () => {
  config = await window.camSentry.getConfig();
  lang = config.lang || 'es';
  el('rangeSens').value = config.pixelThreshold;
  el('valSens').textContent = String(config.pixelThreshold);
  el('rangeMinArea').value = config.minAreaPct;
  el('valMinArea').textContent = `${config.minAreaPct}%`;
  el('rangeCooldown').value = config.cooldownSec;
  el('valCooldown').textContent = `${config.cooldownSec}s`;
  el('zoneCount').textContent = String((config.zones || []).length);
  el('tgTokenInput').value = config.telegramToken || '';
  el('tgChatInput').value = config.telegramChatId || '';
  el('dcWebhookInput').value = config.discordWebhook || '';

  applyTranslations();
  syncArmedUi();
  await populateSources();
  await loadEvents();
  requestAnimationFrame(renderLoop);
})();
