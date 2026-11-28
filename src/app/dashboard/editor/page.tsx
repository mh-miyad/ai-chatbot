import { VisualEditor } from "@/components/editor/visual-editor";
import { getSiteByDomain, listSiteDomains } from "@/lib/site-service";
import { Suspense } from "react";

interface EditorPageProps {
  searchParams: Promise<{ shop?: string }>;
}

async function EditorLoader({ searchParams }: EditorPageProps) {
  const { shop } = await searchParams;
  const domains = await listSiteDomains();
  const targetDomain = shop && domains.includes(shop) ? shop : domains[0];

  if (!targetDomain) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-zinc-400">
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
        <div className="flex h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
          Loading Page Studio...
        </div>
      }
    >
      <EditorLoader searchParams={searchParams} />
    </Suspense>
  );
}
