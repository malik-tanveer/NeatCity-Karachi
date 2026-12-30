import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  ScanSearch,
} from 'lucide-react';
import { api } from './lib/api';
import { CameraCapture } from './components/CameraCapture';

type RecyclingClass =
  | 'Recyclable'
  | 'Non-Recyclable'
  | 'Conditionally Recyclable';

type WasteItem = {
  waste_name: string;
  category: string;
  material_type: string;
  recyclable: boolean;
  recycling_classification: RecyclingClass;
  disposal_guidance: string;
  condition: string;
  confidence: number;
};

type WasteAnalysis = {
  image_status: 'waste_detected' | 'no_waste_detected';
  items: WasteItem[];
  summary: string;
  model_version?: string;
};

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maximumFileSize = 4 * 1024 * 1024;

export function DetectionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState<WasteAnalysis | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (next: File | undefined) => {
    setError('');
    setResult(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!acceptedTypes.includes(next.type)) {
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (next.size > maximumFileSize) {
      setError('Image must be 4 MB or smaller.');
      return;
    }
    setFile(next);
  };

  const analyze = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await api.post('/ai/analyze', form, { timeout: 70000 });
      setResult(response.data.data as WasteAnalysis);
    } catch (e) {
      const issue = e as {
        response?: {
          data?: { error?: { message?: string }; detail?: string };
        };
        message?: string;
      };
      setError(
        issue.response?.data?.error?.message ||
          issue.response?.data?.detail ||
          issue.message ||
          'Could not analyze this image.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="detection-page">
      <header className="detection-header">
        <div>
          <div className="eyebrow">WASTE DETECTION · RECYCLING GUIDANCE</div>
          <h1>Understand what's in the image.</h1>
          <p>
            Upload a clear photo to identify visible waste and receive general
            disposal guidance. Results come from the connected Gemini model and
            are suggestions for human review.
          </p>
        </div>
        <span className="detection-model"><span /> Gemini image analysis</span>
      </header>

      <div className="detection-layout">
        <section className="panel detection-upload">
          <div className="panel-heading">
            <div>
              <h2>Take a waste photo</h2>
              <p>Use your camera · JPEG, PNG, or WebP · up to 4 MB</p>
            </div>
            <ImagePlus size={19} />
          </div>

          <div className="detection-drop">
            <CameraCapture preview={preview || undefined} onCapture={choose} onClear={() => choose(undefined)} maxSizeBytes={maximumFileSize} />
            <small className="mt-3 block">Clear lighting and a close view help the model inspect visible items.</small>
          </div>

          {file && (
            <div className="detection-file">
              <span>{file.name}</span>
              <small>{(file.size / 1024).toFixed(0)} KB</small>
            </div>
          )}
          {error && <div className="detection-error">{error}</div>}
          <button
            className="button button-green detection-submit"
            disabled={!file || busy}
            onClick={() => void analyze()}
          >
            {busy ? (
              <><LoaderCircle className="detection-spin" size={16} /> Analyzing image…</>
            ) : (
              <><ScanSearch size={16} /> Analyze image <ArrowRight size={15} /></>
            )}
          </button>
          <p className="detection-privacy">
            The image is sent to the configured AI service for this request.
            NeatCity does not store it through this tool.
          </p>
        </section>

        <section className="panel detection-result">
          <div className="panel-heading">
            <div>
              <h2>Detection results</h2>
              <p>
                {result?.model_version
                  ? `Model: ${result.model_version}`
                  : 'A result appears here after analysis.'}
              </p>
            </div>
            {result && (
              <button
                className="icon-button"
                onClick={() => { setResult(null); setError(''); }}
                title="Clear results"
              >
                <RefreshCw size={15} />
              </button>
            )}
          </div>

          {busy ? (
            <div className="detection-wait">
              <LoaderCircle className="detection-spin" size={23} />
              <b>Inspecting the uploaded image</b>
              <span>Waiting for the configured response…</span>
            </div>
          ) : !result ? (
            <div className="detection-empty">
              <ScanSearch size={24} />
              <b>No analysis yet</b>
              <span>Choose an image and run detection to see the model response.</span>
            </div>
          ) : (
            <>
              <div className={`detection-summary ${result.image_status === 'no_waste_detected' ? 'summary-muted' : ''}`}>
                <CheckCircle2 size={17} />
                <span>
                  <b>{result.image_status === 'waste_detected' ? 'Waste detected' : 'No recognizable waste detected'}</b>
                  <small>{result.summary}</small>
                </span>
              </div>
              <div className="detection-items">
                {result.items.map((item, index) => (
                  <article className="detection-item" key={`${item.waste_name}-${index}`}>
                    <div className="detection-item-top">
                      <div>
                        <span className="detection-item-label">DETECTED ITEM {String(index + 1).padStart(2, '0')}</span>
                        <h3>{item.waste_name}</h3>
                      </div>
                      <span className={`recycle-badge ${item.recycling_classification === 'Recyclable' ? 'recycle-yes' : item.recycling_classification === 'Non-Recyclable' ? 'recycle-no' : 'recycle-maybe'}`}>
                        {item.recycling_classification}
                      </span>
                    </div>
                    <div className="detection-meta">
                      <span><small>Material</small><b>{item.material_type}</b></span>
                      <span><small>Category</small><b>{item.category.replace(/_/g, ' ')}</b></span>
                      <span><small>Condition</small><b>{item.condition}</b></span>
                      <span><small>Model confidence</small><b>{Math.round(item.confidence * 100)}%</b></span>
                    </div>
                    <div className="disposal-guidance">
                      <b>Disposal guidance</b>
                      <p>{item.disposal_guidance}</p>
                    </div>
                  </article>
                ))}
              </div>
              <p className="detection-caveat">
                Recycling acceptance depends on local collection rules and item
                condition. Treat this as AI-assisted guidance, not an official municipal decision.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
