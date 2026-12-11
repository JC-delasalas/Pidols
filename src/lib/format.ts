export const peso = (v: number) => '₱' + v.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const pesoWhole = (v: number) => '₱' + Math.round(v).toLocaleString('en-PH');
export const time = (d: string | Date) => new Date(d).toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
export const dayLabel = (d: string | Date) => new Date(d).toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric', month: 'short' });
export const dayLong = (d: string | Date) => new Date(d).toLocaleDateString('en-PH', { day: 'numeric', month: 'short', year: 'numeric' });
export function relDay(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00'), t = new Date(); t.setHours(0, 0, 0, 0);
  const diff = Math.round((+d - +t) / 864e5);
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : dayLabel(d);
}
export const img = (base: string, small = false) => `${base}${small ? '-640' : ''}.webp`;
