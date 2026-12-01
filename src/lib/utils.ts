export { cn } from 'cn';

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `Rp${safeAmount.toLocaleString('id-ID')}`;
}
