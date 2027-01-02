import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { getCurrentCoordinates } from '../utils/geolocation';
import '../styles/scifiFaceHud.css';

interface SciFiFaceScannerModalProps {
  open: boolean;
  mode: 'enroll' | 'verify';
  title?: string;
  subtitle?: string;
  onClose: () => void;
  onSuccess: (payload: { faceDescriptor: number[]; faceImageUrl: string }) => Promise<void> | void;
}

let modelsLoadedPromise: Promise<void> | null = null;

async function ensureFaceModelsLoaded() {
  if (!modelsLoadedPromise) {
    modelsLoadedPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri('/models'),
      faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
    ])
      .then(() => undefined)
      .catch((err) => {
        modelsLoadedPromise = null;
        throw err;
      });
  }
  return modelsLoadedPromise;
}

// Preload AI models in background on idle so modal opens with zero lag
if (typeof window !== 'undefined') {
  const preload = () => {
    void ensureFaceModelsLoaded().catch(() => undefined);
  };
  if (typeof (window as any).requestIdleCallback === 'function') {
    (window as any).requestIdleCallback(preload, { timeout: 2500 });
  } else {
    globalThis.setTimeout(preload, 1200);
  }
}

export const SciFiFaceScannerModal: React.FC<SciFiFaceScannerModalProps> = ({
  open,
  mode,
  title,
  subtitle,
  onClose,
  onSuccess,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const detectedRef = useRef(false);
  const submittingRef = useRef(false);
  const stableTicksRef = useRef(0);
  const autoTriedRef = useRef(false);
  const captureFnRef = useRef<(() => void) | null>(null);

  const [statusText, setStatusText] = useState('PREPARING CAMERA...');
  const [phase, setPhase] = useState<'loading' | 'scanning' | 'locked' | 'submitting' | 'error'>('loading');
  const [faceDetected, setFaceDetected] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    detectedRef.current = false;
    submittingRef.current = false;
    stableTicksRef.current = 0;
    autoTriedRef.current = false;

    // Pre-warm browser GPS cache in background while user aligns face -> 0ms GPS wait on punch!
    void getCurrentCoordinates().catch(() => undefined);

    const stopCamera = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };

    const start = async () => {
      try {
        setPhase('loading');
        setErrorMsg('');
        setFaceDetected(false);
        setStatusText('PREPARING FACE SCANNER...');
        await ensureFaceModelsLoaded();
        if (cancelled) return;

        setStatusText('OPENING CAMERA...');
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        if (cancelled) return;
        setPhase('scanning');
        setStatusText('ALIGN FACE INSIDE CIRCLE');

        // Smooth 180ms detector-only loop + auto-verify in verify mode once face is steady (~550ms)
        const detectTick = async () => {
          if (cancelled || !videoRef.current || !canvasRef.current || submittingRef.current) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;

          if (video.readyState >= 2) {
            try {
              const det = await faceapi.detectSingleFace(
                video,
                new faceapi.TinyFaceDetectorOptions({ inputSize: 128, scoreThreshold: 0.42 })
              );

              if (cancelled || submittingRef.current) return;

              const ctx = canvas.getContext('2d');
              if (ctx) {
                const w = video.videoWidth || 268;
                const h = video.videoHeight || 268;
                if (canvas.width !== w) canvas.width = w;
                if (canvas.height !== h) canvas.height = h;
                ctx.clearRect(0, 0, w, h);

                if (det) {
                  stableTicksRef.current += 1;
                  if (!detectedRef.current) {
                    detectedRef.current = true;
                    setFaceDetected(true);
                    setStatusText(
                      mode === 'verify' && !autoTriedRef.current
                        ? 'HOLD STILL • AUTO-VERIFYING...'
                        : 'FACE LOCKED • READY TO SCAN'
                    );
                  }
                  const { x, y, width, height } = det.box;
                  ctx.strokeStyle = '#10B981';
                  ctx.lineWidth = 2.5;
                  ctx.strokeRect(x, y, width, height);

                  // Auto-verify once face is steady for 3 frames (~540ms) so zero extra click needed!
                  if (mode === 'verify' && !autoTriedRef.current && stableTicksRef.current >= 3) {
                    autoTriedRef.current = true;
                    captureFnRef.current?.();
                    return;
                  }
                } else {
                  stableTicksRef.current = 0;
                  if (detectedRef.current) {
                    detectedRef.current = false;
                    setFaceDetected(false);
                    setStatusText('ALIGN FACE INSIDE CIRCLE');
                  }
                }
              }
            } catch {
              // ignore transient frame read errors
            }
          }

          if (!cancelled && !submittingRef.current) {
            timerRef.current = window.setTimeout(detectTick, 180);
          }
        };

        timerRef.current = window.setTimeout(detectTick, 120);
      } catch (err: any) {
        if (!cancelled) {
          setPhase('error');
          setErrorMsg(err?.message || 'Camera access denied or unavailable.');
          setStatusText('OPTICS OFFLINE');
        }
      }
    };

    start();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [open, mode]);

  const handleCaptureAndVerify = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (!videoRef.current || submittingRef.current || phase === 'loading') return;
    if (e?.currentTarget) {
      e.currentTarget.disabled = true;
    }
    submittingRef.current = true;
    setPhase('submitting');
    setErrorMsg('');
    setStatusText('EXTRACTING 128-D FACE SIGNATURE...');

    // Yield 1 animation frame so React paints disabled state + spinner before heavy AI runs
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    try {
      const video = videoRef.current;
      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 }))
        .withFaceLandmarks(true)
        .withFaceDescriptor();

      if (!detection) {
        submittingRef.current = false;
        setFaceDetected(false);
        setPhase('scanning');
        setErrorMsg('No clear face detected. Look directly at the camera in good lighting.');
        setStatusText('ALIGN FACE INSIDE CYBER RETICLE');
        return;
      }

      const snapCanvas = document.createElement('canvas');
      snapCanvas.width = 320;
      snapCanvas.height = 240;
      const ctx = snapCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);
      }
      const faceImageUrl = snapCanvas.toDataURL('image/jpeg', 0.78);
      const faceDescriptor = Array.from(detection.descriptor);

      setPhase('locked');
      setStatusText(mode === 'enroll' ? 'SAVING FACE ID...' : 'FACE VERIFIED • CLOCKING...');

      await onSuccess({ faceDescriptor, faceImageUrl });
    } catch (err: any) {
      setFaceDetected(false);
      setPhase('error');
      setErrorMsg(err?.message || err?.data?.message || 'Face verification failed. Please retry.');
      setStatusText('VERIFICATION REJECTED');
    } finally {
      submittingRef.current = false;
    }
  };
  captureFnRef.current = () => {
    void handleCaptureAndVerify();
  };

  if (!open) return null;

  const isBusy = phase === 'loading' || phase === 'submitting';
  const hudTone =
    phase === 'error' || (phase === 'scanning' && !faceDetected)
      ? 'unaligned'
      : phase === 'locked' || faceDetected
        ? 'locked'
        : '';

  return (
    <div className="scifi-hud-backdrop">
      <div className="scifi-hud-card p-4">
        <div className="scifi-grid-bg" />

        {/* Header */}
        <div className="d-flex align-items-center justify-content-between mb-3 position-relative">
          <div className="d-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #00F0FF, #2563EB)',
                color: '#030816',
              }}
            >
              <i className="bi bi-person-bounding-box fs-5 fw-bold"></i>
            </span>
            <div>
              <h6 className="fw-bold mb-0 text-white">
                {title || (mode === 'enroll' ? 'AI Face Biometric Enrollment' : 'AI Face Identity Verification')}
              </h6>
              <div className="small" style={{ color: '#94A3B8', fontSize: '11.5px' }}>
                {subtitle || 'Neural 128-D facial vector recognition'}
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={phase === 'submitting'}
            className="btn btn-sm rounded-circle text-white"
            style={{ background: 'rgba(255,255,255,0.1)', width: 32, height: 32 }}
            onClick={onClose}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        {/* Telemetry Status */}
        <div className="text-center mb-3 position-relative">
          <span
            className="scifi-telemetry-pill"
            style={
              hudTone === 'locked'
                ? { background: 'rgba(16, 185, 129, 0.16)', borderColor: '#10B981', color: '#6EE7B7' }
                : hudTone === 'unaligned'
                  ? { background: 'rgba(244, 63, 94, 0.16)', borderColor: '#F43F5E', color: '#FDA4AF' }
                  : undefined
            }
          >
            <i className={`bi ${faceDetected ? 'bi-check-circle-fill text-success' : 'bi-exclamation-circle-fill text-danger'} me-2`}></i>
            {statusText}
          </span>
        </div>

        {/* Circular Sci-Fi HUD Viewport */}
        <div className="position-relative d-flex justify-content-center my-2" style={{ padding: '12px 0' }}>
          <div className="position-relative" style={{ width: 268, height: 268 }}>
            <div className={`scifi-ring-outer ${hudTone}`} />
            <div className="scifi-ring-inner" />
            <div className={`scifi-viewport ${hudTone}`}>
              {phase === 'loading' && (
                <div className="scifi-skeleton-circle">
                  <span className="spinner-border text-info"></span>
                  <small className="text-info fw-semibold" style={{ fontSize: '11px', letterSpacing: '0.06em' }}>
                    WARMING OPTICS...
                  </small>
                </div>
              )}
              <video
                ref={videoRef}
                muted
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)',
                }}
              />
              <canvas
                ref={canvasRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)',
                  pointerEvents: 'none',
                }}
              />
              <div className={`scifi-laser-beam ${hudTone}`} />
              <div className={`scifi-bracket tl ${hudTone}`} />
              <div className={`scifi-bracket tr ${hudTone}`} />
              <div className={`scifi-bracket bl ${hudTone}`} />
              <div className={`scifi-bracket br ${hudTone}`} />
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div
            className="rounded-3 px-3 py-2 small mt-2 position-relative d-flex align-items-center gap-2"
            style={{
              background: 'rgba(244, 63, 94, 0.16)',
              border: '1px solid rgba(244, 63, 94, 0.45)',
              color: '#FDA4AF',
            }}
          >
            <i className="bi bi-exclamation-triangle-fill"></i>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Footer */}
        <div className="d-flex gap-2 mt-4 position-relative">
          <button
            type="button"
            disabled={phase === 'submitting'}
            className="btn rounded-3 px-3 py-2 fw-semibold"
            style={{
              background: 'rgba(255,255,255,0.08)',
              color: '#CBD5E1',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isBusy || !faceDetected}
            onClick={handleCaptureAndVerify}
            className="btn flex-grow-1 rounded-3 py-2 fw-bold d-flex align-items-center justify-content-center gap-2"
            style={{
              background: faceDetected && !isBusy
                ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                : 'linear-gradient(135deg, #1E293B 0%, #334155 100%)',
              color: faceDetected && !isBusy ? '#FFFFFF' : '#94A3B8',
              border: 'none',
            }}
          >
            {phase === 'submitting' ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                <span>Processing Biometrics...</span>
              </>
            ) : phase === 'loading' ? (
              <>
                <span className="spinner-border spinner-border-sm"></span>
                <span>Loading AI Models...</span>
              </>
            ) : !faceDetected ? (
              <>
                <i className="bi bi-exclamation-circle fs-5 text-danger"></i>
                <span>Position Face Inside Circle</span>
              </>
            ) : (
              <>
                <i className="bi bi-shield-check fs-5"></i>
                <span>
                  {mode === 'enroll'
                    ? 'Capture & Lock Face ID'
                    : errorMsg
                      ? 'Scan Face & Punch Again'
                      : 'Scan & Verify Face'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
