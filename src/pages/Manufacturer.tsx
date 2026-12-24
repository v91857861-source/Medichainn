import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Building2, CalendarDays, PackagePlus, CheckCircle2, Download } from 'lucide-react';
import { registerBatch } from '@/lib/batches';
import { errorMessage } from '@/lib/errors';
import type { Batch } from '@/lib/types';

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-cyan-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-600';

export default function Manufacturer() {
  const [form, setForm] = useState({
    medicine_name: '',
    dosage: '',
    manufacturer: '',
    manufacture_date: new Date().toISOString().slice(0, 10),
    expiry_date: '',
    quantity: '',
  });
  const [registered, setRegistered] = useState<Batch | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const batch = await registerBatch({
        medicine_name: form.medicine_name.trim(),
        dosage: form.dosage.trim(),
        manufacturer: form.manufacturer.trim(),
        manufacture_date: form.manufacture_date,
        expiry_date: form.expiry_date,
        quantity: Number(form.quantity),
      });
      setRegistered(batch);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const downloadQr = () => {
    if (!registered) return;
    const svg = document.querySelector('#qr-label svg');
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `medichain-${registered.batch_code}.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
          <Building2 className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manufacturer portal</h1>
          <p className="mt-1 text-sm text-slate-600">
            Register a new medicine batch and generate its QR label.
          </p>
        </div>
      </div>

      {registered ? (
        <div className="glass-card p-8">
          <h2 className="mb-6 flex items-center gap-2 font-semibold text-slate-900">
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
            Batch registered on the chain
          </h2>
          <div className="grid gap-8 sm:grid-cols-2">
            <div id="qr-label" className="flex flex-col items-center gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
                <QRCodeSVG
                  value={`${window.location.origin}/?batch=${encodeURIComponent(registered.batch_code)}`}
                  size={180}
                  level="M"
                />
              </div>
              <code className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-sm text-cyan-700">
                {registered.batch_code}
              </code>
              <button
                onClick={downloadQr}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download QR label
                </span>
              </button>
            </div>
            <dl className="space-y-3 self-center text-sm">
              {[
                ['Medicine', registered.medicine_name],
                ['Dosage', registered.dosage],
                ['Quantity', `${registered.quantity.toLocaleString()} sheets`],
                ['Expiry', registered.expiry_date],
              ].map(([key, value]) => (
                <div key={key} className="flex justify-between gap-4">
                  <dt className="text-slate-500">{key}</dt>
                  <dd className="text-right font-medium text-slate-900">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                <dt className="text-slate-500">Next step</dt>
                <dd className="text-right">
                  <Link to="/distributor" className="font-medium text-cyan-600 hover:underline">
                    Hand off in the distributor portal
                  </Link>
                </dd>
              </div>
            </dl>
          </div>
          <button
            onClick={() => setRegistered(null)}
            className="mt-8 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Register another batch
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="glass-card grid gap-5 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Medicine name</label>
            <input required value={form.medicine_name} onChange={set('medicine_name')} placeholder="Paracetamol" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Dosage</label>
            <input required value={form.dosage} onChange={set('dosage')} placeholder="500 mg tablets" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Manufacturer</label>
            <input required value={form.manufacturer} onChange={set('manufacturer')} placeholder="Pharma Labs Ltd" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Manufacture date
              </span>
            </label>
            <input type="date" required value={form.manufacture_date} onChange={set('manufacture_date')} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Expiry date</label>
            <input type="date" required value={form.expiry_date} onChange={set('expiry_date')} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>
              <span className="flex items-center gap-1.5">Quantity (tablet sheets)</span>
            </label>
            <input type="number" min="1" required placeholder="1000" value={form.quantity} onChange={set('quantity')} className={inputClass} />
          </div>
          {error && (
            <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 sm:col-span-2">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40 sm:col-span-2"
          >
            <PackagePlus className="h-4 w-4" />
            {submitting ? 'Registering…' : 'Register batch & generate QR'}
          </button>
        </form>
      )}
    </div>
  );
}
