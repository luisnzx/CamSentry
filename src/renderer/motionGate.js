'use strict';

class MotionGate {
  constructor(minimumMs = 800) {
    this.minimumMs = minimumMs;
    this.startedAt = null;
    this.emitted = false;
  }

  setMinimumMs(value) {
    this.minimumMs = Math.max(0, Number(value) || 0);
    this.reset();
  }

  reset() {
    this.startedAt = null;
    this.emitted = false;
  }

  update(isActive, now = Date.now(), canEmit = true) {
    if (!isActive) {
      this.reset();
      return false;
    }

    if (this.startedAt === null) this.startedAt = now;
    if (this.emitted || !canEmit || now - this.startedAt < this.minimumMs) return false;

    this.emitted = true;
    return true;
  }
}

if (typeof module !== 'undefined') module.exports = { MotionGate };
if (typeof window !== 'undefined') window.CamSentryMotionGate = MotionGate;
