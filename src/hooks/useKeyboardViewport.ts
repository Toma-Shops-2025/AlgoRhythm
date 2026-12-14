import { useEffect } from "react";

/**
 * Keep auth forms in the band above the mobile keyboard.
 * Samsung often does not shrink the visual viewport, so a focused field is
 * treated as the keyboard being open and the sheet is limited to the top
 * portion of the screen.
 */
export function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    let fullHeight = Math.max(viewport?.height ?? 0, window.innerHeight);

    const textFocused = () => {
      const active = document.activeElement;
      return active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement;
    };

    const apply = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const inner = window.innerHeight;
      fullHeight = Math.max(fullHeight, height, inner);
      const shrunk = fullHeight - height > 80 || fullHeight - inner > 80 || offsetTop > 40;
      const keyboardOpen = shrunk || textFocused();
      const visibleHeight = keyboardOpen && !shrunk
        ? Math.round(fullHeight * 0.46)
        : Math.round(height);
      root.style.setProperty("--vvh", `${visibleHeight}px`);
      root.style.setProperty("--vv-offset", `${Math.round(shrunk ? offsetTop : 0)}px`);
      root.toggleAttribute("data-keyboard-open", keyboardOpen);
      if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
    };

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    apply();
    viewport?.addEventListener("resize", apply);
    viewport?.addEventListener("scroll", apply);
    window.addEventListener("resize", apply);
    const onFocusOut = () => requestAnimationFrame(apply);
    document.addEventListener("focusin", apply);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      viewport?.removeEventListener("resize", apply);
      viewport?.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      document.removeEventListener("focusin", apply);
      document.removeEventListener("focusout", onFocusOut);
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--vv-offset");
      root.removeAttribute("data-keyboard-open");
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, []);
}
