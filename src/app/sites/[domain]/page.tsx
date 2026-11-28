import { notFound } from "next/navigation";

import { getSiteByDomain } from "@/lib/site-service";
import { SectionRenderer } from "@/Renderer/section-renderer";

interface TenantPageProps {
  params: Promise<{ domain: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function TenantSitePage({
  params,
  searchParams,
}: TenantPageProps) {
  const { domain } = await params;
  const query = await searchParams;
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
