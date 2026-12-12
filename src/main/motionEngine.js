'use strict';

class MotionDetector {
  constructor(options = {}) {
    this.width = options.width || 64;
    this.height = options.height || 48;
    this.pixelThreshold = options.pixelThreshold || 24; // 0..255 luma diff
    this.minAreaPct = options.minAreaPct || 1.8;        // % of active pixels
    this.adaptRate = options.adaptRate || 0.08;
    this.background = null;
    this.zones = Array.isArray(options.zones) ? options.zones : [];
  }

  setZones(zones) {
    this.zones = Array.isArray(zones) ? zones : [];
  }

  setConfig({ pixelThreshold, minAreaPct } = {}) {
    if (typeof pixelThreshold === 'number') this.pixelThreshold = Math.max(5, Math.min(100, pixelThreshold));
    if (typeof minAreaPct === 'number') this.minAreaPct = Math.max(0.2, Math.min(50, minAreaPct));
  }

  reset() {
    this.background = null;
  }

  _isPixelActive(nx, ny) {
    const watchZones = this.zones.filter(z => z.type === 'watch');
    const ignoreZones = this.zones.filter(z => z.type === 'ignore');

    for (const z of ignoreZones) {
      if (nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h) {
        return false;
      }
    }

    if (watchZones.length === 0) return true;
    for (const z of watchZones) {
      if (nx >= z.x && nx <= z.x + z.w && ny >= z.y && ny <= z.y + z.h) {
        return true;
      }
    }
    return false;
  }

  processRgba(rgbaBuffer) {
    const w = this.width;
    const h = this.height;
    const total = w * h;
    const luma = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      luma[i] = 0.299 * rgbaBuffer[idx] + 0.587 * rgbaBuffer[idx + 1] + 0.114 * rgbaBuffer[idx + 2];
    }

    if (!this.background || this.background.length !== total) {
      this.background = luma;
      return {
        triggered: false,
        changedPct: 0,
        activePixels: total,
        changedPixels: 0,
        bbox: null
      };
    }

    let activePixels = 0;
    let changedPixels = 0;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y++) {
      const ny = y / h;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const nx = x / w;

        const isActive = this._isPixelActive(nx, ny);
        if (isActive) {
          activePixels++;
          const diff = Math.abs(luma[i] - this.background[i]);
          if (diff >= this.pixelThreshold) {
            changedPixels++;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }

        // Exponential background adaptation (ignores gradual lighting changes)
        this.background[i] = this.background[i] * (1 - this.adaptRate) + luma[i] * this.adaptRate;
      }
    }

    const denom = Math.max(1, activePixels);
    const changedPct = Math.round((changedPixels / denom) * 1000) / 10;
    const triggered = changedPct >= this.minAreaPct && maxX >= minX && maxY >= minY;

    const bbox = triggered ? {
      x: minX / w,
      y: minY / h,
      w: (maxX - minX + 1) / w,
      h: (maxY - minY + 1) / h
    } : null;

    return {
      triggered,
      changedPct,
      activePixels,
      changedPixels,
      bbox
    };
  }
}

module.exports = { MotionDetector };
