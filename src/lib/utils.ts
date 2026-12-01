export { cn } from 'cn';

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `Rp${safeAmount.toLocaleString('id-ID')}`;
}

export function formatOrderDate(dateString?: string): string {
  const date = dateString ? new Date(dateString) : new Date();
  if (Number.isNaN(date.getTime())) return '-';

  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function formatDistance(distance?: number | null): string {
  if (distance === undefined || distance === null || Number.isNaN(distance)) {
    return '';
  }
  return `${Number(distance).toFixed(1)} km`;
}
