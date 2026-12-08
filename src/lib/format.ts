const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const p2 = (n: number) => String(n).padStart(2, '0');

export const formatINR = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN')}`;

export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${p2(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(iso: string) {
  const d = new Date(iso);
  const h = d.getHours();
  return `${formatDate(iso)}, ${p2(h % 12 || 12)}:${p2(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`;
}

export const formatMonthYear = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const addYears = (iso: string, years: number) => {
  const d = new Date(iso);
  d.setFullYear(d.getFullYear() + years);
  return d.toISOString();
};

export const normalizeMobile = (v: string) => v.replace(/[^\d]/g, '').replace(/^91(?=\d{10}$)/, '');
