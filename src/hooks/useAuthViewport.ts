import { useEffect } from "react";

const RESIZE_VIEWPORT =
  "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content";

/**
 * Pin the sign-in sheet to the rectangle that is actually on screen.
 * Samsung pans the focused box to the top edge and leaves a grey gap; this
 * keeps the form in the visible area above the keyboard instead.
 */
export function useAuthViewport() {
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.authPage = "";

    const meta = document.querySelector('meta[name="viewport"]');
    const previousMeta = meta?.getAttribute("content");
    meta?.setAttribute("content", RESIZE_VIEWPORT);

    const place = () => {
      const sheet = document.querySelector("[data-auth-sheet]");
      const viewport = window.visualViewport;
      if (!(sheet instanceof HTMLElement) || !viewport) return;
      const visible = viewport.height >= 240;
      sheet.style.transform = visible ? `translateY(${Math.max(0, viewport.offsetTop)}px)` : "";
      sheet.style.height = visible ? `${Math.round(viewport.height)}px` : "100%";
    };

    place();
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);

    return () => {
      delete html.dataset.authPage;
      const sheet = document.querySelector("[data-auth-sheet]");
      if (sheet instanceof HTMLElement) {
        sheet.style.transform = "";
        sheet.style.height = "";
      }
      if (previousMeta) meta?.setAttribute("content", previousMeta);
      window.visualViewport?.removeEventListener("resize", place);
      window.visualViewport?.removeEventListener("scroll", place);
    };
  }, []);
}
