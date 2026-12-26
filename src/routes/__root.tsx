import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { MotionConfig } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { ViewportTester } from "@/components/preview/ViewportTester";
import { ClickFeedbackLayer, FireEmbers } from "@/components/site/Atmosphere";
import { CursorRing, MouseAmbientGlow, SmoothScroll } from "@/components/site/motion";
import { Toaster } from "@/components/ui/sonner";
import { SITE_URL } from "@/lib/content";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-sm bg-terracotta px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-terracotta-text"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold tracking-tight text-foreground">
          This page didn&apos;t load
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
            className="inline-flex items-center justify-center rounded-sm bg-terracotta px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-terracotta-text"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-line-strong bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-terracotta"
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
      { name: "theme-color", content: "#08080A" },
      { title: "Zobayer Hasan — Creative Web Developer & HSC Student" },
      {
        name: "description",
        content:
          "Zobayer Hasan is an HSC Science student at Bogura Government College exploring creative web development, UI/UX, and AI-assisted digital experiences.",
      },
      { name: "author", content: "Zobayer Hasan" },
      { property: "og:site_name", content: "Zobayer Hasan" },
      { property: "og:title", content: "Zobayer Hasan — Vibe Coder & Creative Technologist" },
      {
        property: "og:description",
        content: "Turning ideas into digital experiences.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: `${SITE_URL}/images/shot-zaily.webp` },
      {
        property: "og:image:alt",
        content: "Portfolio and digital project showcase of Zobayer Hasan",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@zobayer1706" },
      { name: "twitter:title", content: "Zobayer Hasan — Vibe Coder & Creative Technologist" },
      { name: "twitter:description", content: "Turning ideas into digital experiences." },
      { name: "twitter:image", content: `${SITE_URL}/images/shot-zaily.webp` },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Onest:wght@300;400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [showTester, setShowTester] = useState(false);

  const isPreviewRoute = pathname.startsWith("/preview");

  useEffect(() => {
    if (isPreviewRoute) {
      setShowTester(false);
      return;
    }

    const isStandalone =
      window.name === "zobayer-preview-frame" ||
      new URLSearchParams(window.location.search).has("standalone");
    const hostname = window.location.hostname;
    const isPreviewHost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".run.app") ||
      window.self !== window.top;
    const isDismissed = window.sessionStorage.getItem("hide-viewport-tester") === "1";

    setShowTester(!isStandalone && isPreviewHost && !isDismissed);
  }, [isPreviewRoute]);

  if (showTester && !isPreviewRoute) {
    return (
      <ViewportTester
        initialPath={pathname}
        onClose={() => {
          window.sessionStorage.setItem("hide-viewport-tester", "1");
          setShowTester(false);
        }}
      />
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        {!isPreviewRoute ? (
          <>
            <SmoothScroll />
            <FireEmbers />
            <MouseAmbientGlow />
            <CursorRing />
            <ClickFeedbackLayer />
          </>
        ) : null}
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Toaster theme="dark" position="bottom-center" />
      </MotionConfig>
    </QueryClientProvider>
  );
}
