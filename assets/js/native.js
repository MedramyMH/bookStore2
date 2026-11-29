// Bridge to the Android app (Capacitor). On the normal website every helper falls back
// to browser behaviour, so this file is safe to load everywhere.
import { CONFIG } from "./config.js";

export const isNative = () => !!window.Capacitor?.isNativePlatform?.();

/** Native plugin by name (only inside the app), e.g. plugin("TextToSpeech") */
export const plugin = (name) => (isNative() ? window.Capacitor?.Plugins?.[name] ?? null : null);

/** Public website address, always ending with "/" (used for e-mail links and buying from the app) */
export function siteBase() {
  const url = (CONFIG.SITE_URL || "").trim();
  if (url) return url.endsWith("/") ? url : `${url}/`;
  return isNative() ? "" : `${location.origin}${location.pathname}`;
}

/** Opens a link outside the app (Chrome Custom Tab), or a new tab on the website */
export async function openExternal(url) {
  const browser = plugin("Browser");
  if (browser) return browser.open({ url });
  window.open(url, "_blank", "noopener");
}

/** Runs fn every time the app comes back to the foreground */
export function onAppResume(fn) {
  plugin("App")?.addListener("appStateChange", ({ isActive }) => isActive && fn());
}
