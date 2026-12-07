import { useEffect, useState } from "react";
import { Plus, User, Search, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { useFeedPreferences } from "@/hooks/useFeedPreferences";

type NavItem = {
  to: string;
  label: string;
  icon: typeof Home;
  primary?: boolean;
  authed?: boolean;
};

function isTextEntry(target: EventTarget | null) {
  if (target instanceof HTMLTextAreaElement) return true;
  if (!(target instanceof HTMLInputElement)) return false;
  return ![
    "checkbox",
    "radio",
    "file",
    "range",
    "button",
    "submit",
    "reset",
    "hidden",
  ].includes(target.type);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [textFocused, setTextFocused] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    const syncKeyboard = () => {
      if (!viewport) return;
      const overlap = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.style.setProperty("--keyboard-overlap", `${Math.round(overlap)}px`);
      const next = overlap > 80;
      setKeyboardOpen((open) => (open === next ? open : next));
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!isTextEntry(event.target)) return;
      setTextFocused(true);
      const field = event.target as HTMLElement;
      requestAnimationFrame(() => field.scrollIntoView({ block: "center" }));
    };
    const onFocusOut = () => {
      requestAnimationFrame(() => {
        if (!isTextEntry(document.activeElement)) setTextFocused(false);
      });
    };
    syncKeyboard();
    viewport?.addEventListener("resize", syncKeyboard);
    viewport?.addEventListener("scroll", syncKeyboard);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      viewport?.removeEventListener("resize", syncKeyboard);
      viewport?.removeEventListener("scroll", syncKeyboard);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      root.style.removeProperty("--keyboard-overlap");
    };
  }, []);

  return (
    <div className="relative min-h-dvh text-foreground">
      <main className="relative z-10 pb-[calc(5rem+var(--keyboard-overlap,0px))]">{children}</main>
      <BottomNav hidden={textFocused || keyboardOpen} />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/40 px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-muted-foreground bg-background/85">
      <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-3 gap-y-1">
        <a href="/terms" className="hover:text-foreground">Terms</a>
        <a href="/privacy" className="hover:text-foreground">Privacy</a>
        <a href="/guidelines" className="hover:text-foreground">Guidelines</a>
        <a href="/dmca" className="hover:text-foreground">DMCA</a>
        <a href="/refunds" className="hover:text-foreground">Refunds</a>
        <a href="/payouts" className="hover:text-foreground">Payouts</a>
        <a href="/contact" className="hover:text-foreground">Contact</a>
      </div>
    </footer>
  );
}

function BottomNav({ hidden }: { hidden: boolean }) {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const { user } = useAuth();
  const { preferences } = useFeedPreferences();

  const items: NavItem[] = [
    {
      to: preferences.startOnDiscover ? "/discover" : "/",
      label: preferences.startOnDiscover ? "Discover" : "Feed",
      icon: preferences.startOnDiscover ? Search : Home,
    },
    {
      to: preferences.startOnDiscover ? "/" : "/discover",
      label: preferences.startOnDiscover ? "For You" : "Discover",
      icon: preferences.startOnDiscover ? Home : Search,
    },
    { to: "/upload", label: "Post", icon: Plus, primary: true, authed: true },
    { to: "/me", label: "Me", icon: User, authed: true },
  ];

  return (
    <nav
      aria-hidden={hidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/85 backdrop-blur-xl",
        hidden && "invisible",
      )}
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 px-2 pb-[var(--safe-area-inset-bottom)]">
        {items.map(({ to, label, icon: Icon, primary, authed }) => {
          const target = authed && !user ? "/login" : to;
          const active = pathname === to;
          return (
            <li key={to} className="flex">
              <a
                href={target}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 py-3 text-[10px] uppercase tracking-[0.18em] transition-colors",
                  active ? "text-gold" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {primary ? (
                  <span className="grid h-9 w-9 place-items-center rounded-md bg-gradient-gold text-primary-foreground shadow-[0_0_24px_-4px_var(--gold)]">
                    <Icon className="h-5 w-5" />
                  </span>
                ) : (
                  <Icon className="h-5 w-5" />
                )}
                <span>{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}