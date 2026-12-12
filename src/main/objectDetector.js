'use strict';

const path = require('path');
const sharp = require('sharp');

let detectorPromise = null;
let modelStatus = 'idle';

function modelDirectory() {
  const fs = require('fs');
  if (process.resourcesPath) {
    const unpackedModels = path.join(process.resourcesPath, 'app.asar.unpacked', 'assets', 'models');
    if (fs.existsSync(unpackedModels)) return unpackedModels;
  }
  return path.resolve(__dirname, '..', '..', 'assets', 'models');
}

async function getDetector() {
  if (!detectorPromise) {
    modelStatus = 'loading';
    detectorPromise = (async () => {
      const { env, pipeline } = await import('@huggingface/transformers');
      env.allowLocalModels = true;
      env.allowRemoteModels = false;
      env.localModelPath = `${modelDirectory()}${path.sep}`;
      env.useFSCache = false;
      return pipeline('object-detection', 'Xenova/yolos-tiny', { dtype: 'q8', local_files_only: true });
    })().then(detector => {
      modelStatus = 'ready';
      return detector;
    }).catch(error => {
      modelStatus = 'error';
      detectorPromise = null;
      throw error;
    });
  }
  return detectorPromise;
}

function getModelStatus() {
  return modelStatus;
}

async function warmupModel() {
  await getDetector();
  return true;
}

function categoryForLabel(label) {
  const normalized = String(label || '').toLowerCase();
  if (normalized === 'person') return 'person';
  if (['bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat'].includes(normalized)) return 'vehicle';
  if (['bird', 'cat', 'dog'].includes(normalized)) return 'pet';
  return 'unknown';
}

async function classifySnapshot(dataUrl, minimumScore = 0.35) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png;base64,')) {
    throw new Error('Expected a PNG data URL');
  }
  const imageBuffer = Buffer.from(dataUrl.slice('data:image/png;base64,'.length), 'base64');
  if (!imageBuffer.length || imageBuffer.length > 12 * 1024 * 1024) {
    throw new Error('Snapshot size is outside the allowed limit');
  }

  const { data, info } = await sharp(imageBuffer)
    .resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
    .removeAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { RawImage } = await import('@huggingface/transformers');
  const image = new RawImage(new Uint8Array(data), info.width, info.height, info.channels);
  const detector = await getDetector();
  const predictions = await detector(image, { threshold: minimumScore });
  const detections = predictions.map(item => ({
    label: item.label,
    category: categoryForLabel(item.label),
    score: item.score,
    box: item.box
  }));
  const knownDetections = detections.filter(item => item.category !== 'unknown');
  const primary = (knownDetections.length ? knownDetections : detections)
    .reduce((best, item) => !best || item.score > best.score ? item : best, null);
  return { category: primary?.category || 'unknown', detections };
}

module.exports = { classifySnapshot, categoryForLabel, getModelStatus, warmupModel };
