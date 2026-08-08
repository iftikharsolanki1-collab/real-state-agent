import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Compass, Home, PlusCircle, Bookmark, ArrowRight } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Navbar } from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

function NotFoundComponent() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-background px-4 py-16">
      <div className="shell max-w-xl text-center">
        {/* Glow Badge */}
        <div className="glow-ring rise-in inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card px-4 py-1.5 text-xs font-semibold text-primary">
          <Compass className="size-4 animate-spin-slow text-primary" />
          <span>404 — PAGE NOT FOUND</span>
        </div>

        {/* 404 Headline */}
        <h1
          className="rise-in mt-6 text-7xl font-black tracking-tight text-foreground sm:text-8xl"
          style={{ animationDelay: "60ms" }}
        >
          40<span className="text-primary">4</span>
        </h1>

        <h2
          className="rise-in mt-2 text-2xl font-bold text-foreground sm:text-3xl"
          style={{ animationDelay: "120ms" }}
        >
          Lost in the Directory?
        </h2>

        <p
          className="rise-in mx-auto mt-3 max-w-md text-sm text-muted-foreground sm:text-base"
          style={{ animationDelay: "180ms" }}
        >
          The page or product listing you are looking for doesn't exist, was moved, or has expired.
        </p>

        {/* Action Buttons */}
        <div
          className="rise-in mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "240ms" }}
        >
          <Link
            to="/"
            className="glow-ring inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
          >
            <Home className="size-4" />
            Explore Directory
          </Link>
          <Link
            to="/submit-tool"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
          >
            <PlusCircle className="size-4 text-primary" />
            Submit Product
          </Link>
          <Link
            to="/saved"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
          >
            <Bookmark className="size-4 text-muted-foreground" />
            Saved Items
          </Link>
        </div>

        {/* Suggested Categories */}
        <div
          className="rise-in mt-12 rounded-xl border border-border bg-card/60 p-6 text-left"
          style={{ animationDelay: "300ms" }}
        >
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Popular Categories
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {["B2B Automation", "AI Media", "SEO", "Developer Tools", "Marketing"].map((cat) => (
              <Link
                key={cat}
                to="/"
                className="inline-flex items-center gap-1 rounded-md border border-border bg-input px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                {cat}
                <ArrowRight className="size-3 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "Iqra Directory" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Iqra Directory — Curated B2B Software & AI Tools" },
      { property: "og:title", content: "Iqra Directory — Curated B2B Software & AI Tools" },
      { name: "twitter:title", content: "Iqra Directory — Curated B2B Software & AI Tools" },
      {
        name: "description",
        content:
          "Discover verified B2B automation, AI media, marketing, SEO and developer tools. Search, filter and compare pros and cons in seconds.",
      },
      {
        property: "og:description",
        content:
          "Discover verified B2B automation, AI media, marketing, SEO and developer tools. Search, filter and compare pros and cons in seconds.",
      },
      {
        name: "twitter:description",
        content:
          "Discover verified B2B automation, AI media, marketing, SEO and developer tools. Search, filter and compare pros and cons in seconds.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0b39b104-f442-47aa-a35b-659c12de1869/id-preview-65373f08--e96b2840-8c16-4d89-8f50-a0e901669c0a.lovable.app-1785663223383.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/0b39b104-f442-47aa-a35b-659c12de1869/id-preview-65373f08--e96b2840-8c16-4d89-8f50-a0e901669c0a.lovable.app-1785663223383.png",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@700;800;900&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
    scripts: [{ src: "https://checkout.razorpay.com/v1/checkout.js", defer: true }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* The Video Background */}
        <video autoPlay loop muted playsInline className="video-bg">
          <source src="/yellow-tech-loop.mp4" type="video/mp4" />
          <source src="/your-video-file.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    let isInitial = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (isInitial) return;
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });

    isInitial = false;

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-border py-8">
          <div className="shell text-sm text-muted-foreground">
            © {new Date().getFullYear()} Iqra Directory — the curated B2B software & AI tool index.
          </div>
        </footer>
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
