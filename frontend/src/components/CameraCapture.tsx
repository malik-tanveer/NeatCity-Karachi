import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw, Video, X } from 'lucide-react';

type CameraCaptureProps = {
  preview?: string;
  onCapture: (file: File) => void;
  onClear?: () => void;
  maxSizeBytes?: number;
  disabled?: boolean;
};

export function CameraCapture({ preview, onCapture, onClear, maxSizeBytes = 4 * 1024 * 1024, disabled = false }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOpen(false);
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOpen]);

  const openCamera = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Live camera needs a secure connection (HTTPS) and a browser with camera support.');
      return;
    }
    setBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 }, height: { ideal: 1200 } },
        audio: false,
      });
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setCameraOpen(true);
    } catch (cause) {
      const issue = cause as { name?: string };
      setError(issue.name === 'NotAllowedError'
        ? 'Camera permission was blocked. Allow camera access in your browser settings, then try again.'
        : issue.name === 'NotFoundError'
          ? 'No camera was found on this device.'
          : 'The camera could not start. Check that no other app is using it and try again.');
    } finally {
      setBusy(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError('Camera is still starting. Wait a moment and try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      setError('This browser could not prepare the camera photo.');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setError('The camera photo could not be captured. Try again.');
        return;
      }
      if (blob.size > maxSizeBytes) {
        setError(`Camera photo is too large. Move closer or use better lighting (limit ${Math.round(maxSizeBytes / 1024 / 1024)} MB).`);
        return;
      }
      const file = new File([blob], `neatcity-camera-${Date.now()}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
      stopCamera();
      setError('');
      onCapture(file);
    }, 'image/jpeg', 0.88);
  };

  return (
    <div className="w-full">
      {cameraOpen ? (
        <div className="flex w-full flex-col items-center gap-3">
          <video ref={videoRef} autoPlay muted playsInline className="max-h-64 w-full rounded-xl bg-black object-cover" aria-label="Live camera preview" />
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="nc-btn-primary py-2 text-xs" onClick={capture} disabled={disabled}><Camera className="h-4 w-4" /> Capture photo</button>
            <button type="button" className="nc-btn-outline py-2 text-xs" onClick={stopCamera}><X className="h-4 w-4" /> Cancel</button>
          </div>
        </div>
      ) : preview ? (
        <div className="flex flex-col items-center gap-3">
          <img src={preview} alt="Camera photo preview" className="max-h-56 rounded-xl object-contain shadow-lg" />
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="nc-btn-outline py-2 text-xs" onClick={openCamera} disabled={busy || disabled}>
              <RotateCcw className="h-4 w-4" /> Retake photo
            </button>
            {onClear && <button type="button" className="nc-btn-outline py-2 text-xs" onClick={onClear} disabled={disabled}><X className="h-4 w-4" /> Remove photo</button>}
          </div>
        </div>
      ) : (
        <button type="button" className="nc-btn-primary px-4 py-2.5 text-xs" onClick={openCamera} disabled={busy || disabled}>
          <Video className="h-4 w-4" /> {busy ? 'Starting camera…' : 'Open camera'}
        </button>
      )}
      {error && <p role="alert" className="mt-3 text-xs font-medium text-rose-700">{error}</p>}
      <p aria-live="polite" className="sr-only">{cameraOpen ? 'Live camera is ready.' : preview ? 'Camera photo captured.' : ''}</p>
    </div>
  );
}
