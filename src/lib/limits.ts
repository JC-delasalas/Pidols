/**
 * Character limits for every text field. The browser stops typing at the limit (maxLength),
 * and the mock API (later the NestJS API) refuses longer values, so the two always agree.
 */
export const LIMITS = {
  name: 80,          // a person's or company's name
  phone: 20,         // +63 917 123 4567 with spaces
  email: 254,        // RFC 5321 maximum
  password: 128,
  city: 80,
  address: 200,
  search: 80,
  short: 120,        // titles, poll options, findings, hours, contact
  title: 100,
  reference: 40,     // payment reference, document number
  version: 20,
  note: 500,         // notes, reasons, replies, what changed
  message: 2000,     // announcements and messages to HQ
} as const;

/** "12 of 500 characters", for long fields where the limit is worth showing. */
export const countHint = (value: string, max: number, hint?: string) =>
  `${hint ? hint + ' ' : ''}${value.length.toLocaleString('en-PH')} of ${max.toLocaleString('en-PH')} characters`;

/** Server-side check (mock API now, NestJS later): refuse text longer than its limit. */
export function checkLength(fields: [label: string, value: string | undefined | null, max: number, field?: string][], fail: (msg: string, field?: string) => never) {
  for (const [label, value, max, field] of fields) {
    if (value != null && value.length > max) fail(`${label} can be at most ${max.toLocaleString('en-PH')} characters.`, field);
  }
}
