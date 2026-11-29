// Copies the website into mobile/www (what gets packaged in the APK) and applies
// settings coming from GitHub secrets / variables, so you never have to commit keys.
//
// Environment variables (all optional):
//   SUPABASE_URL, SUPABASE_ANON_KEY, PAYPAL_CLIENT_ID, SITE_URL  → written into config.js
//   APP_ID, APP_NAME                                              → written into capacitor.config.json
import fs from "node:fs";
import path from "node:path";

const mobile = path.resolve(import.meta.dirname, "..");
const root = path.resolve(mobile, "..");
const www = path.join(mobile, "www");

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });
for (const item of ["index.html", "manifest.webmanifest", "assets"]) {
  const src = path.join(root, item);
  if (!fs.existsSync(src)) throw new Error(`Missing ${item} at the repository root`);
  fs.cpSync(src, path.join(www, item), { recursive: true });
}

// ---- config.js overrides
const cfgPath = path.join(www, "assets/js/config.js");
let cfg = fs.readFileSync(cfgPath, "utf8");
for (const key of ["SUPABASE_URL", "SUPABASE_ANON_KEY", "PAYPAL_CLIENT_ID", "SITE_URL"]) {
  const value = process.env[key]?.trim();
  if (!value) continue;
  const re = new RegExp(`(\\b${key}:\\s*)"[^"]*"`);
  if (!re.test(cfg)) throw new Error(`${key} not found in config.js`);
  cfg = cfg.replace(re, (_, prefix) => prefix + JSON.stringify(value));
  console.log(`config.js: ${key} set from environment`);
}
fs.writeFileSync(cfgPath, cfg);

const warn = (msg) => console.log(process.env.GITHUB_ACTIONS ? `::warning::${msg}` : `WARNING: ${msg}`);
if (/YOUR-PROJECT-REF|YOUR-ANON-PUBLIC-KEY/.test(cfg)) warn("Supabase is not configured: the app will show the setup screen. Set it in config.js or as repository secrets.");
if (/SITE_URL:\s*""/.test(cfg)) warn("SITE_URL is empty: buying books and e-mail links will not work in the app.");

// ---- capacitor.config.json overrides
const capPath = path.join(mobile, "capacitor.config.json");
const cap = JSON.parse(fs.readFileSync(capPath, "utf8"));
if (process.env.APP_ID?.trim()) cap.appId = process.env.APP_ID.trim();
if (process.env.APP_NAME?.trim()) cap.appName = process.env.APP_NAME.trim();
fs.writeFileSync(capPath, JSON.stringify(cap, null, 2) + "\n");
console.log(`App: ${cap.appName} (${cap.appId}) — web files copied to mobile/www`);
