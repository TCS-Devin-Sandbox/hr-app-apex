/** Mask `FML999G999G999G999G990D00` of pages 2, 3, 5 and 8: `$`, thousands separators, two decimals. */
export function formatSalary(value: number | null | undefined): string {
  if (value == null) return '';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}
