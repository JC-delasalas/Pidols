'use client';
// "Download Pidol's Bakeshop App": the Android APK (a Trusted Web Activity that opens this site full screen).
// Shown on Android phones and on computers (to sideload or send to a phone), never on iPhone/iPad (they can't install
// APKs) and never inside the installed app itself.
import { useEffect, useState } from 'react';
import { APK } from '@/lib/flags';

function visible() {
  if (!APK.enabled) return false;
  const ua = navigator.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const insideApp = matchMedia('(display-mode: standalone)').matches || document.referrer.startsWith('android-app://');
  return !iOS && !insideApp;
}

const ROBOT = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M17.6 9.48 19.44 6.3a.38.38 0 0 0-.66-.38l-1.86 3.23a11.43 11.43 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52ZM7 15.25A1.25 1.25 0 1 1 8.25 14 1.25 1.25 0 0 1 7 15.25Zm10 0A1.25 1.25 0 1 1 18.25 14 1.25 1.25 0 0 1 17 15.25Z" />
  </svg>
);

/** A download link for the Android app. `tone` matches the ground it sits on. */
export function AndroidDownload({ tone = 'light', className = '' }: { tone?: 'light' | 'dark'; className?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(visible()), []);
  if (!show) return null;
  return (
    <a className={`apk-dl apk-dl--${tone} ${className}`} href={APK.href} download={APK.fileName}
      type="application/vnd.android.package-archive" aria-label={`Download Pidol's Bakeshop App for Android (APK, ${APK.size})`}>
      {ROBOT}
      <span className="apk-dl__text"><b>Download Pidol&apos;s Bakeshop App</b><small>Android · APK · {APK.size} · version {APK.version}</small></span>
    </a>
  );
}
