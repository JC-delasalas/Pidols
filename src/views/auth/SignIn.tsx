'use client';
// Sign in, from the SignIn design canvas, plus Login with Velxsyra and the demo account picker.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from '@/lib/router';
import { safeNext } from '@/lib/safeNext';
import { useAuth } from '../../auth/AuthContext';
import { DemoAccounts } from '@/components/auth/DemoAccounts';
/** Demo accounts, codes and passwords exist only with the in-browser mock API, never against the real backend. */
const DEMO = process.env.NEXT_PUBLIC_API_MODE !== 'http';
import { InstallCard } from '@/components/pwa/InstallPrompt';
import { AndroidDownload } from '@/components/pwa/AndroidDownload';
import { SkipLink } from '@/components/layout/SkipLink';
import { PoweredByVelxsyra, VelxsyraButton } from '@/components/auth/Velxsyra';
import { Checkbox, SegmentedControl, TextField , Logo } from '@/design-system';
import { useTitle } from '../../hooks/useTitle';
import { api, ApiError, homeFor, type Session } from '../../services';
import '../../styles/pages/signin.css';

type Kind = 'customer' | 'partner';
type PRole = 'franchisee' | 'branch' | 'hq';
const ROLE_OPTIONS = [{ value: 'franchisee', label: 'Franchisee' }, { value: 'branch', label: 'Branch team' }, { value: 'hq', label: 'Franchisor HQ' }];

export function useAfterSignIn() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { setSession } = useAuth();
  return (s: Session, nextOverride?: string) => {
    setSession(s);
    const safe = safeNext(nextOverride || params.get('next'));
    nav(safe ?? homeFor(s.user.role), { replace: true });
  };
}

export default function SignIn() {
  const [params] = useSearchParams();
  const [kind, setKind] = useState<Kind>(params.get('as') === 'partner' ? 'partner' : 'customer');
  const c = kind === 'customer';
  useTitle(c ? 'Sign in to the Bread Club' : 'Partner sign in');
  const { session } = useAuth();
  const nav = useNavigate();

  return (
    <div className="pg-signin">
      <SkipLink />
      <div className="pw split" style={{ width: '100%', minHeight: '100vh', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <aside className="side" aria-label="About this sign in">
          <img key={kind} className="bg" src={c ? '/img/ube-ensaymada.webp' : '/img/bakeshop.webp'} alt="" />
          <div className="shade" />
          <div style={{ alignSelf: 'flex-start', display: 'inline-flex', margin: '-12px 0 -12px -6px' }}><Logo variant="badge" size="header" src="/img/logo/mascot-badge-320.webp" href="/" alt="Back to Pidol's Bakeshop home" className="logo-vt" /></div>
          <div key={kind + 'c'} className="side-copy" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 520 }}>
            <p className="disp" style={{ fontSize: 64, color: '#fff' }}>{c ? 'Your bread, reserved.' : 'Your stores, one app.'}</p>
            <p style={{ margin: 0, fontSize: 18, lineHeight: '1.5', color: '#f3ebe3' }}>
              {c ? 'Check your next box, pre-order this month’s Ube Cheese Ensaymada, and spend your points.' : 'Bake plans, Bread Club orders, wastage and royalty statements for every branch you run.'}
            </p>
          </div>
        </aside>
        <main id="main" tabIndex={-1} className="form" style={{ padding: '72px 96px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 32, maxWidth: 720, width: '100%' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h1 className="disp" style={{ fontSize: 64 }}>Welcome back,<br />Ka‑Pidol.</h1>
            <p style={{ margin: 0, fontSize: 18, color: 'var(--crust)' }}>Who's signing in?</p>
          </div>
          <InstallCard title={c ? 'Get the Bread Club app' : 'Get the partner app'}
            text={c ? 'Order in two taps, track your box and keep your points. Free, no app store needed.' : 'Today’s sales, bake plan and Club orders on your phone. Free, no app store needed.'} />
          <AndroidDownload />
          {session && (
            <p className="signed-in-note" role="status">
              You’re signed in as <b>{session.user.name}</b>. <button type="button" className="linkish" onClick={() => nav(homeFor(session.user.role))}>Go to my app</button>
            </p>
          )}
          <div role="group" aria-label="Account type" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <button type="button" className="role" aria-pressed={c} onClick={() => setKind('customer')}><span className="dot" aria-hidden="true" /><span><b>I'm a customer</b><span className="t">Bread Club plans, pre-orders and rewards</span></span></button>
            <button type="button" className="role" aria-pressed={!c} onClick={() => setKind('partner')}><span className="dot" aria-hidden="true" /><span><b>I'm a franchise partner</b><span className="t">Stores, production and royalties</span></span></button>
          </div>
          {c ? <CustomerForm key="c" /> : <PartnerForm key="p" />}
          <div className="or" aria-hidden="true"><span>or</span></div>
          <VelxsyraButton next={params.get('next') || undefined} />
          {DEMO && <DemoAccounts />}
          <div className="signin-foot"><PoweredByVelxsyra tone="light" /></div>
        </main>
      </div>
    </div>
  );
}

function CustomerForm() {
  const after = useAfterSignIn();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [sentTo, setSentTo] = useState('');
  const [demoCode, setDemoCode] = useState<string>();
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const codeRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (step === 'code') codeRef.current?.querySelector('input')?.focus(); }, [step]);

  const send = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined); setBusy(true);
    try { const r = await api.auth.requestOtp(phone); setSentTo(r.sentTo); setDemoCode(DEMO ? r.demoCode : undefined); setStep('code'); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const verify = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined); setBusy(true);
    try { after(await api.auth.verifyOtp(phone, code)); }
    catch (x) { setErr((x as Error).message); setBusy(false); }
  };

  if (step === 'code') return (
    <form className="form-swap" onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} noValidate>
      <div ref={codeRef}>
        <TextField label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value.replace(/\D/g, ''))}
          hint={`We texted a code to ${sentTo}.${demoCode ? ` Demo code: ${demoCode}` : ''}`} error={err} />
      </div>
      <button className="go" type="submit" aria-busy={busy || undefined} disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
      <p style={{ margin: 0, fontSize: 15, color: 'var(--crust)' }}>Wrong number? <button type="button" className="linkish" onClick={() => { setStep('phone'); setCode(''); setErr(undefined); }}>Change it</button></p>
    </form>
  );
  return (
    <form className="form-swap" onSubmit={send} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} noValidate>
      <TextField label="Mobile number" prefix="+63" placeholder="917 123 4567" inputMode="tel" type="tel" autoComplete="tel-national" value={phone}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
        hint={DEMO ? "We'll text you a 6-digit code. No password needed. Demo: use 917 123 4567." : "We'll text you a 6-digit code. No password needed."} error={err} />
      <button className="go" type="submit" aria-busy={busy || undefined} disabled={busy}>{busy ? 'Sending…' : 'Send my code'}</button>
      <p style={{ margin: 0, fontSize: 15, color: 'var(--crust)' }}>New to the Bread Club? <a href="/club/plans" style={{ color: 'var(--red-ink)', fontWeight: 700 }}>See the plans</a></p>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--crust)' }}>We use your number to sign you in and to send order updates. <a href="/privacy" style={{ color: 'var(--red-ink)', fontWeight: 700 }}>Privacy notice</a></p>
    </form>
  );
}

