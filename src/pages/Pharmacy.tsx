import { useState } from 'react';
import { Pill, ScanLine, PackageCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { getBatchByCode, transferBatch } from '@/lib/batches';
import { formatExpiry, expiryStatus } from '@/lib/expiry';
import { errorMessage } from '@/lib/errors';
import StatusPill from '@/components/StatusPill';
import type { BatchHistory } from '@/lib/types';

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600';

export default function Pharmacy() {
  const [batchCode, setBatchCode] = useState('');
  const [pharmacyName, setPharmacyName] = useState('');
  const [checked, setChecked] = useState<BatchHistory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [received, setReceived] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [receiving, setReceiving] = useState(false);

  const check = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!batchCode.trim()) return;
    setChecking(true);
    setError(null);
    setReceived(null);
    setChecked(null);
    try {
      setChecked(await getBatchByCode(batchCode));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const receive = async () => {
    if (!checked) return;
    setReceiving(true);
    setError(null);
    try {
      await transferBatch({
        batch_code: checked.batch.batch_code,
        to_party: pharmacyName.trim(),
        note: 'Received at pharmacy',
      });
      setReceived('Batch received and recorded on the chain.');
      setChecked(null);
      setBatchCode('');
      setPharmacyName('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setReceiving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <Pill className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pharmacy portal</h1>
          <p className="mt-1 text-sm text-slate-600">
            Check an incoming batch, then record it as received stock.
          </p>
        </div>
      </div>

      <form onSubmit={check} className="glass-card space-y-5 p-6">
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

        {checked && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">
                  {checked.batch.medicine_name} · {checked.batch.dosage}
                </p>
                <p className="text-sm text-slate-600">
                  From {checked.batch.manufacturer} · currently at {checked.batch.current_holder} ·{' '}
                  {formatExpiry(checked.batch.expiry_date)}
                </p>
              </div>
              <StatusPill status={expiryStatus(checked.batch.expiry_date).status} />
            </div>
          </div>
        )}

        <div>
          <label className={labelClass}>Your pharmacy name</label>
          <input
            required
            value={pharmacyName}
            onChange={(e) => setPharmacyName(e.target.value)}
            placeholder="e.g. City Care Pharmacy"
            className={inputClass}
          />
        </div>

        {received && (
          <p className="flex items-start gap-2 rounded-xl border border-teal-300 bg-teal-50 p-3 text-sm text-teal-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            {received}
          </p>
        )}
        {error && (
          <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={checking}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-medium text-slate-900 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
            {checking ? 'Checking…' : 'Check batch'}
          </button>
          <button
            type="button"
            onClick={() => void receive()}
            disabled={!checked || receiving}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <PackageCheck className="h-4 w-4" />
            {receiving ? 'Recording…' : 'Receive batch'}
          </button>
        </div>
      </form>
    </div>
  );
}
