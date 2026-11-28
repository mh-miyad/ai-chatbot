"use client";

import {
  Banknote,
  Package,
  Plus,
  Smartphone,
  Trash2,
  Truck,
} from "lucide-react";
import { useEditorStore } from "@/store/editor-store";

export function ProductPricingEditor() {
  const site = useEditorStore((s) => s.site);
  const updateShopMeta = useEditorStore((s) => s.updateShopMeta);

  if (!site) return null;

  return (
    <div className="space-y-6">
      {/* Product Name */}
      <div>
        <label className="block text-xs font-semibold uppercase text-zinc-400">
          Product Name
          <input
            type="text"
            value={site.product.name}
            onChange={(e) =>
              updateShopMeta((s) => {
                s.product.name = e.target.value;
              })
            }
            className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
          />
        </label>
      </div>

      {/* Product Packages / Variants */}
      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-zinc-400">
            <Package className="h-3.5 w-3.5 text-orange-500" />
            Packages ({site.packages.length})
          </span>
          <button
            type="button"
            onClick={() =>
              updateShopMeta((s) => {
                const last = s.packages[s.packages.length - 1];
                s.packages.push({
                  id: `pkg_${crypto.randomUUID().slice(0, 6)}`,
                  label: "নতুন প্যাকেজ",
                  regularPrice: last ? last.regularPrice + 400 : 1200,
                  offerPrice: last ? last.offerPrice + 300 : 990,
                });
              })
            }
            className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>

        <div className="space-y-2.5">
          {site.packages.map((pkg, idx) => (
            <div
              key={pkg.id}
              className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900 p-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-400">
                  Package #{idx + 1}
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
                  className="text-zinc-500 hover:text-red-400 disabled:opacity-30"
                  aria-label={`Delete package ${pkg.label}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] uppercase text-zinc-400">
                  Label
                  <input
                    type="text"
                    value={pkg.label}
                    onChange={(e) =>
                      updateShopMeta((s) => {
                        s.packages[idx].label = e.target.value;
                        if (idx === 0) s.product.unitLabel = e.target.value;
                      })
                    }
                    className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                  />
                </label>

                <label className="block text-[10px] uppercase text-zinc-400">
                  Badge (Optional)
                  <input
                    type="text"
                    value={pkg.badge ?? ""}
                    placeholder="জনপ্রিয়"
                    onChange={(e) =>
                      updateShopMeta((s) => {
                        const trimmed = e.target.value.trim();
                        s.packages[idx].badge = trimmed || undefined;
                      })
                    }
                    className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block text-[10px] uppercase text-zinc-400">
                  Regular (৳)
                  <input
                    type="number"
                    min={0}
                    value={pkg.regularPrice}
                    onChange={(e) =>
                      updateShopMeta((s) => {
                        const val = Math.max(0, Number(e.target.value) || 0);
                        s.packages[idx].regularPrice = val;
                        if (idx === 0 && val > 0) s.product.regularPrice = val;
                      })
                    }
                    className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                  />
                </label>

                <label className="block text-[10px] uppercase text-zinc-400">
                  Offer (৳)
                  <input
                    type="number"
                    min={1}
                    value={pkg.offerPrice}
                    onChange={(e) =>
                      updateShopMeta((s) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        s.packages[idx].offerPrice = val;
                        if (idx === 0) s.product.offerPrice = val;
                      })
                    }
                    className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Delivery Zones */}
      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-zinc-400">
            <Truck className="h-3.5 w-3.5 text-orange-500" />
            Delivery Zones ({site.deliveryZones.length})
          </span>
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
            className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
          >
            <Plus className="h-3 w-3" /> Add
          </button>
        </div>

        <div className="space-y-2">
          {site.deliveryZones.map((zone, idx) => (
            <div
              key={zone.id}
              className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 p-2"
            >
              <input
                type="text"
                value={zone.label}
                aria-label="Delivery zone name"
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.deliveryZones[idx].label = e.target.value;
                  })
                }
                className="min-w-0 flex-1 rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
              <div className="flex items-center rounded border border-zinc-700 bg-zinc-950 px-2">
                <span className="text-[11px] text-zinc-500">৳</span>
                <input
                  type="number"
                  min={0}
                  value={zone.charge}
                  aria-label="Delivery zone charge"
                  onChange={(e) =>
                    updateShopMeta((s) => {
                      const charge = Math.max(0, Number(e.target.value) || 0);
                      s.deliveryZones[idx].charge = charge;
                      if (idx === 0) s.product.deliveryInsideDhaka = charge;
                      if (idx === 1) s.product.deliveryOutsideDhaka = charge;
                    })
                  }
                  className="w-14 bg-transparent py-1.5 pl-1 text-xs text-white outline-none"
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
                className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400 disabled:opacity-30"
                aria-label={`Remove ${zone.label}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="space-y-3 border-t border-zinc-800 pt-4">
        <span className="block text-xs font-semibold uppercase text-zinc-400">
          Payment Methods
        </span>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs text-zinc-200">
          <span className="flex items-center gap-2 font-medium">
            <Banknote className="h-4 w-4 text-orange-500" />
            Cash on Delivery (COD)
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
            className="accent-orange-500"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-xs text-zinc-200">
          <span className="flex items-center gap-2 font-medium">
            <Smartphone className="h-4 w-4 text-orange-500" />
            Online / Manual (bKash / Nagad)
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
            className="accent-orange-500"
          />
        </label>

        {site.payment.onlinePaymentEnabled && (
          <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              Method Label
              <input
                type="text"
                value={site.payment.onlinePaymentLabel}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.payment.onlinePaymentLabel = e.target.value;
                  })
                }
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
            </label>

            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              bKash / Nagad Number
              <input
                type="text"
                value={site.payment.onlinePaymentNumber}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.payment.onlinePaymentNumber = e.target.value;
                  })
                }
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
            </label>

            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              Payment Instructions
              <textarea
                rows={2}
                value={site.payment.onlinePaymentInstructions}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.payment.onlinePaymentInstructions = e.target.value;
                  })
                }
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-xs text-zinc-200">
              <span>Require Transaction ID field</span>
              <input
                type="checkbox"
                checked={site.payment.requireTransactionId}
                onChange={(e) =>
                  updateShopMeta((s) => {
                    s.payment.requireTransactionId = e.target.checked;
                  })
                }
                className="accent-orange-500"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
