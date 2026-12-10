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
    if (!segment || segment === "_u") {
      const parts = pathname.replace(/^\/+|\/+$/g, "").split("/");
      return parts[1] || null;
    }
    return segment;
  } catch {
    return null;
  }
}

/**
 * Link props for Instagram profile anchors.
 * - Desktop: normal https URL in a new tab.
 * - iOS Safari: https `/_u/` profile URL in the same tab (Universal Link → Instagram app).
 * - Android: intent URL with https fallback when the app is missing.
 *
 * Do not intercept clicks with preventDefault on iOS — that blocks Universal Links.
 */
export function instagramAnchorProps(webUrl) {
  if (!isMobileInstagramClient()) {
    return {
      href: webUrl,
      target: "_blank",
      rel: "noopener noreferrer",
    };
  }

  const username = instagramUsernameFromUrl(webUrl);
  if (!username) {
    return { href: webUrl, target: undefined, rel: undefined };
  }

  if (/Android/i.test(navigator.userAgent)) {
    const fallback = encodeURIComponent(webUrl);
    return {
      href: `intent://instagram.com/_u/${username}/#Intent;package=com.instagram.android;scheme=https;S.browser_fallback_url=${fallback};end`,
      target: undefined,
      rel: undefined,
    };
  }

  return {
    href: `https://www.instagram.com/_u/${username}/`,
    target: undefined,
    rel: undefined,
  };
}