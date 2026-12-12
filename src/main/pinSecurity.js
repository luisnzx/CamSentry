'use strict';

class PinSecurity {
  constructor({ safeStorage, storage, maxAttempts = 5, lockoutMs = 30000 }) {
    this.safeStorage = safeStorage;
    this.storage = storage;
    this.maxAttempts = maxAttempts;
    this.lockoutMs = lockoutMs;
    this.failures = 0;
    this.lockedUntil = 0;
  }

  isEnabled() {
    return Boolean(this.storage.config.pinCiphertext);
  }

  setPin(pin, confirmation) {
    if (!/^\d{4,12}$/.test(String(pin || '')) || pin !== confirmation) {
      throw new Error('PIN must contain 4 to 12 matching digits');
    }
    if (!this.safeStorage.isEncryptionAvailable()) {
      throw new Error('Secure storage is unavailable on this system');
    }
    const pinCiphertext = this.safeStorage.encryptString(pin).toString('base64');
    this.storage.saveConfig({ pinCiphertext });
    this.failures = 0;
    this.lockedUntil = 0;
    return { enabled: true };
  }

  verifyPin(pin, now = Date.now()) {
    if (!this.isEnabled()) return { ok: true, lockedUntil: 0 };
    if (now < this.lockedUntil) return { ok: false, lockedUntil: this.lockedUntil };

    let matches = false;
    try {
      const ciphertext = Buffer.from(this.storage.config.pinCiphertext, 'base64');
      matches = this.safeStorage.decryptString(ciphertext) === String(pin || '');
    } catch {}

    if (matches) {
      this.failures = 0;
      this.lockedUntil = 0;
      return { ok: true, lockedUntil: 0 };
    }

    this.failures++;
    if (this.failures >= this.maxAttempts) {
      this.failures = 0;
      this.lockedUntil = now + this.lockoutMs;
    }
    return { ok: false, lockedUntil: this.lockedUntil };
  }

  disablePin(pin, now = Date.now()) {
    const result = this.verifyPin(pin, now);
    if (!result.ok) throw new Error(result.lockedUntil > now ? 'Too many attempts' : 'Incorrect PIN');
    this.storage.saveConfig({ pinCiphertext: '' });
    return { enabled: false };
  }
}

module.exports = { PinSecurity };
