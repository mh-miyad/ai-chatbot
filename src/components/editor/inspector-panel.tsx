"use client";

import { useEditorStore } from "@/store/editor-store";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const MATTE_SWATCHES = [
  "#c2410c", // Burnt Orange
  "#881337", // Deep Maroon
  "#14532d", // Forest Green
  "#1e3a8a", // Royal Slate Blue
  "#18181b", // Matte Charcoal
  "#7c2d12", // Terracotta
];

export function InspectorPanel() {
  const [tab, setTab] = useState<"section" | "product" | "theme">("section");
  const site = useEditorStore((s) => s.site);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const updateSection = useEditorStore((s) => s.updateSection);
  const updateShopMeta = useEditorStore((s) => s.updateShopMeta);

  if (!site) return null;

  const selected = site.sections.find((s) => s.id === selectedSectionId);

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-zinc-800 bg-zinc-950 text-zinc-100">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-zinc-800 text-xs font-semibold">
        {(["section", "product", "theme"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`py-3 uppercase tracking-wider transition-colors ${
              tab === item
                ? "border-b-2 border-orange-500 bg-zinc-900 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4 text-sm">
        {/* TAB 1: SECTION PROPS */}
        {tab === "section" &&
          (!selected ? (
            <p className="text-xs text-zinc-500">
              এডিট করতে ক্যানভাস থেকে যেকোনো একটি সেকশন সিলেক্ট করুন।
            </p>
          ) : selected.type === "hero" ? (
            <div className="space-y-4">
              <Field
                label="Badge Text"
                value={selected.props.badge}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "hero") sec.props.badge = val;
                  })
                }
              />
              <Field
                label="Headline"
                value={selected.props.headline}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "hero") sec.props.headline = val;
                  })
                }
              />
              <TextAreaField
                label="Subheadline"
                value={selected.props.subheadline}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "hero") sec.props.subheadline = val;
                  })
                }
              />
              <Field
                label="CTA Button Text"
                value={selected.props.ctaText}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "hero") sec.props.ctaText = val;
                  })
                }
              />
              <Field
                label="Product Image URL"
                value={selected.props.imageUrl}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "hero") sec.props.imageUrl = val;
                  })
                }
              />
            </div>
          ) : selected.type === "features" ? (
            <div className="space-y-4">
              <Field
                label="Section Heading"
                value={selected.props.heading}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "features") sec.props.heading = val;
                  })
                }
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-zinc-400">
                    Feature Cards ({selected.props.items.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selected.id, (sec) => {
                        if (sec.type === "features") {
                          sec.props.items.push({
                            title: "নতুন ফিচার",
                            description: "ফিচারের বিস্তারিত এখানে লিখুন।",
                          });
                        }
                      })
                    }
                    className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>

                {selected.props.items.map((item, index) => (
                  <div
                    key={index}
                    className="space-y-2 rounded-lg border border-zinc-800 bg-zinc-900 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-400">
                        Item #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection(selected.id, (sec) => {
                            if (sec.type === "features") {
                              sec.props.items.splice(index, 1);
                            }
                          })
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      value={item.title}
                      onChange={(e) =>
                        updateSection(selected.id, (sec) => {
                          if (sec.type === "features") {
                            sec.props.items[index].title = e.target.value;
                          }
                        })
                      }
                      className="w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                    />
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        updateSection(selected.id, (sec) => {
                          if (sec.type === "features") {
                            sec.props.items[index].description = e.target.value;
                          }
                        })
                      }
                      className="w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Field
                label="Order Form Heading"
                value={selected.props.heading}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "order_form") sec.props.heading = val;
                  })
                }
              />
              <TextAreaField
                label="Subtext"
                value={selected.props.subtext}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "order_form") sec.props.subtext = val;
                  })
                }
              />
              <Field
                label="Submit Button Label"
                value={selected.props.submitLabel}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "order_form") sec.props.submitLabel = val;
                  })
                }
              />
            </div>
          ))}

        {/* TAB 2: PRODUCT PRICING & DELIVERY */}
        {tab === "product" && (
          <div className="space-y-4">
            <Field
              label="Product Name"
              value={site.product.name}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.product.name = val;
                })
              }
            />
            <Field
              label="Unit / Package Label"
              value={site.product.unitLabel}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.product.unitLabel = val;
                })
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Regular Price (৳)"
                value={site.product.regularPrice}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.product.regularPrice = val;
                  })
                }
              />
              <NumberField
                label="Offer Price (৳)"
                value={site.product.offerPrice}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.product.offerPrice = val;
                  })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberField
                label="Inside Dhaka (৳)"
                value={site.product.deliveryInsideDhaka}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.product.deliveryInsideDhaka = val;
                  })
                }
              />
              <NumberField
                label="Outside Dhaka (৳)"
                value={site.product.deliveryOutsideDhaka}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.product.deliveryOutsideDhaka = val;
                  })
                }
              />
            </div>
          </div>
        )}

        {/* TAB 3: THEME & SEO */}
        {tab === "theme" && (
          <div className="space-y-4">
            <Field
              label="Shop Name"
              value={site.shopName}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.shopName = val;
                })
              }
            />

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-400">
                Brand Primary Color
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {MATTE_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      updateShopMeta((s) => {
                        s.theme.primaryColor = hex;
                      })
                    }
                    style={{ backgroundColor: hex }}
                    className={`h-7 w-7 rounded-md border-2 ${
                      site.theme.primaryColor.toLowerCase() === hex
                        ? "border-white"
                        : "border-transparent"
                    }`}
                  />
                ))}
                <input
                  type="color"
                  value={site.theme.primaryColor}
                  onChange={(e) =>
                    updateShopMeta((s) => {
                      s.theme.primaryColor = e.target.value;
                    })
                  }
                  className="h-7 w-9 cursor-pointer rounded border border-zinc-700 bg-zinc-900"
                />
              </div>
            </div>

            <Field
              label="SEO Title"
              value={site.seo.title}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.seo.title = val;
                })
              }
            />
            <TextAreaField
              label="SEO Description"
              value={site.seo.description}
              onChange={(val) =>
                updateShopMeta((s) => {
                  s.seo.description = val;
                })
              }
            />
          </div>
        )}
      </div>
    </aside>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-zinc-400">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-zinc-400">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-zinc-400">
        {label}
      </label>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
      />
    </div>
  );
}
