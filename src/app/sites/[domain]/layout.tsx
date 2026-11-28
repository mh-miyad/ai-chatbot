import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { type CSSProperties, type ReactNode, Suspense } from "react";
import { getSiteByDomain } from "@/lib/site-service";

interface SiteLayoutProps {
  children: ReactNode;
  params: Promise<{ domain: string }>;
}

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}): Promise<Metadata> {
  const { domain } = await params;
  const site = await getSiteByDomain(domain);

  if (!site) {
    return { title: "Shop Not Found" };
  }

  return {
    title: site.seo.title,
    description: site.seo.description,
    openGraph: {
      title: site.seo.title,
      description: site.seo.description,
      type: "website",
    },
  };
}

async function TenantShell({
  params,
  children,
}: {
  params: Promise<{ domain: string }>;
  children: ReactNode;
}) {
  const [{ domain }, currentYear] = await Promise.all([
    params,
    getCurrentYear(),
  ]);
  const site = await getSiteByDomain(domain);

  if (!site) {
    notFound();
  }

  const themeVars = {
    "--brand-primary": site.theme.primaryColor,
    "--brand-surface": site.theme.surfaceColor,
  } as CSSProperties;

  return (
    <div
      style={themeVars}
      className="min-h-screen bg-[var(--brand-surface)] text-zinc-900 antialiased"
    >
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold tracking-tight text-zinc-950">
            {site.shopName}
          </span>
          <a
            href="#order-section"
            className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            অর্ডার করুন
          </a>
        </div>
      </header>

      {children}

      <footer className="border-t border-zinc-200 bg-zinc-950 py-8 text-center text-sm text-zinc-400">
        <p>
          © {currentYear} {site.shopName}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default function SiteLayout({ children, params }: SiteLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen animate-pulse bg-zinc-50">
          <div className="h-16 border-b border-zinc-200 bg-white" />
        </div>
      }
    >
      <TenantShell params={params}>{children}</TenantShell>
    </Suspense>
  );
}
