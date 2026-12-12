# Pidol's Bakeshop for Android

The Android app is a **Trusted Web Activity**: a small native shell that opens https://pidols-alpha.vercel.app full
screen, with the Pidol's icon, splash screen and app shortcuts (Menu, Partner, HQ). Everything inside is the website, so
the app updates whenever the site does. Only rebuild the APK to change the icon, name, colours, shortcuts or version.

| | |
|---|---|
| App name | Pidol's Bakeshop |
| Package | `ph.pidols.app` |
| Version | 1.0.1 (version code 2) |
| Download | https://pidols-alpha.vercel.app/downloads/pidols-bakeshop.apk (`public/downloads/pidols-bakeshop.apk`) |
| Config | [`twa-manifest.json`](twa-manifest.json) (Bubblewrap) |
| Trust file | `public/.well-known/assetlinks.json` (package + signing certificate SHA-256) |
| Where people get it | "Download the app" in the top navbar and the footer of every website page (and the phone menu); the "Get the Pidol's Bakeshop app" card on the home page, sign-in and the apps' Me / Account screens, whose Install button downloads the APK on Android. Code: `src/components/pwa/InstallPrompt.tsx` (`InstallCard`, `AppDownloadLink`), switched by `APK` in `src/lib/flags.ts` |

## The signing key

The APK is signed with `pidols-release.keystore` (alias `pidols`). **It is not in this repository and must never be.**
It lives on the build PC in `C:\Users\jcedr\Android-build\`, with its password in `KEYSTORE-PASSWORD.txt` next to it.
Keep a backup somewhere safe: every update must be signed with the same key, or Android refuses to install it over the
old version. If the key changes, update the fingerprint in `assetlinks.json`.

## Rebuilding

Tools (already installed on the build PC under `C:\Users\jcedr\Android-build\`): JDK 17 (Temurin), Android SDK
command-line tools with `platforms/android-36` and `build-tools/36.1.0`, and `@bubblewrap/cli`.

1. Edit `twa-manifest.json` (here) and bump `appVersionCode` (+1) and `appVersionName`.
2. Copy it to the build folder's `twa/` and regenerate the project: `bubblewrap update --skipVersionUpgrade`.
3. Build: `gradlew.bat assembleRelease` in `twa/`.
4. Align and sign with the SDK build tools:
   ```
   zipalign -p 4 app/build/outputs/apk/release/app-release-unsigned.apk aligned.apk
   apksigner sign --ks pidols-release.keystore --ks-key-alias pidols --out pidols-bakeshop.apk aligned.apk
   apksigner verify --print-certs pidols-bakeshop.apk
   ```
5. Replace `public/downloads/pidols-bakeshop.apk`, update `APK.size` and `APK.version` in `src/lib/flags.ts`, commit and push.

## Google Play

The same project can produce an Android App Bundle (`gradlew.bat bundleRelease`) for the Play Store. Play App Signing
adds Google's certificate: add its SHA-256 to `assetlinks.json` as a second fingerprint.
