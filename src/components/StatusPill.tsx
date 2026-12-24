import type { ExpiryStatus } from '@/lib/types';

const styles: Record<ExpiryStatus, { label: string; className: string }> = {
  valid: {
    label: 'Authentic & in date',
    className: 'border-teal-600/30 bg-teal-50 text-teal-700',
  },
  expiring: {
    label: 'Expiring soon',
    className: 'border-amber-500/40 bg-amber-50 text-amber-700',
  },
  expired: {
    label: 'Expired',
    className: 'border-rose-500/30 bg-rose-50 text-rose-700',
  },
};

export default function StatusPill({ status }: { status: ExpiryStatus }) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${s.className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}
