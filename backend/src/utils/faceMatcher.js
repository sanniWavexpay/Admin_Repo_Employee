/**
 * Compute Euclidean distance between two face descriptor vectors.
 */
function computeEuclideanDistance(descA, descB) {
  if (!Array.isArray(descA) || !Array.isArray(descB) || descA.length === 0 || descA.length !== descB.length) {
    return Infinity;
  }
  let sum = 0;
  for (let i = 0; i < descA.length; i++) {
    const diff = Number(descA[i]) - Number(descB[i]);
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Verify whether a live face descriptor matches an enrolled descriptor.
 */
function verifyFaceDescriptor(enrolledDescriptor, liveDescriptor, threshold = 0.52) {
  const distance = computeEuclideanDistance(enrolledDescriptor, liveDescriptor);
  if (!Number.isFinite(distance)) {
    return { matched: false, distance: null, confidencePct: 0 };
  }
  const matched = distance <= threshold;
  // Convert Euclidean distance (0.0 = 100%, 0.6 = ~40%) into a clear percentage
  const confidencePct = Math.max(0, Math.min(99.9, Number(((1 - Math.min(distance, 1.0)) * 100).toFixed(1))));
  return { matched, distance: Number(distance.toFixed(4)), confidencePct };
}

module.exports = {
  computeEuclideanDistance,
  verifyFaceDescriptor,
};

