import { useEffect } from "react";

const OVERLAY_VIEWPORT =
  "width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=overlays-content";

/**
 * Ask the phone to draw the keyboard over the page instead of resizing it.
 * Samsung's resize leaves a grey panel between the form and the keys.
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

    return () => {
      delete html.dataset.authPage;
      if (previousMeta) meta?.setAttribute("content", previousMeta);
      if (keyboard && previousOverlay !== undefined) keyboard.overlaysContent = previousOverlay;
    };
  }, []);
}
