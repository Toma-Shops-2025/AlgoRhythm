import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Wordmark } from "@/components/Logo";
import { focusAuthField, useAuthViewport } from "@/hooks/useAuthViewport";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — AlgoRhythm" },
      { name: "description", content: "Sign in to AlgoRhythm to like, comment, follow, and post AI music and videos." },
      { property: "og:title", content: "Sign in — AlgoRhythm" },
      { property: "og:description", content: "Sign in to your AlgoRhythm account." },
      { property: "og:url", content: "https://myalgorhythm.online/login" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://myalgorhythm.online/login" }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  useAuthViewport();

  const onEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back");
    navigate({ to: "/" });
  };

  const onGoogle = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
    setLoading(false);
    if (error) toast.error(error.message ?? "Google sign-in failed");
  };

  return (
    <div
      data-auth-sheet
      className="overflow-y-auto overscroll-contain bg-background text-foreground"
    >
      <main className="mx-auto max-w-sm px-6 pb-8 pt-5">
        <Link to="/"><Wordmark /></Link>
        <h1 className="mt-5 text-3xl tracking-tight text-gradient-gold">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back to the feed.</p>

        <form onSubmit={onEmail} autoComplete="on" className="mt-5 space-y-3">
          <input type="email" name="email" autoComplete="email" required placeholder="Email" value={email} onPointerDown={(e) => { e.preventDefault(); focusAuthField(e.currentTarget); }} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-border bg-card px-4 py-3 text-sm outline-none focus:border-gold/50" />
          <input type="password" name="password" autoComplete="current-password" required placeholder="Password" value={password} onPointerDown={(e) => { e.preventDefault(); focusAuthField(e.currentTarget); }} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-border bg-card px-4 py-3 text-sm outline-none focus:border-gold/50" />
          <button disabled={loading} type="submit"
            className="w-full rounded-md bg-gradient-gold px-4 py-3 text-sm font-medium text-primary-foreground shadow-[0_0_24px_-6px_var(--gold)] disabled:opacity-50">
            Sign in
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={onGoogle}
          disabled={loading}
          className="w-full rounded-md border border-border bg-card px-4 py-3 text-sm hover:border-gold/40 disabled:opacity-50"
        >
          Continue with Google
        </button>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          No account? <Link to="/signup" className="text-gold">Create one</Link>
        </p>
      </main>
    </div>
  );
}

