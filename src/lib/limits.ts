/**
 * Character limits for every text input. The form fields stop typing at these lengths and show a counter
 * on longer text; the API refuses anything longer, so a pasted or scripted value can't get past them.
 * The NestJS backend should enforce the same table (copy this file into its DTO validation).
 */
export const LIMITS = {
  name: 80, // a person's or business's name
  email: 254, // RFC 5321 maximum
  phone: 16, // +63 917 123 4567
  code: 6, // one-time code
  password: 128,
  search: 60,
  short: 40, // reference numbers, version numbers, document numbers
  line: 120, // titles, addresses lines, options, a single-line answer
  address: 200,
  note: 500, // notes, reasons, findings
  message: 1000, // announcements, replies
} as const;
export type LimitKind = keyof typeof LIMITS;

/** Which limit a field gets when its own maxLength isn't set: decided from its type, keyboard and label. */
export function limitFor(p: { type?: string; inputMode?: string; multiline?: boolean; label?: unknown; name?: string }): number | undefined {
  const label = `${typeof p.label === 'string' ? p.label : ''} ${p.name ?? ''}`.toLowerCase();
  if (p.type === 'date' || p.type === 'time' || p.type === 'number') return undefined;
  if (p.type === 'email' || /\bemail\b/.test(label) && !/mobile/.test(label)) return LIMITS.email;
  if (p.type === 'password') return LIMITS.password;
  if (p.type === 'tel' || /mobile number|phone/.test(label)) return LIMITS.phone;
  if (/6-digit|code$/.test(label.trim())) return LIMITS.code;
  if (/mobile or email/.test(label)) return LIMITS.email;
  if (p.type === 'search' || /^\s*search/.test(label)) return LIMITS.search;
  if (p.inputMode === 'numeric' || p.inputMode === 'decimal') return 12;
  if (p.multiline) return /message|reply|announcement/.test(label) ? LIMITS.message : LIMITS.note;
  if (/address/.test(label)) return LIMITS.address;
  if (/\bname\b|\bwho\b|city|municipality|town|barangay/.test(label)) return LIMITS.name;
  if (/number|version|reference/.test(label)) return LIMITS.short;
  return LIMITS.line;
}

/** Longest string the API takes for a field, by the field's key. */
export function apiLimitFor(key: string): number {
  const k = key.toLowerCase();
  if (k === 'arg') return LIMITS.message; // a bare string argument (a note or reply passed on its own)
  if (/filename/.test(k)) return 255;
  if (/email/.test(k)) return LIMITS.email;
  if (/phone|mobile|msisdn/.test(k)) return LIMITS.phone;
  if (/password/.test(k)) return LIMITS.password;
  if (k === 'otp') return LIMITS.code;
  if (/code$/.test(k)) return LIMITS.short;
  if (/(^|_)name$|^name|fullname|city|who/.test(k)) return LIMITS.name;
  if (/address/.test(k)) return LIMITS.address;
  if (/message|body|reply|text|announcement/.test(k)) return LIMITS.message;
  if (/note|reason|finding|change|fix|comment|details?|description|what/.test(k)) return LIMITS.note;
  if (/query|search|^q$/.test(k)) return LIMITS.search;
  return 200; // ids, titles, options and anything else
}

/** Throws a field-level message when any string inside `value` is longer than its key allows. */
export function assertWithinLimits(value: unknown, onTooLong: (field: string, max: number) => never, key = 'value', depth = 0): void {
  if (depth > 6 || value == null) return;
  if (typeof value === 'string') {
    const max = apiLimitFor(key);
    if (value.length > max) onTooLong(key, max);
    return;
  }
  if (Array.isArray(value)) { for (const v of value) assertWithinLimits(v, onTooLong, key, depth + 1); return; }
  if (typeof value === 'object') for (const [k, v] of Object.entries(value as Record<string, unknown>)) assertWithinLimits(v, onTooLong, k, depth + 1);
}
