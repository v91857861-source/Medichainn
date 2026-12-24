import { useEffect, useRef, useState } from 'react';
import { createWorker } from 'tesseract.js';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  Camera,
  ImageUp,
  Loader2,
  Pencil,
  Save,
  CheckCircle2,
  RefreshCw,
  FileText,
  X,
  CameraOff,
} from 'lucide-react';
import { registerBatch } from '@/lib/batches';
import { errorMessage } from '@/lib/errors';
import type { Batch } from '@/lib/types';

export interface MedicineDetails {
  medicine_name: string;
  batch_number: string;
  manufacturer: string;
  manufacture_date: string;
  expiry_date: string;
  dosage: string;
}

const emptyDetails: MedicineDetails = {
  medicine_name: '',
  batch_number: '',
  manufacturer: '',
  manufacture_date: '',
  expiry_date: '',
  dosage: '',
};

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600';

const fieldLabels: Record<keyof MedicineDetails, string> = {
  medicine_name: 'Medicine name',
  batch_number: 'Batch number',
  manufacturer: 'Manufacturer name',
  manufacture_date: 'Manufacturing date',
  expiry_date: 'Expiry date',
  dosage: 'Dosage',
};

function normalizeDate(raw: string): string {
  const trimmed = raw.trim().replace(/^([A-Za-z]{3,9})[.\/\- ](\d{1,2})[.,]?[\/\- ]?(\d{2,4})$/, '$2 $1 $3');
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    if (y >= 2000 && y <= 2100) return `${y}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
  }
  const iso = trimmed.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (iso) {
    const y = Number(iso[1]);
    const m = Number(iso[2]);
    const d = Number(iso[3]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  const dmy = trimmed.match(/(\d{1,2})[-./](\d{1,2})[-./](\d{2,4})/);
  if (dmy) {
    let y = Number(dmy[3]);
    if (y < 100) y += 2000;
    const m = Number(dmy[2]);
    const d = Number(dmy[1]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  return '';
}

function extractDetails(text: string): MedicineDetails {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const details: MedicineDetails = { ...emptyDetails };

  const findValue = (patterns: RegExp[]): string => {
    for (const pattern of patterns) {
      for (const line of lines) {
        const match = line.match(pattern);
        if (match?.[1]) return match[1].replace(/[|_]/g, ' ').trim();
      }
    }
    return '';
  };

  details.medicine_name =
    findValue([/(?:medicine|drug|product|brand)\s*name\s*[:\-]?\s*(.+)/i]) ||
    lines.find((l) => /^[A-Z][A-Za-z]+(?:\s[A-Za-z]+){0,3}\s\d{1,4}\s?(?:mg|mcg|g|ml|IU)/i)?.replace(/\s\d.*/, '').trim() ||
    '';
  details.batch_number = findValue([
    /(?:batch|lot|b\.?no|batch\s*code)\s*[:.#\-]?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i,
  ]);
  details.manufacturer =
    findValue([
      /(?:manufactur(?:ed\s*(?:by|for)?)|mkt\.?|marketed\s*by|mfd\.?\s*by)\s*[:\-]?\s*(.+)/i,
      /^mfd\.?\s*[:\-]?\s*(.+)/i,
    ]) || '';
  details.manufacture_date = normalizeDate(
    findValue([/(?:m(?:anufactur(?:ed|ing))?[\s.]*d(?:ate)?|mfd|dom|mfg)\s*[:.\-]?\s*(.+)/i]) || '',
  );
  details.expiry_date = normalizeDate(
    findValue([/(?:exp(?:iry)?(?:[\s.]*date)?|use\s*before|best\s*before)\s*[:.\-]?\s*(.+)/i]) || '',
  );
  details.dosage =
    findValue([/(?:dosage|strength|composition)\s*[:\-]?\s*(.+)/i]) ||
    lines.find((l) => /\d{1,4}\s?(?:mg|mcg|g|ml|IU)\b/i.test(l))?.match(/\d{1,4}\s?(?:mg|mcg|g|ml|IU)\b[\w\s\/-]*/i)?.[0].trim() ||
    '';
  if (details.medicine_name.length > 60) details.medicine_name = details.medicine_name.slice(0, 60);
  return details;
}

function DetailField({
  field,
  value,
  onChange,
  type = 'text',
}: {
  field: keyof MedicineDetails;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className={labelClass}>{fieldLabels[field]}</label>
      <input
        type={type}
        required={field === 'medicine_name' || field === 'expiry_date'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field === 'manufacture_date' || field === 'expiry_date' ? 'YYYY-MM-DD' : ''}
        className={inputClass}
      />
    </div>
  );
}

export default function Scanner() {
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'scanning' | 'editing' | 'saving' | 'saved'>('idle');
  const [progress, setProgress] = useState(0);
  const [ocrText, setOcrText] = useState('');
  const [details, setDetails] = useState<MedicineDetails>(emptyDetails);
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [savedBatch, setSavedBatch] = useState<Batch | null>(null);
  const [cameraLive, setCameraLive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraLive(false);
  };

  useEffect(() => stopCamera, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraLive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError') {
        setCameraError(
          'Camera access was blocked. Allow camera access in your browser settings (tap the lock/camera icon in the address bar), or use the mobile camera option below.',
        );
      } else if (name === 'NotFoundError') {
        setCameraError('No camera was found on this device. Use "Upload Photo" instead.');
      } else {
        setCameraError('Could not open the camera. You can still capture with the mobile camera option or upload a photo.');
      }
      cameraInputRef.current?.click();
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        stopCamera();
        handleFile(new File([blob], `scan-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.95,
    );
  };

  const handleFile = (file: File | null | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (photo of the medicine pack).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image is too large. Maximum size is 10 MB.');
      return;
    }
    setError(null);
    setStatus('idle');
    setSavedBatch(null);
    setDetails(emptyDetails);
    setOcrText('');
    setImageFile(file);
    setImage(URL.createObjectURL(file));
  };

  const runScan = async () => {
    if (!imageFile) return;
    setStatus('scanning');
    setProgress(0);
    setError(null);
    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') setProgress(Math.round(m.progress * 100));
        },
      });
      const { data } = await worker.recognize(imageFile);
      await worker.terminate();
      const text = data.text ?? '';
      setOcrText(text);
      setDetails(extractDetails(text));
      setStatus('editing');
      if (!text.trim()) {
        setError('No readable text found in the image. Try a sharper, well-lit photo of the pack.');
      }
    } catch {
      setOcrText('');
      setDetails(emptyDetails);
      setStatus('editing');
      setError(
        'Could not run text recognition. Check your internet connection and try again, or enter the details manually below.',
      );
    }
  };

  const save = async () => {
    if (!details.medicine_name.trim() || !details.expiry_date) return;
    setStatus('saving');
    setError(null);
    try {
      const batch = await registerBatch({
        medicine_name: details.medicine_name.trim(),
        dosage: details.dosage.trim() || 'Not specified',
        manufacturer: details.manufacturer.trim() || 'Unknown manufacturer',
        manufacture_date: details.manufacture_date || new Date().toISOString().slice(0, 10),
        expiry_date: details.expiry_date,
        quantity: Number(quantity) || 1,
      });
      setSavedBatch(batch);
      setStatus('saved');
    } catch (err) {
      setStatus('editing');
      setError(errorMessage(err));
    }
  };

  const reset = () => {
    stopCamera();
    setImage(null);
    setImageFile(null);
    setDetails(emptyDetails);
    setOcrText('');
    setQuantity('');
    setStatus('idle');
    setError(null);
    setSavedBatch(null);
    setProgress(0);
    if (cameraInputRef.current) cameraInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const setField = (field: keyof MedicineDetails) => (value: string) =>
    setDetails((d) => ({ ...d, [field]: value }));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <ScanLine className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Medicine Scanner</h1>
          <p className="mt-1 text-sm text-slate-600">
            Capture or upload a photo of a medicine pack — the details are read from the image,
            then you confirm and save.
          </p>
        </div>
      </div>

      <div className="glass-card space-y-5 p-6">
        {cameraLive ? (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-black">
              <video ref={videoRef} playsInline muted className="mx-auto block max-h-[60vh] w-auto" />
              <div className="pointer-events-none absolute inset-8 rounded-xl border-2 border-cyan-400/80" />
            </div>
            <div className="flex gap-3">
              <button
                onClick={captureFrame}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90"
              >
                <Camera className="h-5 w-5" />
                Capture Photo
              </button>
              <button
                onClick={() => {
                  stopCamera();
                  cameraInputRef.current?.click();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-900 transition-colors hover:bg-slate-50"
              >
                <ImageUp className="h-5 w-5" />
                Mobile Camera
              </button>
              <button
                onClick={stopCamera}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-medium text-slate-900 transition-colors hover:bg-slate-50"
              >
                <X className="h-5 w-5" />
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => void startCamera()}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90"
            >
              <Camera className="h-5 w-5" />
              Take Photo
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-900 transition-colors hover:bg-slate-50"
            >
              <ImageUp className="h-5 w-5" />
              Upload Photo
            </button>
          </div>
        )}

        {cameraError && (
          <p className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            <CameraOff className="mt-0.5 h-4 w-4 shrink-0" />
            {cameraError}
          </p>
        )}

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {image && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img src={image} alt="Medicine pack preview" className="mx-auto max-h-80 w-auto object-contain" />
              {status === 'scanning' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/80 backdrop-blur-sm">
                  <Loader2 className="h-7 w-7 animate-spin text-cyan-600" />
                  <p className="text-sm font-medium text-cyan-700">Reading text from image… {progress}%</p>
                  <div className="h-1.5 w-40 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {status === 'idle' && (
              <button
                onClick={() => void runScan()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90"
              >
                <ScanLine className="h-5 w-5" />
                Scan Medicine
              </button>
            )}

            {(status === 'editing' || status === 'saving' || status === 'saved') && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-700">
                    <FileText className="h-4 w-4 text-cyan-600" /> Extracted details
                  </h3>
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Pencil className="h-3 w-3" /> Edit before saving
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <DetailField field="medicine_name" value={details.medicine_name} onChange={setField('medicine_name')} />
                  <DetailField field="batch_number" value={details.batch_number} onChange={setField('batch_number')} />
                  <DetailField field="manufacturer" value={details.manufacturer} onChange={setField('manufacturer')} />
                  <DetailField field="dosage" value={details.dosage} onChange={setField('dosage')} />
                  <DetailField field="manufacture_date" type="date" value={details.manufacture_date} onChange={setField('manufacture_date')} />
                  <DetailField field="expiry_date" type="date" value={details.expiry_date} onChange={setField('expiry_date')} />
                  <div>
                    <label className={labelClass}>Quantity (tablet sheets)</label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="1000"
                      className={inputClass}
                    />
                  </div>
                </div>
                {ocrText.trim() && (
                  <details className="rounded-xl border border-slate-200 bg-white p-3">
                    <summary className="cursor-pointer text-xs font-medium uppercase tracking-wide text-slate-500">
                      View raw scanned text
                    </summary>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-xs text-slate-600">{ocrText}</pre>
                  </details>
                )}
                {status !== 'saved' && (
                  <button
                    onClick={() => void save()}
                    disabled={status === 'saving' || !details.medicine_name.trim() || !details.expiry_date}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {status === 'saving' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Save className="h-5 w-5" />
                    )}
                    {status === 'saving' ? 'Saving…' : 'Save Medicine'}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>
        )}

        {status === 'saved' && savedBatch && (
          <div className="space-y-3 rounded-xl border border-teal-300 bg-teal-50 p-4 text-sm text-teal-900">
            <p className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-5 w-5 text-teal-600" />
              Medicine saved to the chain as batch {savedBatch.batch_code}.
            </p>
            <p className="text-teal-800">
              You can now hand it off in the{' '}
              <Link to="/distributor" className="font-medium underline">
                distributor portal
              </Link>{' '}
              or view it on the{' '}
              <Link to="/dashboard" className="font-medium underline">
                dashboard
              </Link>
              .
            </p>
            <button
              onClick={reset}
              className="flex items-center gap-2 rounded-lg border border-teal-300 bg-white px-4 py-2 font-medium text-teal-800 transition-colors hover:bg-teal-50"
            >
              <RefreshCw className="h-4 w-4" />
              Scan another medicine
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
