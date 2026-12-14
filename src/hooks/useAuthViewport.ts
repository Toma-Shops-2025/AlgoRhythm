import { useEffect } from "react";

const PLAIN_VIEWPORT = "width=device-width, initial-scale=1, viewport-fit=cover";

/**
 * Samsung shrinks the page to a sliver when the keyboard opens, then paints
 * its own grey panel where the email and password fields were. Freeze the
 * page at the height it had before the keyboard, and do not follow that resize.
 */
export function useAuthViewport() {
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    html.dataset.authPage = "";

    const meta = document.querySelector('meta[name="viewport"]');
    const previousMeta = meta?.getAttribute("content");
    meta?.setAttribute("content", PLAIN_VIEWPORT);

    const keyboard = (navigator as Navigator & { virtualKeyboard?: { overlaysContent: boolean } }).virtualKeyboard;
    const previousOverlay = keyboard?.overlaysContent;
    if (keyboard) keyboard.overlaysContent = true;

    const lockedHeight = `${Math.round(window.innerHeight)}px`;
    const previous = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyHeight: body.style.height,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = "0";
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.height = lockedHeight;

    const sheet = document.querySelector("[data-auth-sheet]");
    if (sheet instanceof HTMLElement) {
      sheet.style.height = lockedHeight;
      sheet.style.maxHeight = lockedHeight;
    }

    const pin = () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
    };
    pin();
    window.addEventListener("scroll", pin, { passive: true });
    window.visualViewport?.addEventListener("scroll", pin);

    return () => {
      delete html.dataset.authPage;
      if (previousMeta) meta?.setAttribute("content", previousMeta);
      if (keyboard && previousOverlay !== undefined) keyboard.overlaysContent = previousOverlay;
      html.style.overflow = previous.htmlOverflow;
      body.style.overflow = previous.bodyOverflow;
      body.style.position = previous.bodyPosition;
      body.style.top = previous.bodyTop;
      body.style.left = previous.bodyLeft;
      body.style.right = previous.bodyRight;
      body.style.width = previous.bodyWidth;
      body.style.height = previous.bodyHeight;
      window.removeEventListener("scroll", pin);
      window.visualViewport?.removeEventListener("scroll", pin);
    };
  }, []);
}

/** Focus a field without letting the browser pan it into the grey band. */
export function focusAuthField(field: HTMLInputElement) {
  field.focus({ preventScroll: true });
}
