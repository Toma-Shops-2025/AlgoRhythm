import { useEffect } from "react";

const OVERLAY_VIEWPORT =
  "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=overlays-content";

/**
 * Keep sign-in on the visible part of the screen while the keyboard is open.
 * Samsung resizes the page and pans it, which leaves a blank grey band where
 * the password field should be. Overlay the keyboard instead, and pin this
 * page to the real visual viewport.
 */
export function useAuthViewport() {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.authPage = "";
    const meta = document.querySelector('meta[name="viewport"]');
    const previousMeta = meta?.getAttribute("content");
    meta?.setAttribute("content", OVERLAY_VIEWPORT);

    const place = () => {
      const sheet = document.querySelector("[data-auth-sheet]");
      const viewport = window.visualViewport;
      if (!(sheet instanceof HTMLElement) || !viewport) return;
      const keyboard = window.innerHeight - viewport.height - viewport.offsetTop;
      const shrunk = keyboard > 80 || viewport.height < window.innerHeight * 0.85;
      // A tiny reported height is the Samsung bug, not a real visible area.
      // Keep the page at full size so the password field is not clipped away.
      if (!shrunk || viewport.height < 280) {
        sheet.style.top = "0px";
        sheet.style.height = "100svh";
        return;
      }
      sheet.style.top = `${Math.round(viewport.offsetTop)}px`;
      sheet.style.height = `${Math.round(viewport.height)}px`;
    };

    const pinWindow = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0);
    };

    place();
    pinWindow();
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    window.addEventListener("scroll", pinWindow, { passive: true });
    window.addEventListener("orientationchange", place);

    return () => {
      delete html.dataset.authPage;
      if (previousMeta) meta?.setAttribute("content", previousMeta);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
      window.removeEventListener("scroll", pinWindow);
      window.removeEventListener("orientationchange", place);
    };
  }, []);
}

/** Keep the focused box, and the fields under it, inside the visible sheet. */
export function holdAuthField(field: HTMLInputElement) {
  const sheet = field.closest("[data-auth-sheet]");
  if (!(sheet instanceof HTMLElement)) return;
  const align = () => {
    const sheetRect = sheet.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    const roomBelow = 132;
    const covered = fieldRect.bottom + roomBelow - (sheetRect.top + sheet.clientHeight);
    if (covered > 0) sheet.scrollTop += covered;
    const overflowTop = sheetRect.top - fieldRect.top;
    if (overflowTop > 0) sheet.scrollTop -= overflowTop + 8;
  };
  align();
  requestAnimationFrame(align);
  window.setTimeout(align, 80);
  window.setTimeout(align, 320);
}
