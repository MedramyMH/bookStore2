# Android app (APK): built automatically by GitHub

The workflow `.github/workflows/android-apk.yml` turns the website into an Android app with **Capacitor** and builds the APK on GitHub's servers. You don't need Android Studio.

| When | You get |
|---|---|
| Every push to `main` | **Debug APK**: installable on any phone, good for testing |
| Push a tag like `v1.0.0` | The same, plus a **GitHub Release** with the APK attached (a public download link) |
| Keystore secrets added (step 3) | Also a **signed release APK** and an **AAB** for Google Play |

Download it from **GitHub → Actions → Android APK → latest run → Artifacts**.

---

## 1. Repository layout
Push the whole project so that `index.html` is at the root of the repository:
```
.github/workflows/android-apk.yml
mobile/            ← Capacitor app (package.json, config, scripts, icons)
assets/  index.html  manifest.webmanifest  supabase/ …
```

## 2. Settings (GitHub → Settings → Secrets and variables → Actions)

**Variables** tab:
| Name | Example | Required? |
|---|---|---|
| `SITE_URL` | `https://mybooks.netlify.app/` | **Yes**. The app opens it for buying books and uses it in e-mail links |
| `APP_NAME` | `Maktaba` | optional (name under the icon) |
| `APP_ID` | `com.yourname.maktaba` | optional, but **choose it once and never change it**: Android treats a new ID as a different app |

**Secrets** tab (optional): `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `PAYPAL_CLIENT_ID`. Use them only if you don't want these values committed in `assets/js/config.js`; the workflow writes them into the app.

## 3. Signed release builds (needed to publish, or to install updates over old versions)
Create a keystore **once** on any computer with Java:
```bash
keytool -genkeypair -v -keystore maktaba-release.jks -alias maktaba \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 maktaba-release.jks > keystore.txt      # macOS: base64 -i maktaba-release.jks > keystore.txt
```
Add 4 **secrets**:
| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | content of `keystore.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore password |
| `ANDROID_KEY_ALIAS` | `maktaba` |
| `ANDROID_KEY_PASSWORD` | the key password (same as the keystore password if you pressed Enter) |

⚠️ **Back up `maktaba-release.jks` and its passwords somewhere safe.** If you lose them, you can never publish an update to the same app again.

## 4. Release a version
```bash
git tag v1.0.0
git push origin v1.0.0
```
GitHub creates a Release with `Maktaba-v1.0.0.apk` (signed) and `Maktaba-v1.0.0-debug.apk`. Share the release link so readers can install it.

You can also run a build any time from **Actions → Android APK → Run workflow** and type a version name.

---

## How the app behaves
- **Everything works like the website**: catalog, reader, progress sync, bookmarks, search, themes, reviews, library, admin.
- **Auto-reader** uses the phone's own text-to-speech engine, so it works offline. If Arabic isn't spoken, the reader should install the Arabic voice in *Settings → System → Languages → Text-to-speech → Google Speech Services → Install voice data*.
- **Buying**: PayPal doesn't allow its login inside apps, so *Buy* opens the book's page on your website in the browser. The reader signs in there with the same account and pays. When they come back, the app refreshes and the book is unlocked.
- **Download PDF** is handed to the phone's browser, which saves it to *Downloads*.
- **Google sign-in** is hidden in the app (Google blocks it inside apps). E-mail and password works.
- The app needs internet; it loads your books from Supabase.

## Installing the APK on a phone
Open the APK file on the phone and allow *Install unknown apps* for your browser or file manager when Android asks. A debug APK and a release APK have different signatures: uninstall one before installing the other.

## Google Play: important
Play Store policy requires **Google Play Billing** for selling digital content (like e-books) inside apps, and doesn't allow pointing users to an outside payment page in most countries. You can:
1. **Distribute the APK yourself** (website, GitHub Releases, Telegram…). Then the PayPal flow is fine. ✅ This is what the workflow is set up for.
2. **Publish on Play with free books only**, or hide the buy button in the app.
3. Integrate Google Play Billing (a bigger project: products configured in Play Console, plus server-side verification).

## Build locally (optional)
Needs Node 22, Java 21 and the Android SDK:
```bash
cd mobile
npm install
npm run prepare-web
npx cap add android && npm run icons && npm run patch-android
npx cap sync android
cd android && ./gradlew assembleDebug     # → app/build/outputs/apk/debug/app-debug.apk
```
Change the app icon or splash screen by replacing the images in `mobile/assets/`.
