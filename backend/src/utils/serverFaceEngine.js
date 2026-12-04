const path = require('path');
const util = require('util');
if (typeof globalThis.TextEncoder === 'undefined') globalThis.TextEncoder = util.TextEncoder;
if (typeof globalThis.TextDecoder === 'undefined') globalThis.TextDecoder = util.TextDecoder;
const faceapi = require('@vladmandic/face-api/dist/face-api.node-wasm.js');
const jpeg = require('jpeg-js');

const MODELS_DIR = path.join(__dirname, '..', '..', 'models');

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
 * Decode a base64 JPEG (with or without data URL prefix) and extract a 128-D face descriptor.
 * Returns { detected: false } if no human face is found, or { detected: true, descriptor: number[] }.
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
    decoded = jpeg.decode(imgBuffer, { useTArray: true });
  } catch (err) {
    return { detected: false, reason: 'Unsupported image format (JPEG required)' };
  }

  const { width, height, data } = decoded;
  if (!width || !height || !data) {
    return { detected: false, reason: 'Corrupt image buffer' };
  }

  // Convert RGBA (4 channels) -> RGB (3 channels) Uint8Array for tf.tensor3d
  const pixelCount = width * height;
  const rgb = new Uint8Array(pixelCount * 3);
  for (let i = 0, j = 0; i < pixelCount; i++, j += 4) {
    rgb[i * 3] = data[j];
    rgb[i * 3 + 1] = data[j + 1];
    rgb[i * 3 + 2] = data[j + 2];
  }

  let tensor;
  try {
    tensor = faceapi.tf.tensor3d(rgb, [height, width, 3], 'int32');
    const det = await faceapi
      .detectSingleFace(
        tensor,
        new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 })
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

module.exports = {
  ensureServerModelsLoaded,
  extractDescriptorFromBase64,
};
