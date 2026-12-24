import { useEffect, useState } from 'react';
import { Truck, CheckCircle2, Send, Loader2 } from 'lucide-react';
import { getBatches, transferBatch } from '@/lib/batches';
import { expiryStatus } from '@/lib/expiry';
import { errorMessage } from '@/lib/errors';
import StatusPill from '@/components/StatusPill';
import type { Batch } from '@/lib/types';

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600';

export default function Distributor() {
  const [batchCode, setBatchCode] = useState('');
  const [toParty, setToParty] = useState('');
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [batches, setBatches] = useState<Batch[] | null>(null);

  const refresh = async () => {
    try {
      setBatches(await getBatches());
    } catch {
      setBatches([]);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const batch = await transferBatch({ batch_code: batchCode, to_party: toParty.trim(), note: note.trim() });
      setMessage(`Custody of ${batch.medicine_name} (${batch.batch_code}) transferred to ${batch.current_holder}.`);
      setBatchCode('');
      setToParty('');
      setNote('');
      void refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <Truck className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Distributor portal</h1>
          <p className="mt-1 text-sm text-slate-600">
            Record shipment handoffs so every batch carries a verifiable trail.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="glass-card space-y-5 p-6">
        <div>
          <label className={labelClass}>Batch code</label>
          <input
            required
            value={batchCode}
            onChange={(e) => setBatchCode(e.target.value.toUpperCase())}
            placeholder="MC-PHA-8K2QZT"
            className={`${inputClass} font-mono`}
          />
        </div>
        <div>
          <label className={labelClass}>Transfer custody to</label>
          <input
            required
            value={toParty}
            onChange={(e) => setToParty(e.target.value)}
            placeholder="e.g. City Care Pharmacy"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Shipment note (optional)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Cold-chain shipment, 4°C maintained"
            className={inputClass}
          />
        </div>
        {message && (
          <p className="flex items-start gap-2 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm text-teal-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            {message}
          </p>
        )}
        {error && (
          <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Recording…' : 'Record transfer'}
        </button>
      </form>

      <div className="mt-8">
        <button
          onClick={() => void refresh()}
          className="flex items-center gap-1.5 text-sm font-medium text-cyan-600 hover:underline"
        >
          <Loader2 className={`h-4 w-4 ${batches === null ? 'animate-spin' : 'hidden'}`} />
          {batches === null ? 'Loading batches…' : 'Refresh list'}
        </button>
        {batches !== null && (
          <ul className="mt-4 space-y-3">
            {batches.length === 0 && (
              <li className="glass-card p-4 text-sm text-slate-600">No batches registered yet.</li>
            )}
            {batches.slice(0, 10).map((b) => (
              <li
                key={b.id}
                className="glass-card flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-medium text-slate-900">{b.medicine_name}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {b.batch_code} · now at {b.current_holder}
                  </p>
                </div>
                <StatusPill status={expiryStatus(b.expiry_date).status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
