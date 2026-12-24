import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FileText,
  Paperclip,
  Trash2,
  UploadCloud,
  Loader2,
  FileCheck2,
  X,
  ImageUp,
} from 'lucide-react';
import { getBatches, getProofs, uploadProof, deleteProof } from '@/lib/batches';
import { errorMessage } from '@/lib/errors';
import type { Batch, Proof, ProofType } from '@/lib/types';

const proofTypes: { value: ProofType; label: string; icon: typeof Camera; hint: string }[] = [
  { value: 'photo', label: 'Photo', icon: Camera, hint: 'Take a photo or upload an image' },
  { value: 'document', label: 'Document', icon: FileText, hint: 'PDF, Word, Excel, PowerPoint, text' },
  { value: 'file', label: 'Other file', icon: Paperclip, hint: 'Any other file type' },
];

const acceptMap: Record<ProofType, string> = {
  photo: 'image/*',
  document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv',
  file: '',
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600';

function ProofRow({ proof }: { proof: Proof }) {
  const [removing, setRemoving] = useState(false);

  const handleDelete = async () => {
    setRemoving(true);
    try {
      await deleteProof(proof);
    } catch (err) {
      alert(errorMessage(err));
    } finally {
      setRemoving(false);
    }
  };

  const isImage = proof.mime_type.startsWith('image/');
  return (
    <li className="glass-card flex flex-wrap items-center gap-4 p-4">
      {isImage ? (
        <img
          src={proof.file_url}
          alt={proof.title}
          className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
        />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-cyan-600">
          {proof.proof_type === 'document' ? (
            <FileText className="h-6 w-6" />
          ) : (
            <Paperclip className="h-6 w-6" />
          )}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-900">{proof.title}</p>
        <p className="truncate text-xs text-slate-500">
          {proof.file_name} · {formatSize(proof.file_size)} · {proof.proof_type}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <a
          href={proof.file_url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50"
        >
          View
        </a>
        <button
          onClick={handleDelete}
          disabled={removing}
          className="flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-40"
        >
          {removing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          Remove
        </button>
      </div>
    </li>
  );
}

export default function ProofUploader() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [batchId, setBatchId] = useState('');
  const [proofType, setProofType] = useState<ProofType>('photo');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [proofs, setProofs] = useState<Proof[] | null>(null);
  const [cameraLive, setCameraLive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const cameraRollInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const anyInputRef = useRef<HTMLInputElement>(null);

  const loadBatches = async () => {
    try {
      const list = await getBatches();
      setBatches(list);
      if (list.length > 0 && !batchId) setBatchId(list[0].id);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  useEffect(() => {
    void loadBatches();
    const stream = streamRef.current;
    return () => stream?.getTracks().forEach((track) => track.stop());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraLive(false);
  };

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
          'Camera access was blocked. Allow camera access in your browser settings (tap the lock/camera icon in the address bar), or use the mobile camera option.',
        );
      } else if (name === 'NotFoundError') {
        setCameraError('No camera was found on this device. Use the mobile camera or upload option instead.');
      } else {
        setCameraError('Could not open the camera. Use the mobile camera option or upload a file instead.');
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
        setFile(new File([blob], `proof-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      0.95,
    );
  };

  const loadProofs = async (id: string) => {
    setProofs(null);
    try {
      setProofs(await getProofs(id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const selectedBatch = batches?.find((b) => b.id === batchId);
  const activeType = proofTypes.find((t) => t.value === proofType)!;

  const handleUpload = async () => {
    if (!selectedBatch || !file) return;
    setUploading(true);
    setError(null);
    setSuccess(null);
    try {
      await uploadProof(selectedBatch.id, selectedBatch.batch_code, file, title, proofType);
      setSuccess(`Proof added to ${selectedBatch.medicine_name} (${selectedBatch.batch_code}).`);
      setTitle('');
      setFile(null);
      cameraInputRef.current!.value = '';
      cameraRollInputRef.current!.value = '';
      docInputRef.current!.value = '';
      anyInputRef.current!.value = '';
      await loadProofs(batchId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const pickFile = (input: React.RefObject<HTMLInputElement>) => input.current?.click();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <UploadCloud className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Validation proof</h1>
          <p className="mt-1 text-sm text-slate-600">
            Attach a photo, document, or other file as proof of a batch's quality validation.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleUpload();
        }}
        className="glass-card grid gap-5 p-6"
      >
        <div>
          <label className={labelClass}>Batch</label>
          <select
            required
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              void loadProofs(e.target.value);
            }}
            className={inputClass}
          >
            <option value="" disabled>
              {batches ? 'Select a batch…' : 'Loading batches…'}
            </option>
            {batches?.map((b) => (
              <option key={b.id} value={b.id}>
                {b.batch_code} — {b.medicine_name} {b.dosage}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>Proof type</label>
          <div className="grid grid-cols-3 gap-3">
            {proofTypes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setProofType(value);
                  setFile(null);
                  stopCamera();
                  cameraInputRef.current!.value = '';
                  cameraRollInputRef.current!.value = '';
                  docInputRef.current!.value = '';
                  anyInputRef.current!.value = '';
                }}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-sm transition-colors ${
                  proofType === value
                    ? 'border-cyan-500 bg-cyan-50 text-cyan-700'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              proofType === 'photo'
                ? 'e.g. Blister pack inspection photo'
                : 'e.g. Lab quality certificate'
            }
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Attach file</label>
          {cameraLive ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-slate-300 bg-black">
                <video ref={videoRef} playsInline muted className="mx-auto block max-h-[60vh] w-auto" />
                <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-cyan-400/80" />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={captureFrame}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90"
                >
                  <Camera className="h-5 w-5" />
                  Capture Photo
                </button>
                <button
                  type="button"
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
                  type="button"
                  onClick={stopCamera}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-medium text-slate-900 transition-colors hover:bg-slate-50"
                >
                  <X className="h-5 w-5" />
                  Close
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              {proofType === 'photo' ? (
                <>
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-6 text-sm text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    <Camera className="h-6 w-6 text-cyan-600" />
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => pickFile(cameraRollInputRef)}
                    className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-6 text-sm text-slate-900 transition-colors hover:bg-slate-50"
                  >
                    <ImageUp className="h-6 w-6 text-cyan-600" />
                    Upload Photo
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => pickFile(proofType === 'document' ? docInputRef : anyInputRef)}
                  className="flex flex-1 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-sm text-slate-600 transition-colors hover:border-cyan-500 hover:text-cyan-700"
                >
                  <UploadCloud className="h-7 w-7 text-cyan-600" />
                  <span>
                    {proofType === 'document'
                      ? 'Choose a document (PDF, Word, Excel, text…)'
                      : 'Choose any file'}
                  </span>
                  <span className="text-xs text-slate-500">Up to 10 MB</span>
                </button>
              )}
            </div>
          )}
          <p className="mt-2 text-xs text-slate-500">{activeType.hint}</p>
          {file && (
            <p className="mt-2 flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm text-cyan-800">
              <FileCheck2 className="h-4 w-4 shrink-0" />
              Selected: {file.name}
            </p>
          )}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <input
            ref={cameraRollInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <input
            ref={docInputRef}
            type="file"
            accept={acceptMap.document}
            hidden
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <input
            ref={anyInputRef}
            type="file"
            hidden
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        {success && (
          <p className="flex items-start gap-2 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm text-teal-800">
            <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0" />
            {success}
          </p>
        )}
        {error && (
          <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!selectedBatch || !file || uploading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {uploading ? 'Uploading…' : 'Attach proof to batch'}
        </button>
      </form>

      {selectedBatch && (
        <div className="mt-8">
          <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-900">
            Proofs on {selectedBatch.batch_code}
          </h2>
          {proofs === null ? (
            <div className="flex justify-center py-8 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : proofs.length === 0 ? (
            <div className="glass-card p-6 text-center text-sm text-slate-600">
              No validation proofs attached to this batch yet.
            </div>
          ) : (
            <ul className="space-y-3">
              {proofs.map((p) => (
                <ProofRow key={p.id} proof={p} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
