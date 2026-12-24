import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  AlertTriangle,
  XCircle,
  Package,
  Factory,
  Loader2,
  FileCheck2,
  ScanSearch,
} from 'lucide-react';
import { getBatches, getProofCounts } from '@/lib/batches';
import { expiryStatus, formatExpiry } from '@/lib/expiry';
import { errorMessage } from '@/lib/errors';
import StatusPill from '@/components/StatusPill';
import type { Batch } from '@/lib/types';

interface StatCard {
  label: string;
  value: number;
  icon: typeof Package;
  tone: string;
}

export default function Dashboard() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [proofCounts, setProofCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    getBatches()
      .then(async (list) => {
        setBatches(list);
        try {
          setProofCounts(await getProofCounts(list.map((b) => b.id)));
        } catch {
          setProofCounts({});
        }
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const stats = batches
    ? {
        total: batches.length,
        totalSheets: batches.reduce((sum, b) => sum + b.quantity, 0),
        expired: batches.filter((b) => expiryStatus(b.expiry_date).status === 'expired').length,
        expiring: batches.filter((b) => expiryStatus(b.expiry_date).status === 'expiring').length,
      }
    : null;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
            <LayoutDashboard className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Batch dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              Every batch on the chain, with its current holder and expiry status.
            </p>
          </div>
        </div>
        <Link
          to="/scanner"
          className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-5 py-3 font-semibold text-white shadow-lg shadow-cyan-500/25 transition-transform hover:scale-[1.02]"
        >
          <ScanSearch className="h-5 w-5" />
          Scan Medicine
        </Link>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {!batches && !error && (
        <div className="flex justify-center py-16 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      )}

      {stats && batches && (
        <>
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {(
              [
                { label: 'Total batches', value: stats.total, icon: Package, tone: 'text-cyan-600' },
                { label: 'Tablet sheets', value: stats.totalSheets, icon: Clock, tone: 'text-teal-600' },
                { label: 'Expiring soon', value: stats.expiring, icon: AlertTriangle, tone: 'text-amber-600' },
                { label: 'Expired', value: stats.expired, icon: XCircle, tone: 'text-rose-600' },
              ] as StatCard[]
            ).map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className="glass-card p-4 transition-transform hover:-translate-y-0.5">
                <Icon className={`h-5 w-5 ${tone}`} />
                <p className="mt-2 text-2xl font-bold text-slate-900">{value.toLocaleString()}</p>
                <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
              </div>
            ))}
          </div>

          {batches.length === 0 ? (
            <div className="glass-card p-8 text-center text-sm text-slate-600">
              No batches on the chain yet.{' '}
              <Link to="/manufacturer" className="text-cyan-600 hover:underline">
                Register the first one
              </Link>
              .
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {batches.map((b) => {
                const { status, days } = expiryStatus(b.expiry_date);
                const proofs = proofCounts[b.id] ?? 0;
                return (
                  <li key={b.id} className="glass-card p-5 transition-transform hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-900">
                          {b.medicine_name} · {b.dosage}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">{b.batch_code}</p>
                      </div>
                      <StatusPill status={status} />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-4">
                      <div>
                        <p className="flex items-center gap-1 text-xs uppercase tracking-wide text-slate-500">
                          <Factory className="h-3 w-3" /> Manufacturer
                        </p>
                        <p className="mt-0.5 text-slate-900">{b.manufacturer}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">Currently at</p>
                        <p className="mt-0.5 text-slate-900">{b.current_holder}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">Sheets</p>
                        <p className="mt-0.5 text-slate-900">{b.quantity.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="flex items-center gap-1 text-xs uppercase tracking-wide text-slate-500">
                          <Clock className="h-3 w-3" /> Expiry
                        </p>
                        <p className="mt-0.5 text-slate-900">{formatExpiry(b.expiry_date)}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs ${
                          proofs > 0 ? 'text-teal-700' : 'text-slate-500'
                        }`}
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                        {proofs > 0
                          ? `${proofs} validation proof${proofs === 1 ? '' : 's'}`
                          : 'No validation proofs yet'}
                      </span>
                      {days < 0 && (
                        <span className="text-xs font-medium text-rose-600">Quarantine check needed</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
