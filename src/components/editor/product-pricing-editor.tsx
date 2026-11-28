"use client";

import {
  Banknote,
  ChevronDown,
  ChevronRight,
  Plus,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import {
  InspectorGroup,
  StudioCurrencyInput,
  StudioTextarea,
  StudioTextInput,
} from "./inspector-primitives";

export function ProductPricingEditor() {
  const site = useEditorStore((s) => s.site);
  const activeFieldKey = useEditorStore((s) => s.activeFieldKey);
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);
  const updateShopMeta = useEditorStore((s) => s.updateShopMeta);
  const [expandedPkgId, setExpandedPkgId] = useState<string | null>(
    site?.packages[0]?.id ?? null,
  );

  if (!site) return null;

  return (
    <div>
      {/* Product Identity */}
      <InspectorGroup title="Product">
        <StudioTextInput
          fieldKey="productName"
          label="Product Name"
          value={site.product.name}
          onChange={(val) =>
            updateShopMeta((s) => {
              s.product.name = val;
            })
          }
        />
      </InspectorGroup>

      {/* Packages / Variants */}
      <InspectorGroup
        title="Packages"
        badge={site.packages.length}
        action={
          <button
            type="button"
            onClick={() =>
              updateShopMeta((s) => {
                const last = s.packages[s.packages.length - 1];
                const id = `pkg_${crypto.randomUUID().slice(0, 6)}`;
                s.packages.push({
                  id,
                  label: "নতুন প্যাকেজ",
                  regularPrice: last ? last.regularPrice + 400 : 1200,
                  offerPrice: last ? last.offerPrice + 300 : 990,
                });
                setExpandedPkgId(id);
              })
            }
            className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
          >
            <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
          </button>
        }
      >
        <div className="space-y-1.5">
          {site.packages.map((pkg, idx) => {
            const isPrimaryOfferSynced =
              idx === 0 && activeFieldKey === "offerPrice";
            const isOpen = expandedPkgId === pkg.id || isPrimaryOfferSynced;

            return (
              <div
                key={pkg.id}
                className={`rounded-[6px] border bg-[#181C24] ${
                  isPrimaryOfferSynced
                    ? "border-[#3B82F6]"
                    : "border-white/[0.08]"
                }`}
              >
                <div className="flex h-[30px] items-center justify-between gap-2 px-2">
                  <button
                    type="button"
                    onClick={() => setExpandedPkgId(isOpen ? null : pkg.id)}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                  >
                    {isOpen ? (
                      <ChevronDown
                        strokeWidth={1.5}
                        className="h-3 w-3 shrink-0 text-[#6B7280]"
                      />
                    ) : (
                      <ChevronRight
                        strokeWidth={1.5}
                        className="h-3 w-3 shrink-0 text-[#6B7280]"
                      />
                    )}
                    <span className="truncate text-[12px] font-medium text-[#F3F4F6]">
                      {pkg.label}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono text-[11px] tabular-nums text-[#60A5FA]">
                      ৳{pkg.offerPrice}
                    </span>
                    <button
                      type="button"
                      disabled={site.packages.length <= 1}
                      onClick={() =>
                        updateShopMeta((s) => {
                          if (s.packages.length <= 1) return;
                          s.packages.splice(idx, 1);
                          const first = s.packages[0];
                          if (first) {
                            s.product.unitLabel = first.label;
                            s.product.regularPrice = first.regularPrice;
                            s.product.offerPrice = first.offerPrice;
                          }
                        })
                      }
                      className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444] disabled:opacity-30"
                      aria-label={`Delete package ${pkg.label}`}
                    >
                      <Trash2 strokeWidth={1.5} className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-2 border-t border-white/[0.08] bg-[#12151B] p-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <StudioTextInput
                        fieldKey={`packages.${idx}.label`}
                        label="Label"
                        value={pkg.label}
                        onChange={(val) =>
                          updateShopMeta((s) => {
                            s.packages[idx].label = val;
                            if (idx === 0) s.product.unitLabel = val;
                          })
                        }
                      />
                      <StudioTextInput
                        fieldKey={`packages.${idx}.badge`}
                        label="Badge"
                        value={pkg.badge ?? ""}
                        placeholder="জনপ্রিয়"
                        onChange={(val) =>
                          updateShopMeta((s) => {
                            s.packages[idx].badge = val.trim() || undefined;
                          })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <StudioCurrencyInput
                        fieldKey={
                          idx === 0
                            ? "regularPrice"
                            : `packages.${idx}.regularPrice`
                        }
                        label="Regular Price"
                        value={pkg.regularPrice}
                        min={0}
                        onChange={(val) =>
                          updateShopMeta((s) => {
                            s.packages[idx].regularPrice = val;
                            if (idx === 0 && val > 0) {
                              s.product.regularPrice = val;
                            }
                          })
                        }
                      />
                      <StudioCurrencyInput
                        fieldKey={
                          idx === 0
                            ? "offerPrice"
                            : `packages.${idx}.offerPrice`
                        }
                        label="Offer Price"
                        value={pkg.offerPrice}
                        min={1}
                        onChange={(val) =>
                          updateShopMeta((s) => {
                            const safeVal = Math.max(1, val);
                            s.packages[idx].offerPrice = safeVal;
                            if (idx === 0) s.product.offerPrice = safeVal;
                          })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </InspectorGroup>

      {/* Delivery Zones */}
      <InspectorGroup
        title="Delivery Zones"
        badge={site.deliveryZones.length}
        action={
          <button
            type="button"
            onClick={() =>
              updateShopMeta((s) => {
                s.deliveryZones.push({
                  id: `zone_${crypto.randomUUID().slice(0, 6)}`,
                  label: "সাব-ঢাকা",
                  charge: 100,
                });
              })
            }
            className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
          >
            <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
          </button>
        }
      >
        <div className="space-y-1.5">
          {site.deliveryZones.map((zone, idx) => (
            <div
              key={zone.id}
              className="flex items-center gap-1.5 rounded-[6px] border border-white/[0.08] bg-[#181C24] p-1"
            >
              <input
                type="text"
                value={zone.label}
                aria-label="Delivery zone name"
                onFocus={() => setActiveFieldKey(`deliveryZones.${idx}.label`)}
                onBlur={() => setActiveFieldKey(null)}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.deliveryZones[idx].label = e.target.value;
                  })
                }
                className="h-[26px] min-w-0 flex-1 rounded-[4px] bg-[#12151B] px-2 text-[12px] text-[#F3F4F6] outline-none focus:ring-1 focus:ring-[#3B82F6]"
              />
              <div className="flex h-[26px] items-center rounded-[4px] border border-white/[0.08] bg-[#12151B] px-1.5 focus-within:border-[#3B82F6]">
                <span className="font-mono text-[11px] text-[#6B7280]">৳</span>
                <input
                  type="number"
                  min={0}
                  value={zone.charge}
                  aria-label="Delivery zone charge"
                  onFocus={() =>
                    setActiveFieldKey(`deliveryZones.${idx}.charge`)
                  }
                  onBlur={() => setActiveFieldKey(null)}
                  onChange={(e) =>
                    updateShopMeta((s) => {
                      const charge = Math.max(0, Number(e.target.value) || 0);
                      s.deliveryZones[idx].charge = charge;
                      if (idx === 0) s.product.deliveryInsideDhaka = charge;
                      if (idx === 1) s.product.deliveryOutsideDhaka = charge;
                    })
                  }
                  className="w-12 bg-transparent pl-1 font-mono text-[12px] tabular-nums text-[#F3F4F6] outline-none"
                />
              </div>
              <button
                type="button"
                disabled={site.deliveryZones.length <= 1}
                onClick={() =>
                  updateShopMeta((s) => {
                    if (s.deliveryZones.length <= 1) return;
                    s.deliveryZones.splice(idx, 1);
                  })
                }
                className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444] disabled:opacity-30"
                aria-label={`Remove ${zone.label}`}
              >
                <Trash2 strokeWidth={1.5} className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </InspectorGroup>

      {/* Payment Methods */}
      <InspectorGroup title="Payment">
        <div className="space-y-1.5">
          <label className="flex h-[32px] cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] text-[#F3F4F6]">
            <span className="flex items-center gap-2">
              <Banknote
                strokeWidth={1.5}
                className="h-3.5 w-3.5 text-[#22C55E]"
              />
              Cash on Delivery
            </span>
            <input
              type="checkbox"
              checked={site.payment.codEnabled}
              onChange={(e) =>
                updateShopMeta((s) => {
                  if (!e.target.checked && !s.payment.onlinePaymentEnabled) {
                    return;
                  }
                  s.payment.codEnabled = e.target.checked;
                })
              }
              className="accent-[#3B82F6]"
            />
          </label>

          <label className="flex h-[32px] cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] text-[#F3F4F6]">
            <span className="flex items-center gap-2">
              <Smartphone
                strokeWidth={1.5}
                className="h-3.5 w-3.5 text-[#60A5FA]"
              />
              bKash / Nagad Manual
            </span>
            <input
              type="checkbox"
              checked={site.payment.onlinePaymentEnabled}
              onChange={(e) =>
                updateShopMeta((s) => {
                  if (!e.target.checked && !s.payment.codEnabled) {
                    return;
                  }
                  s.payment.onlinePaymentEnabled = e.target.checked;
                  for (const section of s.sections) {
                    if (section.type === "order_form") {
                      section.props.allowOnlinePayment = e.target.checked;
                    }
                  }
                })
              }
              className="accent-[#3B82F6]"
            />
          </label>
        </div>

        {site.payment.onlinePaymentEnabled && (
          <div className="space-y-2 rounded-[6px] border border-white/[0.08] bg-[#0B0D10]/60 p-2.5">
            <StudioTextInput
              fieldKey="payment.label"
              label="Method Label"
              value={site.payment.onlinePaymentLabel}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.payment.onlinePaymentLabel = val;
                })
              }
            />
            <StudioTextInput
              fieldKey="payment.number"
              label="Account Number"
              value={site.payment.onlinePaymentNumber}
              mono
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.payment.onlinePaymentNumber = val;
                })
              }
            />
            <StudioTextarea
              fieldKey="payment.instructions"
              label="Instructions"
              rows={2}
              value={site.payment.onlinePaymentInstructions}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.payment.onlinePaymentInstructions = val;
                })
              }
            />
            <label className="flex h-[28px] cursor-pointer items-center justify-between text-[11px] text-[#9CA3AF]">
              <span>Require Transaction ID</span>
              <input
                type="checkbox"
                checked={site.payment.requireTransactionId}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.payment.requireTransactionId = e.target.checked;
                  })
                }
                className="accent-[#3B82F6]"
              />
            </label>
          </div>
        )}
      </InspectorGroup>
    </div>
  );
}
