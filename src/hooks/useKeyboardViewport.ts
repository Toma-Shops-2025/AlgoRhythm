import { useEffect } from "react";

/**
 * Size the page to the visible screen while the mobile keyboard is open.
 * iOS otherwise scrolls the layout viewport and leaves a blank gap over the form.
 */
export function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;

    const apply = () => {
      root.style.setProperty("--vvh", `${Math.round(viewport.height)}px`);
      const keyboardOpen = window.innerHeight - viewport.height - viewport.offsetTop > 80;
      root.toggleAttribute("data-keyboard-open", keyboardOpen);
      if (keyboardOpen && viewport.offsetTop > 0) window.scrollTo(0, 0);
    };

    apply();
    viewport.addEventListener("resize", apply);
    viewport.addEventListener("scroll", apply);
    return () => {
      viewport.removeEventListener("resize", apply);
      viewport.removeEventListener("scroll", apply);
      root.style.removeProperty("--vvh");
      root.removeAttribute("data-keyboard-open");
    };
  }, []);
}
