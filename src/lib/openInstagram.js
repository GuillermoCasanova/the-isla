import { browser } from "$app/environment";

const MOBILE_INSTAGRAM_UA = /iPhone|iPod|Android/i;

/** iPadOS often reports as Macintosh; still has the Instagram app. */
function isMobileInstagramClient() {
  if (!browser) return false;
  if (MOBILE_INSTAGRAM_UA.test(navigator.userAgent)) return true;
  return (
    navigator.maxTouchPoints > 1 && /Macintosh|Mac OS X/.test(navigator.userAgent)
  );
}

export function prefersInstagramApp() {
  return isMobileInstagramClient();
}

export function instagramUsernameFromUrl(url) {
  try {
    const { pathname } = new URL(url);
    const segment = pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
    return segment || null;
  } catch {
    return null;
  }
}

/**
 * On phones/tablets, open the Instagram app when installed; otherwise same-tab web profile.
 * On desktop, no-op so the anchor can use target="_blank".
 */
export function openInstagramProfile(webUrl, event) {
  if (!isMobileInstagramClient()) return;

  const username = instagramUsernameFromUrl(webUrl);
  if (!username) return;

  event.preventDefault();

  const appUrl = `instagram://user?username=${encodeURIComponent(username)}`;

  let timer;
  const cleanup = () => {
    if (timer) clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", cleanup);
  };

  const onVisibility = () => {
    if (document.visibilityState === "hidden") cleanup();
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", cleanup);

  timer = setTimeout(() => {
    cleanup();
    window.location.assign(webUrl);
  }, 2000);

  window.location.href = appUrl;
}