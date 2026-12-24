import type { ExpiryStatus } from './types';

export function expiryStatus(expiryDate: string): { status: ExpiryStatus; days: number } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(`${expiryDate}T00:00:00`);
  const days = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) return { status: 'expired', days };
  if (days <= 90) return { status: 'expiring', days };
  return { status: 'valid', days };
}

export function formatExpiry(date: string): string {
  const { status, days } = expiryStatus(date);
  if (status === 'expired') return `${date} · ${-days} days overdue`;
  if (status === 'expiring') return `${date} · ${days} days left`;
  return `${date} · ${days} days left`;
}
