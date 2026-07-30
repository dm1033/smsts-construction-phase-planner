# Mobile builds — Android APK & iOS

The SMSTS CDM Planner ships as a **Capacitor** hybrid app: the same React training UI, packaged for phones and tablets.

| Platform | Output | Status |
| --- | --- | --- |
| **Android** | `.apk` (debug) / signed `.aab` for Play | Debug APK buildable here |
| **iOS** | Xcode project → `.ipa` via Mac | Project generated; **sign on a Mac** |

App ID: `uk.co.smsts.cppplanner`  
App name: **SMSTS CDM Planner**

---

## Quick: get the Android APK

Prebuilt (this repo after `npm run apk:debug`):

```text
releases/SMSTS-CDM-Planner-debug.apk
```

Install on a USB-connected device:

```bash
adb install -r releases/SMSTS-CDM-Planner-debug.apk
```

Or copy the APK to the phone and open it (enable “Install unknown apps” for your file manager).

### Rebuild APK

```bash
# Needs Node 20+, JDK 21+, Android SDK
npm install
npm run apk:debug
```

Environment used in CI/sandbox (optional portable installs):

| Tool | Path |
| --- | --- |
| JDK 21 | `.jdk-21/` |
| Android SDK | `.android-sdk/` |

Scripts:

| Command | What it does |
| --- | --- |
| `npm run build:mobile` | Static SPA → `mobile-www/` |
| `npm run cap:sync` | Rebuild web + sync Android/iOS |
| `npm run apk:debug` | Sync + Gradle `assembleDebug` → `releases/*.apk` |

### Release / Play Store AAB (signing)

1. Create a keystore (once):

```bash
keytool -genkey -v -keystore smsts-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias smsts
```

2. Configure `android/app/build.gradle` signingConfigs (do **not** commit secrets).  
3. `cd android && ./gradlew bundleRelease` → upload the `.aab` to Play Console.

---

## iOS (requires a Mac + Apple Developer account)

Linux/Windows **cannot** produce a signed IPA. The `ios/` project is ready for Xcode:

```bash
npm run cap:sync
# On a Mac with Xcode:
npx cap open ios
```

Then in Xcode:

1. Select team / signing certificate  
2. Set deployment target (iOS 14+)  
3. Product → Archive → Distribute App (Ad Hoc / App Store / Enterprise)

**Classroom alternative without App Store:** host the web app (Netlify) and add to Home Screen (PWA-style), or use Apple Business Manager / enterprise distribution once signed.

---

## Architecture

```text
src/  +  mobile/index.html  →  vite.mobile.config.ts  →  mobile-www/
                                                          ↓
                                              Capacitor sync
                                         ↙                    ↘
                                   android/                  ios/
                                   (Gradle APK)           (Xcode IPA)
```

- Web preview remains on Netlify / `npm run dev`  
- Mobile uses a **client-only SPA** (`src/mobile-main.tsx`) so the training game works offline in the WebView  

---

## Device notes

- **Tablet landscape** is ideal for the site plan canvas  
- Touch: tap palette → tap map to place; drag to move  
- Safe for offline classroom once the APK is installed (no login required in MVP)

---

## Troubleshooting

| Issue | Fix |
| --- | --- |
| `invalid source release: 21` | Install JDK 21 and set `JAVA_HOME` |
| SDK not found | Set `ANDROID_HOME` or create `android/local.properties` with `sdk.dir=...` |
| Blank WebView | Re-run `npm run cap:sync` after web changes |
| iOS build on Linux | Not supported — use a Mac or cloud Mac CI (Codemagic, GitHub macOS runner) |