function PartnerForm() {
  const after = useAfterSignIn();
  const [role, setRole] = useState<PRole>('franchisee');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState<{ field?: string; msg: string }>();
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [remember, setRemember] = useState(true);
  const ph = role === 'branch' ? 'Branch code, e.g. STB-01' : role === 'hq' ? 'name@pidols.ph' : 'owner@yourcompany.ph';
  const cta = role === 'hq' ? 'Sign in to the HQ console' : role === 'branch' ? 'Sign in to my branch' : 'Sign in to my stores';
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined);
    if (!email.trim()) return setErr({ field: 'email', msg: role === 'branch' ? 'Enter your work email or branch code.' : 'Enter your work email.' });
    if (!pw) return setErr({ field: 'password', msg: 'Enter your password.' });
    setBusy(true);
    try { after(await api.auth.signInWithPassword(email, pw, { as: role, remember })); }
    catch (x) { const a = x as ApiError; setErr({ field: a.field || 'password', msg: a.message }); setBusy(false); }
  };
  return (
    <form className="form-swap" onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} noValidate>
      <SegmentedControl tone="brand" label="Your role" value={role} onChange={(v: PRole) => setRole(v)} options={ROLE_OPTIONS} />
      <TextField label="Work email or branch code" placeholder={ph} autoComplete="username" value={email}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} error={err?.field === 'email' ? err.msg : undefined}
        hint={DEMO ? "Demo: ramon@demo.pidols.ph, rico@demo.pidols.ph or jun@demo.pidols.ph" : undefined} />
      <TextField label="Password" type="password" placeholder="Your password" autoComplete="current-password" value={pw}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPw(e.target.value)} error={err?.field === 'password' ? err.msg : undefined}
        hint={DEMO ? "Demo password: pidols-demo" : undefined} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Checkbox label="Keep me signed in on this device" checked={remember} onChange={(v: boolean) => setRemember(v)} />
        <button type="button" className="linkish" aria-expanded={forgot} onClick={() => setForgot(!forgot)} style={{ fontSize: 15, fontWeight: 700, color: 'var(--red-ink)' }}>Forgot password?</button>
      </div>
      {forgot && <p className="note-box" role="status">Your HQ admin can reset it from Team & access. {DEMO && <> In this demo every partner password is <b>pidols-demo</b>.</>}</p>}
      <button className="go" type="submit" aria-busy={busy || undefined} disabled={busy}>{busy ? 'Signing in…' : cta}</button>
      <p style={{ margin: 0, fontSize: 15, color: 'var(--crust)' }}>Not a partner yet? <a href="/franchise" style={{ color: 'var(--red-ink)', fontWeight: 700 }}>See franchise packages</a></p>
    </form>
  );
}
