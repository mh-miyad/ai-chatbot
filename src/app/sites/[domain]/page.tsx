import { SectionRenderer } from "@/Renderer/section-renderer";
import { getSiteByDomain } from "@/lib/site-service";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface TenantPageProps {
  params: Promise<{ domain: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function TenantSiteContent({ params, searchParams }: TenantPageProps) {
  const [{ domain }, query] = await Promise.all([params, searchParams]);
  const site = await getSiteByDomain(domain);

  if (!site) {
    notFound();
  }

  const utmSource =
    typeof query.utm_source === "string" ? query.utm_source : undefined;

  return (
    <SectionRenderer
      sections={site.sections}
      site={site}
      utmSource={utmSource}
    />
  );
}

function LandingPageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-8 px-4 py-12">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <div className="h-6 w-40 rounded bg-zinc-200" />
          <div className="h-10 w-full rounded bg-zinc-200" />
          <div className="h-20 w-5/6 rounded bg-zinc-200" />
          <div className="h-12 w-44 rounded-lg bg-zinc-300" />
        </div>
        <div className="h-80 rounded-xl bg-zinc-200" />
      </div>
    </div>
  );
}

export default function TenantSitePage({
  params,
  searchParams,
}: TenantPageProps) {
  return (
    <Suspense fallback={<LandingPageSkeleton />}>
      <TenantSiteContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
