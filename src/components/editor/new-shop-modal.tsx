"use client";

import { Cpu, Shirt, Store, Utensils, X } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";
import { createShopAction } from "@/app/dashboard/editor/actions";
import { BUSINESS_TEMPLATE_OPTIONS } from "@/lib/shop-templates";
import { type BusinessType, CreateShopSchema } from "@/lib/site-schema";

interface NewShopModalProps {
  isOpen: boolean;
  rootDomain: string;
  onClose: () => void;
  onCreated: (subdomain: string) => void;
}

function TemplateIcon({ type }: { type: BusinessType }) {
  switch (type) {
    case "food":
      return <Utensils className="h-4 w-4" />;
    case "fashion":
      return <Shirt className="h-4 w-4" />;
    case "electronics":
      return <Cpu className="h-4 w-4" />;
    case "general":
      return <Store className="h-4 w-4" />;
  }
}

function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "");
}

export function NewShopModal({
  isOpen,
  rootDomain,
  onClose,
  onCreated,
}: NewShopModalProps) {
  const [businessType, setBusinessType] = useState<BusinessType>("food");
  const [shopName, setShopName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = CreateShopSchema.safeParse({
      shopName,
      subdomain,
      businessType,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid shop details");
      return;
    }

    startTransition(async () => {
      const res = await createShopAction(parsed.data);
      if (!res.ok || !res.subdomain) {
        setErrorMsg(res.error ?? "শপ তৈরি করা যায়নি।");
        return;
      }

      setShopName("");
      setSubdomain("");
      setBusinessType("food");
      onCreated(res.subdomain);
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create New Shop"
    >
      <div className="w-full max-w-lg rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white">
              Create New Subdomain Shop
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Pick a starter template and launch instantly on its own subdomain.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Starter Template Selection */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Business Starter Template
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {BUSINESS_TEMPLATE_OPTIONS.map((tpl) => {
                const active = businessType === tpl.type;
                return (
                  <button
                    key={tpl.type}
                    type="button"
                    onClick={() => setBusinessType(tpl.type)}
                    className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                      active
                        ? "border-orange-500 bg-zinc-900 text-white"
                        : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: tpl.accentColor }}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                      >
                        <TemplateIcon type={tpl.type} />
                      </span>
                      <span className="text-xs font-bold">{tpl.label}</span>
                    </div>
                    <p className="mt-2 text-[11px] leading-snug text-zinc-400">
                      {tpl.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shop Name */}
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Shop Name
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="যেমন: সুন্দরবন খাঁটি মধু ঘর"
              className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-sm text-white outline-none focus:border-orange-500"
            />
          </label>

          {/* Subdomain Slug */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Subdomain Slug
              <div className="mt-1.5 flex items-center overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 focus-within:border-orange-500">
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) => setSubdomain(normalizeSlug(e.target.value))}
                  placeholder="honey-bd"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none"
                />
                <span className="border-l border-zinc-800 bg-zinc-950 px-3 py-2.5 font-mono text-xs text-zinc-400">
                  .{rootDomain}
                </span>
              </div>
            </label>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Lowercase letters, numbers, and hyphens only. Reserved: www, app,
              api, admin.
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-red-900 bg-red-950/60 px-3 py-2 text-xs font-medium text-red-300">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-50"
            >
              {isPending ? "Creating Shop..." : "Create & Open in Studio"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
