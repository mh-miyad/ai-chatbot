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
      return <Utensils strokeWidth={1.5} className="h-3.5 w-3.5" />;
    case "fashion":
      return <Shirt strokeWidth={1.5} className="h-3.5 w-3.5" />;
    case "electronics":
      return <Cpu strokeWidth={1.5} className="h-3.5 w-3.5" />;
    case "general":
      return <Store strokeWidth={1.5} className="h-3.5 w-3.5" />;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create New Shop"
    >
      <div className="w-full max-w-md rounded-[8px] border border-white/[0.16] bg-[#12151B] p-4 text-[#F3F4F6]">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div>
            <h2 className="text-[13px] font-semibold text-[#F3F4F6]">
              New Subdomain Shop
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
              Select starter spec and allocate tenant slug
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-[6px] text-[#9CA3AF] hover:bg-[#181C24] hover:text-[#F3F4F6]"
            aria-label="Close modal"
          >
            <X strokeWidth={1.5} className="h-3.5 w-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Starter Template Selection */}
          <div>
            <span className="block font-mono text-[11px] uppercase tracking-wider text-[#6B7280]">
              Starter Template
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {BUSINESS_TEMPLATE_OPTIONS.map((tpl) => {
                const active = businessType === tpl.type;
                return (
                  <button
                    key={tpl.type}
                    type="button"
                    onClick={() => setBusinessType(tpl.type)}
                    className={`flex flex-col items-start rounded-[6px] border p-2.5 text-left transition-colors ${
                      active
                        ? "border-[#3B82F6] bg-[#181C24] text-[#F3F4F6]"
                        : "border-white/[0.08] bg-[#0B0D10]/50 text-[#9CA3AF] hover:border-white/[0.16]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        style={{ backgroundColor: tpl.accentColor }}
                        className="flex h-6 w-6 items-center justify-center rounded-[4px] text-white"
                      >
                        <TemplateIcon type={tpl.type} />
                      </span>
                      <span className="text-[12px] font-medium text-[#F3F4F6]">
                        {tpl.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[#6B7280]">
                      {tpl.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Shop Name */}
          <label className="block text-[11px] font-medium text-[#9CA3AF]">
            Shop Name
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="যেমন: সুন্দরবন খাঁটি মধু ঘর"
              className="mt-1.5 h-[32px] w-full rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[13px] text-[#F3F4F6] placeholder-[#6B7280] outline-none focus:border-[#3B82F6]"
            />
          </label>

          {/* Subdomain Slug */}
          <div>
            <label className="block text-[11px] font-medium text-[#9CA3AF]">
              Subdomain Slug
              <div className="mt-1.5 flex h-[32px] items-center overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#181C24] focus-within:border-[#3B82F6]">
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) => setSubdomain(normalizeSlug(e.target.value))}
                  placeholder="honey-bd"
                  className="h-full min-w-0 flex-1 bg-transparent px-2.5 font-mono text-[12px] text-[#F3F4F6] placeholder-[#6B7280] outline-none"
                />
                <span className="flex h-full items-center border-l border-white/[0.08] bg-[#0B0D10] px-2.5 font-mono text-[11px] text-[#6B7280]">
                  .{rootDomain}
                </span>
              </div>
            </label>
            <p className="mt-1 font-mono text-[10px] text-[#6B7280]">
              a-z, 0-9, hyphen · reserved: www, app, api, admin
            </p>
          </div>

          {errorMsg && (
            <div className="rounded-[6px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-2.5 py-2 text-[12px] text-[#EF4444]">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-white/[0.08] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="h-[30px] rounded-[6px] border border-white/[0.08] bg-[#181C24] px-3 text-[12px] font-medium text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="h-[30px] rounded-[6px] bg-[#3B82F6] px-3.5 text-[12px] font-medium text-white hover:bg-[#2563EB] disabled:opacity-50"
            >
              {isPending ? "Creating..." : "Create Shop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
