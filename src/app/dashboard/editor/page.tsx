import { Suspense } from "react";
import { VisualEditor } from "@/components/editor/visual-editor";
import { getSiteByDomain, listSiteDomains } from "@/lib/site-service";

interface EditorPageProps {
  searchParams: Promise<{ shop?: string }>;
}

async function EditorLoader({ searchParams }: EditorPageProps) {
  const { shop } = await searchParams;
  const domains = await listSiteDomains();
  const targetDomain = shop && domains.includes(shop) ? shop : domains[0];

  if (!targetDomain) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0B0D10] font-mono text-[12px] text-[#6B7280]">
        No shops found.
      </div>
    );
  }

  const site = await getSiteByDomain(targetDomain);
  if (!site) return null;

  return <VisualEditor initialSite={site} allDomains={domains} />;
}

export default function EditorPage({ searchParams }: EditorPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#0B0D10] font-mono text-[12px] text-[#6B7280]">
          Loading Studio Workspace...
        </div>
      }
    >
      <EditorLoader searchParams={searchParams} />
    </Suspense>
  );
}
