"use server";

import { SiteConfigSchema, type SiteConfig } from "@/lib/site-schema";
import { saveSiteConfig } from "@/lib/site-service";
import { revalidatePath, updateTag } from "next/cache";

export interface PublishResult {
  ok: boolean;
  error?: string;
}

export async function publishSiteAction(
  payload: SiteConfig,
): Promise<PublishResult> {
  const parsed = SiteConfigSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid site configuration",
    };
  }

  const saved = await saveSiteConfig(parsed.data);

  // শুধু এই সাবডোমেইনের ক্যাশ ইনস্ট্যান্ট ইনভ্যালিডেট হবে
  updateTag(`site-${saved.subdomain}`);
  updateTag("sites-list");
  revalidatePath(`/sites/${saved.subdomain}`, "layout");

  return { ok: true };
}
