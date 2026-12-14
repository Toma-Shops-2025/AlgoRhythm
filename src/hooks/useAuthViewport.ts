import { useEffect } from "react";

const OVERLAY_VIEWPORT =
  "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=overlays-content";

const FIELD_TOP = 72;

let focusedField: HTMLInputElement | null = null;
let pinning = false;

function sheetTransform(shift: number) {
  return shift > 0 ? `translateY(${Math.round(shift)}px)` : "";
}

/** Pull the focused box back down if the keyboard shoved it off the top edge. */
function placeAuthSheet() {
  if (pinning) return;
  const sheet = document.querySelector("[data-auth-sheet]");
  if (!(sheet instanceof HTMLElement)) return;

  pinning = true;
  if (window.scrollY !== 0) window.scrollTo(0, 0);

  const viewport = window.visualViewport;
  const maxShift = Math.round(window.innerHeight * 0.45);
  let shift = viewport ? Math.max(0, viewport.offsetTop) : 0;
  shift = Math.min(shift, maxShift);
  sheet.style.transform = sheetTransform(shift);

  if (focusedField?.isConnected) {
    const top = focusedField.getBoundingClientRect().top;
    if (top < FIELD_TOP) {
      shift = Math.min(maxShift, shift + (FIELD_TOP - top));
      sheet.style.transform = sheetTransform(shift);
    }
  }
  pinning = false;
}

/** Keep the box being typed in fully on screen, before Samsung Pass covers the page. */
export function holdAuthField(field: HTMLInputElement) {
  focusedField = field;
  placeAuthSheet();
  requestAnimationFrame(placeAuthSheet);
  window.setTimeout(placeAuthSheet, 40);
  window.setTimeout(placeAuthSheet, 160);
  window.setTimeout(placeAuthSheet, 400);
}

/**
 * Ask the phone to draw the keyboard over the page instead of resizing it.
 * Samsung still pans the focused box to the top edge; placeAuthSheet pulls it back.
 */
export function useAuthViewport() {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.authPage = "";

    const meta = document.querySelector('meta[name="viewport"]');
    const previousMeta = meta?.getAttribute("content");
    meta?.setAttribute("content", OVERLAY_VIEWPORT);

    const keyboard = (navigator as Navigator & { virtualKeyboard?: { overlaysContent: boolean } }).virtualKeyboard;
    const previousOverlay = keyboard?.overlaysContent;
    if (keyboard) keyboard.overlaysContent = true;

    const onFocusOut = () => {
      requestAnimationFrame(() => {
        if (!(document.activeElement instanceof HTMLInputElement)) focusedField = null;
        placeAuthSheet();
      });
    };

    placeAuthSheet();
    window.visualViewport?.addEventListener("resize", placeAuthSheet);
    window.visualViewport?.addEventListener("scroll", placeAuthSheet);
    window.addEventListener("scroll", placeAuthSheet, { passive: true });
    document.addEventListener("focusout", onFocusOut);

    return () => {
      delete html.dataset.authPage;
      focusedField = null;
      const sheet = document.querySelector("[data-auth-sheet]");
      if (sheet instanceof HTMLElement) sheet.style.transform = "";
      if (previousMeta) meta?.setAttribute("content", previousMeta);
      if (keyboard && previousOverlay !== undefined) keyboard.overlaysContent = previousOverlay;
      window.visualViewport?.removeEventListener("resize", placeAuthSheet);
      window.visualViewport?.removeEventListener("scroll", placeAuthSheet);
      window.removeEventListener("scroll", placeAuthSheet);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
}
