import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ScanLine, Loader2, ShieldCheck, ShieldX, Truck, MapPin } from 'lucide-react';
import { getBatchByCode, getProofs } from '@/lib/batches';
import { formatExpiry } from '@/lib/expiry';
import { errorMessage } from '@/lib/errors';
import StatusPill from '@/components/StatusPill';
import type { BatchHistory, Proof } from '@/lib/types';

export default function Verify() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('batch') ?? '');
  const [history, setHistory] = useState<BatchHistory | null>(null);
  const [proofs, setProofs] = useState<Proof[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = async (batchCode: string) => {
    if (!batchCode.trim()) return;
    setLoading(true);
    setError(null);
    setHistory(null);
    setProofs(null);
    try {
      const result = await getBatchByCode(batchCode);
      setHistory(result);
      setProofs(await getProofs(result.batch.id));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const batchParam = searchParams.get('batch');
    if (batchParam) void lookup(batchParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const expired = history ? new Date(history.batch.expiry_date) < new Date() : false;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <ScanLine className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Verify a medicine</h1>
          <p className="mt-1 text-sm text-slate-600">
            Scan the QR code on the pack or enter the batch code to see its full supply-chain
            history.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(code);
        }}
        className="glass-card flex flex-col gap-3 p-4 sm:flex-row"
      >
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="MC-PHA-8K2QZT"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm text-slate-900 outline-none transition-colors placeholder:font-sans placeholder:text-slate-400 focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
          Verify
        </button>
      </form>

      {error && (
        <p className="mt-6 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <div className="glass-card mt-6 flex flex-col items-center gap-4 p-8 text-center">
        <p className="text-sm text-slate-700">
          Don't know the batch code? Photograph the pack instead and the details are read for you.
        </p>
        <Link
          to="/scanner"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-cyan-500/25 transition-transform hover:scale-[1.02]"
        >
          <ScanLine className="h-6 w-6" />
          Scan Medicine
        </Link>
      </div>

      {history && (
        <div className="glass-card mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                {history.batch.medicine_name} · {history.batch.dosage}
              </h2>
              <p className="mt-0.5 font-mono text-xs text-slate-500">{history.batch.batch_code}</p>
            </div>
            <StatusPill status={expired ? 'expired' : 'valid'} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Manufacturer</p>
              <p className="mt-0.5 text-slate-900">{history.batch.manufacturer}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Currently at</p>
              <p className="mt-0.5 text-slate-900">{history.batch.current_holder}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Sheets</p>
              <p className="mt-0.5 text-slate-900">{history.batch.quantity.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Expiry</p>
              <p className="mt-0.5 text-slate-900">{formatExpiry(history.batch.expiry_date)}</p>
            </div>
          </div>

          <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            <Truck className="h-4 w-4" /> Chain of custody
          </h3>
          {history.transfers.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">
              Still with the manufacturer — no handoffs recorded yet.
            </p>
          ) : (
            <ol className="mt-3 space-y-3">
              {history.transfers.map((t) => (
                <li key={t.id} className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600" />
                  <div>
                    <p className="text-slate-900">
                      {t.from_party} → <span className="font-medium">{t.to_party}</span>
                    </p>
                    {t.note && <p className="text-xs text-slate-500">{t.note}</p>}
                    <p className="text-xs text-slate-500">{new Date(t.created_at).toLocaleString()}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {proofs !== null && proofs.length > 0 && (
            <>
              <h3 className="mt-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                <ShieldCheck className="h-4 w-4" /> Validation proofs
              </h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {proofs.map((p) => (
                  <li key={p.id}>
                    <a
                      href={p.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm transition-colors hover:bg-slate-50"
                    >
                      {p.mime_type.startsWith('image/') ? (
                        <img src={p.file_url} alt={p.title} className="h-10 w-10 rounded-lg object-cover" />
                      ) : (
                        <ShieldCheck className="h-5 w-5 shrink-0 text-teal-600" />
                      )}
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-900">{p.title}</span>
                        <span className="block truncate text-xs text-slate-500">{p.proof_type}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}

          {expired && (
            <p className="mt-6 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
              <ShieldX className="mt-0.5 h-4 w-4 shrink-0" />
              This batch has expired and should not be dispensed.
            </p>
          )}

          <Link
            to="/upload-proof"
            className="mt-6 inline-block text-sm font-medium text-cyan-600 hover:underline"
          >
            Add a validation proof for this batch
          </Link>
        </div>
      )}
    </div>
  );
}
