'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PinSecurity } = require('../src/main/pinSecurity');

function createHarness(options = {}) {
  const storage = {
    config: { pinCiphertext: '' },
    saveConfig(partial) {
      Object.assign(this.config, partial);
      return this.config;
    }
  };
  const safeStorage = {
    isEncryptionAvailable: () => options.encryptionAvailable !== false,
    encryptString: value => Buffer.from([...value].reverse().join('')),
    decryptString: value => [...value.toString()].reverse().join('')
  };
  return { storage, security: new PinSecurity({ safeStorage, storage, lockoutMs: 30000 }) };
}

test('PinSecurity encrypts PIN and verifies it without storing plain text', () => {
  const { storage, security } = createHarness();
  security.setPin('2468', '2468');
  assert.notEqual(storage.config.pinCiphertext, '2468');
  assert.equal(security.verifyPin('2468', 1000).ok, true);
  assert.equal(security.isEnabled(), true);
});

test('PinSecurity rejects weak or mismatched PINs', () => {
  const { security } = createHarness();
  assert.throws(() => security.setPin('123', '123'));
  assert.throws(() => security.setPin('1234', '4321'));
});

test('PinSecurity locks after five failed attempts and allows removal after unlock', () => {
  const { security, storage } = createHarness();
  security.setPin('2468', '2468');
  for (let attempt = 0; attempt < 4; attempt++) {
    assert.equal(security.verifyPin('0000', 1000 + attempt).ok, false);
  }
  const locked = security.verifyPin('0000', 1004);
  assert.equal(locked.lockedUntil, 31004);
  assert.equal(security.verifyPin('2468', 1005).ok, false);
  assert.equal(security.verifyPin('2468', 31005).ok, true);
  security.disablePin('2468', 31006);
  assert.equal(storage.config.pinCiphertext, '');
});
