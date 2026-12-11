'use client';
import { useRef, useState, type FormEvent } from 'react';
import { Button, Checkbox, EmptyState, Select, TextField } from '../../ds';
import { api, ApiError, type FranchiseApplication } from '../../services';
import { LIMITS } from '@/lib/limits';

export interface ApplyFormState { name: string; mobile: string; email: string; packageId: 'counter' | 'store' | 'depot'; city: string; site: 'own' | 'lease' | 'looking'; consent: boolean }
export const emptyForm: ApplyFormState = { name: '', mobile: '', email: '', packageId: 'store', city: '', site: 'looking', consent: false };

type Errors = Partial<Record<keyof ApplyFormState, string>>;
const PKG_OPTIONS = [{ value: 'counter', label: 'Counter, ₱299K' }, { value: 'store', label: 'Store, ₱500K' }, { value: 'depot', label: 'Depot, ₱2.5M' }];
const SITE_OPTIONS = [{ value: 'own', label: 'Yes, I own the space' }, { value: 'lease', label: 'Yes, I lease the space' }, { value: 'looking', label: 'Not yet, still looking' }];

function validate(f: ApplyFormState): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Enter your full name.';
  if (f.mobile.replace(/\D/g, '').length < 10) e.mobile = 'Enter a mobile number with at least 10 digits, like 0917 123 4567.';
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter an email like name@example.com, or leave it blank.';
  if (!f.city.trim()) e.city = 'Enter the city or municipality you have in mind.';
  if (!f.consent) e.consent = 'Tick the box so a consultant can contact you.';
  return e;
}

export function ApplyForm({ form, setForm }: { form: ApplyFormState; setForm: (f: (p: ApplyFormState) => ApplyFormState) => void }) {
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<FranchiseApplication | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const set = <K extends keyof ApplyFormState>(k: K) => (v: ApplyFormState[K]) => setForm((f) => ({ ...f, [k]: v }));
  const onInput = (k: 'name' | 'mobile' | 'email' | 'city') => (e: React.ChangeEvent<HTMLInputElement>) => set(k)(e.target.value);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { (formRef.current?.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus(); return; }
    setBusy(true);
    try {
      const app = await api.franchise.apply({ name: form.name, mobile: form.mobile, email: form.email || undefined, packageId: form.packageId, city: form.city, site: form.site });
      setSent(app);
      setForm(() => emptyForm);
    } catch (err) {
      if (err instanceof ApiError && err.field) setErrors({ [err.field]: err.message });
      else setErrors({ name: 'We couldn’t send that. Check your connection and try again.' });
    } finally { setBusy(false); }
  };

  if (sent) {
    return (
      <div role="status" tabIndex={-1} ref={(el) => el?.focus()}>
        <EmptyState kind="done" title="Salamat! We got your application."
          description={`Your reference is ${sent.id}. Watch for a call or text from a Pidol's franchise consultant.`}
          action={<Button variant="secondary" onClick={() => setSent(null)}>Send another application</Button>} />
      </div>
    );
  }
  const n = Object.keys(errors).length;
  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-describedby={n ? 'apply-errs' : undefined}>
      {n > 0 && <p id="apply-errs" className="form-errs" role="alert">Please fix {n === 1 ? '1 field' : `${n} fields`} below.</p>}
      <div className="apply-grid">
        <TextField name="name" label="Full name" maxLength={LIMITS.name} required placeholder="Juan dela Cruz" autoComplete="name" value={form.name} onChange={onInput('name')} error={errors.name} />
        <TextField name="mobile" label="Mobile number" maxLength={LIMITS.phone} required placeholder="+63 917 123 4567" inputMode="tel" type="tel" autoComplete="tel" value={form.mobile} onChange={onInput('mobile')} error={errors.mobile} />
        <TextField name="email" label="Email" maxLength={LIMITS.email} optional placeholder="you@email.com" type="email" autoComplete="email" value={form.email} onChange={onInput('email')} error={errors.email} />
        <Select name="packageId" label="Package" value={form.packageId} onChange={(v: string) => set('packageId')(v as ApplyFormState['packageId'])} options={PKG_OPTIONS} />
        <TextField name="city" label="City or municipality" maxLength={LIMITS.city} required placeholder="e.g. Lipa, Batangas" autoComplete="address-level2" value={form.city} onChange={onInput('city')} error={errors.city} />
        <Select name="site" label="Do you have a location?" value={form.site} onChange={(v: string) => set('site')(v as ApplyFormState['site'])} options={SITE_OPTIONS} />
      </div>
      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Checkbox name="consent" label="Pidol's may contact me about franchising. I've read the privacy notice." checked={form.consent} onChange={(v: boolean) => set('consent')(v)} error={!!errors.consent} description={errors.consent} />
        <p className="apply-privacy"><a href="/privacy" target="_blank" rel="noopener">Read the privacy notice<span className="sr-only"> (opens in a new tab)</span></a></p>
        <div><Button type="submit" size="lg" loading={busy}>Send application</Button></div>
      </div>
    </form>
  );
}
