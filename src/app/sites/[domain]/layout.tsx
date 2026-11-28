import { getSiteByDomain } from "@/lib/site-service";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";

interface SiteLayoutProps {
  children: ReactNode;
  params: Promise<{ domain: string }>;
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

export default async function SiteLayout({
  children,
  params,
}: SiteLayoutProps) {
  const { domain } = await params;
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
          © {new Date().getFullYear()} {site.shopName}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
