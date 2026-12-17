/** Format bilangan bulat rupiah dengan titik ribuan, misalnya 6500000 -> "Rp 6.500.000". */
export function formatRupiah(amount: number): string {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError('Uang harus bilangan bulat rupiah');
  }
  const digits = Math.abs(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${amount < 0 ? '-' : ''}Rp ${digits}`;
}
