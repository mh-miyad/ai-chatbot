"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createStarterSiteConfig } from "@/lib/shop-templates";
import {
  type CreateShopInput,
  CreateShopSchema,
  type SiteConfig,
  SiteConfigSchema,
} from "@/lib/site-schema";
import { saveSiteConfig, siteDomainExists } from "@/lib/site-service";

export interface PublishResult {
  ok: boolean;
  error?: string;
}

export interface CreateShopResult {
  ok: boolean;
  subdomain?: string;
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

  updateTag(`site-${saved.subdomain}`);
  updateTag("sites-list");
  revalidatePath(`/sites/${saved.subdomain}`, "layout");

  return { ok: true };
}

export async function createShopAction(
  payload: CreateShopInput,
): Promise<CreateShopResult> {
  const parsed = CreateShopSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid shop details",
    };
  }

  const alreadyExists = await siteDomainExists(parsed.data.subdomain);
  if (alreadyExists) {
    return {
      ok: false,
      error: `"${parsed.data.subdomain}" সাবডোমেইনটি ইতিমধ্যে তৈরি করা আছে। অন্য নাম ব্যবহার করুন।`,
    };
  }

  const starter = createStarterSiteConfig(parsed.data);
  const saved = await saveSiteConfig(starter);

  updateTag("sites-list");
  updateTag(`site-${saved.subdomain}`);
  revalidatePath(`/sites/${saved.subdomain}`, "layout");
  revalidatePath("/dashboard/editor");

  return { ok: true, subdomain: saved.subdomain };
}
