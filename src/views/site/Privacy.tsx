'use client';
// Privacy notice (audit finding 3). Plain-language notice under the Data Privacy Act of 2012 (RA 10173).
// Have Pidol's Data Protection Officer review it before launch.
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/layout/SkipLink';
import { PoweredByVelxsyra } from '@/components/auth/Velxsyra';
import { Logo } from '@/design-system';
import '../../styles/pages/privacy.css';

const SECTIONS: { h: string; body: ReactNode }[] = [
  { h: 'Who we are', body: <p>Pidol’s Bakeshop and its franchised branches (“Pidol’s”, “we”) run this website and the Pidol’s Bakeshop app (Premium Bread Club for customers, and the partner and HQ tools). We act as the personal information controller for the data described here.</p> },
  { h: 'What we collect', body: <ul>
    <li><b>Bread Club members:</b> your name, mobile number, email if you give it, delivery address, orders, plan, points and vouchers.</li>
    <li><b>Franchise applicants:</b> your name, mobile number, email, preferred package, city and site status.</li>
    <li><b>Partners and branch teams:</b> your work email, branch, role, training records and the actions you take in the Pidol’s Bakeshop app.</li>
    <li><b>Device data:</b> basic technical data your browser sends, and the data this app saves on your device so it works offline.</li>
  </ul> },
  { h: 'Why we use it', body: <ul>
    <li>To take, prepare, deliver and track your orders, and to run your plan and rewards.</li>
    <li>To answer your franchise application. A franchise consultant contacts you only if you tick the consent box on the form.</li>
    <li>To run our branches: production, supplies, training, compliance and royalty statements.</li>
    <li>To keep our services secure and to meet our legal obligations.</li>
  </ul> },
  { h: 'Who we share it with', body: <p>Only with the Pidol’s branch that serves you, the delivery partner carrying your order, and service providers that host or support our systems under a written agreement. We don’t sell your personal data.</p> },
  { h: 'How long we keep it', body: <p>For as long as your account or application is active, and after that only as long as the law requires, for example for tax and accounting records. Then we delete or anonymise it.</p> },
  { h: 'Your rights', body: <p>Under the Data Privacy Act you can ask to be informed, to access, correct or erase your data, to object to its use, to get a copy you can take elsewhere, and to file a complaint with the National Privacy Commission (privacy.gov.ph). You can withdraw consent to be contacted at any time.</p> },
  { h: 'Contact us', body: <p>To use any of these rights or ask a question, tell any Pidol’s branch, or write to us through the franchise form, and we’ll pass it to our Data Protection Officer. We answer within 15 working days.</p> },
];

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export default function Privacy() {
  return (
    <div className="pg-privacy">
      <SkipLink />
      <header className="pv-head">
        <div className="pv-wrap">
          <Logo variant="badge" size={96} src="/img/logo/mascot-badge-320.webp" href="/" alt="Pidol's Bakeshop home" />
          <a className="pv-back" href="/">Back to home</a>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="pv-wrap pv-main">
        <p className="pv-kick">Data Privacy Act of 2012 (RA 10173)</p>
        <h1 className="disp">Privacy notice</h1>
        <p className="pv-lede">This notice explains what personal data Pidol’s collects, why, and what you can do about it. Last updated 11 December 2026.</p>
        {SECTIONS.map((s) => (
          <section key={s.h} aria-labelledby={'pv-' + slug(s.h)}>
            <h2 id={'pv-' + slug(s.h)}>{s.h}</h2>
            {s.body}
          </section>
        ))}
      </main>
      <footer className="pv-foot"><div className="pv-wrap"><p>© 2026 Pidol’s Bakeshop</p><PoweredByVelxsyra /></div></footer>
    </div>
  );
}
