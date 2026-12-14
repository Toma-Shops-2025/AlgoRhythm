import { useEffect } from "react";

/**
 * Keep auth forms inside the visible screen while the mobile keyboard is open.
 * Samsung and iOS both scroll the layout viewport and leave a blank gap; comparing
 * against innerHeight misses Samsung, because that value shrinks with the keyboard.
 */
export function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    let fullHeight = viewport?.height ?? window.innerHeight;

    const apply = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      fullHeight = Math.max(fullHeight, height);
      const keyboardOpen = fullHeight - height > 80 || offsetTop > 40;
      root.style.setProperty("--vvh", `${Math.round(height)}px`);
      root.style.setProperty("--vv-offset", `${Math.round(offsetTop)}px`);
      root.toggleAttribute("data-keyboard-open", keyboardOpen);
      if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
    };

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    apply();
    viewport?.addEventListener("resize", apply);
    viewport?.addEventListener("scroll", apply);
    window.addEventListener("resize", apply);

    const onFocus = (event: FocusEvent) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
      requestAnimationFrame(() => {
        apply();
        field.scrollIntoView({ block: "nearest", inline: "nearest" });
      });
    };
    document.addEventListener("focusin", onFocus);

    return () => {
      viewport?.removeEventListener("resize", apply);
      viewport?.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      document.removeEventListener("focusin", onFocus);
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--vv-offset");
      root.removeAttribute("data-keyboard-open");
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, []);
}
