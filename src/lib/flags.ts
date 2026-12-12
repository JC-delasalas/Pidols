/** Feature switches. Flip one to true to bring that feature back. */

/** The red "Become a franchisee" button in the site header and phone menus. Hidden for now (owner's request, 11 Dec 2026).
 *  The /franchise page and the franchise section on the home page are unaffected. */
export const SHOW_FRANCHISE_CTA = false;

/** The Android app (APK) download. `enabled` turns the "Download Pidol's Bakeshop App" buttons on (home, footer, sign-in);
 *  keep it false until public/downloads/pidols-bakeshop.apk exists. Update size and version with each new build. */
export const APK = {
  enabled: true,
  href: '/downloads/pidols-bakeshop.apk',
  fileName: 'pidols-bakeshop.apk',
  size: '3.4 MB',
  version: '1.0.1',
};
