// Small edits to the generated Android project:
//   - versionCode / versionName from VERSION_CODE / VERSION_NAME
//   - lets the app find the phone's text-to-speech engine (Android 11+ package visibility)
import fs from "node:fs";
import path from "node:path";

const android = path.resolve(import.meta.dirname, "..", "android");
if (!fs.existsSync(android)) throw new Error("Run `npx cap add android` first");

// ---- version
const gradlePath = path.join(android, "app/build.gradle");
let gradle = fs.readFileSync(gradlePath, "utf8");
const code = process.env.VERSION_CODE?.trim();
const name = process.env.VERSION_NAME?.trim();
if (code) {
  if (!/versionCode\s+\d+/.test(gradle)) throw new Error("versionCode not found in app/build.gradle");
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${Number(code)}`);
}
if (name) {
  if (!/versionName\s+"[^"]*"/.test(gradle)) throw new Error("versionName not found in app/build.gradle");
  gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${name.replace(/"/g, "")}"`);
}
fs.writeFileSync(gradlePath, gradle);
console.log(`Version: ${name || "(unchanged)"} (${code || "unchanged"})`);

// ---- manifest: text-to-speech engine visibility
const manifestPath = path.join(android, "app/src/main/AndroidManifest.xml");
let manifest = fs.readFileSync(manifestPath, "utf8");
if (!manifest.includes("android.intent.action.TTS_SERVICE")) {
  manifest = manifest.replace(
    "</manifest>",
    `    <queries>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
    </queries>
</manifest>`,
  );
  fs.writeFileSync(manifestPath, manifest);
  console.log("AndroidManifest: text-to-speech query added");
}
