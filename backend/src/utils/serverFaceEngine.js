const path = require('path');
const util = require('util');
if (typeof globalThis.TextEncoder === 'undefined') globalThis.TextEncoder = util.TextEncoder;
if (typeof globalThis.TextDecoder === 'undefined') globalThis.TextDecoder = util.TextDecoder;
const faceapi = require('@vladmandic/face-api/dist/face-api.node-wasm.js');
const jpeg = require('jpeg-js');

const MODELS_DIR = path.join(__dirname, '..', '..', 'models');
const MAX_DIM = 480;

let loadPromise = null;

async function ensureServerModelsLoaded() {
  if (!loadPromise) {
    loadPromise = (async () => {
      if (faceapi.tf && typeof faceapi.tf.setBackend === 'function') {
        await faceapi.tf.setBackend('wasm');
        await faceapi.tf.ready();
      }
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromDisk(MODELS_DIR),
        faceapi.nets.faceLandmark68TinyNet.loadFromDisk(MODELS_DIR),
        faceapi.nets.faceRecognitionNet.loadFromDisk(MODELS_DIR),
      ]);
    })().catch((err) => {
      loadPromise = null;
      throw err;
    });
  }
  return loadPromise;
}

/**
 * Decode a base64 JPEG, downsample to <= 480px to fit comfortably in 512MB RAM,
 * and extract a 128-D face descriptor.
 */
async function extractDescriptorFromBase64(base64Input) {
  if (!base64Input || typeof base64Input !== 'string') {
    return { detected: false, reason: 'No image data provided' };
  }

  const stripped = base64Input.replace(/^data:image\/\w+;base64,/, '').trim();
  if (stripped.length < 40) {
    return { detected: false, reason: 'Invalid or empty image payload' };
  }

  await ensureServerModelsLoaded();

  const imgBuffer = Buffer.from(stripped, 'base64');
  let decoded;
  try {
    decoded = jpeg.decode(imgBuffer, {
      useTArray: true,
      maxResolutionInMP: 25,
      maxMemoryUsageInMB: 256,
    });
  } catch (err) {
    return { detected: false, reason: 'Unsupported or oversized image format (JPEG required)' };
  }

  const { width, height, data } = decoded;
  if (!width || !height || !data) {
    return { detected: false, reason: 'Corrupt image buffer' };
  }

  // Downsample to <= MAX_DIM so TensorFlow WASM uses < 5MB RAM even on Render Free Tier
  const scale = Math.min(1, MAX_DIM / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));

  const rgb = new Uint8Array(targetW * targetH * 3);
  for (let y = 0; y < targetH; y++) {
    const srcY = Math.min(height - 1, Math.floor(y / scale));
    for (let x = 0; x < targetW; x++) {
      const srcX = Math.min(width - 1, Math.floor(x / scale));
      const srcIdx = (srcY * width + srcX) * 4;
      const dstIdx = (y * targetW + x) * 3;
      rgb[dstIdx] = data[srcIdx];
      rgb[dstIdx + 1] = data[srcIdx + 1];
      rgb[dstIdx + 2] = data[srcIdx + 2];
    }
  }

  let tensor;
  try {
    tensor = faceapi.tf.tensor3d(rgb, [targetH, targetW, 3], 'int32');
    const det = await faceapi
      .detectSingleFace(
        tensor,
        new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.38 })
      )
      .withFaceLandmarks(true)
      .withFaceDescriptor();

    if (!det || !det.descriptor) {
      return { detected: false, reason: 'No human face detected in camera frame' };
    }

    return {
      detected: true,
      descriptor: Array.from(det.descriptor),
    };
  } finally {
    if (tensor) tensor.dispose();
  }
}

async function detectFacePresenceFromBase64(base64Input) {
  if (!base64Input || typeof base64Input !== 'string') {
    return { detected: false };
  }
  const stripped = base64Input.replace(/^data:image\/\w+;base64,/, '').trim();
  if (stripped.length < 40) {
    return { detected: false };
  }

  await ensureServerModelsLoaded();

  const imgBuffer = Buffer.from(stripped, 'base64');
  let decoded;
  try {
    decoded = jpeg.decode(imgBuffer, {
      useTArray: true,
      maxResolutionInMP: 12,
      maxMemoryUsageInMB: 128,
    });
  } catch {
    return { detected: false };
  }

  const { width, height, data } = decoded;
  if (!width || !height || !data) return { detected: false };

  const maxD = 240;
  const scale = Math.min(1, maxD / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const rgb = new Uint8Array(targetW * targetH * 3);
  for (let y = 0; y < targetH; y++) {
    const srcY = Math.min(height - 1, Math.floor(y / scale));
    for (let x = 0; x < targetW; x++) {
      const srcX = Math.min(width - 1, Math.floor(x / scale));
      const srcIdx = (srcY * width + srcX) * 4;
      const dstIdx = (y * targetW + x) * 3;
      rgb[dstIdx] = data[srcIdx];
      rgb[dstIdx + 1] = data[srcIdx + 1];
      rgb[dstIdx + 2] = data[srcIdx + 2];
    }
  }

  let tensor;
  try {
    tensor = faceapi.tf.tensor3d(rgb, [targetH, targetW, 3], 'int32');
    const det = await faceapi.detectSingleFace(
      tensor,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.4 })
    );
    return { detected: Boolean(det) };
  } finally {
    if (tensor) tensor.dispose();
  }
}

module.exports = {
  ensureServerModelsLoaded,
  extractDescriptorFromBase64,
  detectFacePresenceFromBase64,
};
