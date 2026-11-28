"use client";

import { ArrowDown, ArrowUp, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { useEditorStore } from "@/store/editor-store";
import { OrderFieldsEditor } from "./order-fields-editor";
import { ProductPricingEditor } from "./product-pricing-editor";

const MATTE_SWATCHES = [
  "#c2410c",
  "#881337",
  "#14532d",
  "#1e3a8a",
  "#18181b",
  "#7c2d12",
];

const SURFACE_SWATCHES = [
  { hex: "#fafaf9", label: "Warm Stone" },
  { hex: "#ffffff", label: "Crisp White" },
  { hex: "#f4f4f5", label: "Cool Zinc" },
  { hex: "#f5f5f4", label: "Matte Linen" },
];

const RATING_STARS = [1, 2, 3, 4, 5] as const;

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
                            id: `feat_${crypto.randomUUID().slice(0, 6)}`,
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
                    key={item.id ?? `feat-idx-${index}`}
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
                        aria-label={`Delete item ${index + 1}`}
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
          ) : selected.type === "reviews" ? (
            <div className="space-y-4">
              <Field
                label="Section Heading"
                value={selected.props.heading}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "reviews") sec.props.heading = val;
                  })
                }
              />
              <Field
                label="Subheading"
                value={selected.props.subheading}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "reviews") sec.props.subheading = val;
                  })
                }
              />

              <div className="space-y-3 border-t border-zinc-800 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-zinc-400">
                    Customer Reviews ({selected.props.reviews.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selected.id, (sec) => {
                        if (sec.type === "reviews") {
                          sec.props.reviews.push({
                            id: `rev_${crypto.randomUUID().slice(0, 6)}`,
                            author: "নতুন ক্রেতা",
                            location: "ঢাকা",
                            rating: 5,
                            comment: "প্রোডাক্টের মান ও ডেলিভারি সার্ভিস খুবই ভালো।",
                            verified: true,
                          });
                        }
                      })
                    }
                    className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                  >
                    <Plus className="h-3 w-3" /> Add Review
                  </button>
                </div>

                {selected.props.reviews.map((review, idx) => (
                  <div
                    key={review.id}
                    className="space-y-2.5 rounded-lg border border-zinc-800 bg-zinc-900 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-400">
                        Review #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            updateSection(selected.id, (sec) => {
                              if (sec.type !== "reviews" || idx === 0) return;
                              const [moved] = sec.props.reviews.splice(idx, 1);
                              sec.props.reviews.splice(idx - 1, 0, moved);
                            })
                          }
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
                          aria-label="Move review up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === selected.props.reviews.length - 1}
                          onClick={() =>
                            updateSection(selected.id, (sec) => {
                              if (
                                sec.type !== "reviews" ||
                                idx >= sec.props.reviews.length - 1
                              )
                                return;
                              const [moved] = sec.props.reviews.splice(idx, 1);
                              sec.props.reviews.splice(idx + 1, 0, moved);
                            })
                          }
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30"
                          aria-label="Move review down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(selected.id, (sec) => {
                              if (sec.type === "reviews") {
                                sec.props.reviews.splice(idx, 1);
                              }
                            })
                          }
                          className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                          aria-label="Delete review"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={review.author}
                        placeholder="Author"
                        onChange={(e) =>
                          updateSection(selected.id, (sec) => {
                            if (sec.type === "reviews") {
                              sec.props.reviews[idx].author = e.target.value;
                            }
                          })
                        }
                        className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                      />
                      <input
                        type="text"
                        value={review.location}
                        placeholder="Location"
                        onChange={(e) =>
                          updateSection(selected.id, (sec) => {
                            if (sec.type === "reviews") {
                              sec.props.reviews[idx].location = e.target.value;
                            }
                          })
                        }
                        className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {RATING_STARS.map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              updateSection(selected.id, (sec) => {
                                if (sec.type === "reviews") {
                                  sec.props.reviews[idx].rating = star;
                                }
                              })
                            }
                            aria-label={`Set rating to ${star}`}
                            className="p-0.5"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                star <= review.rating
                                  ? "fill-orange-500 text-orange-500"
                                  : "text-zinc-600"
                              }`}
                            />
                          </button>
                        ))}
                      </div>

                      <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-zinc-300">
                        <input
                          type="checkbox"
                          checked={review.verified}
                          onChange={(e) =>
                            updateSection(selected.id, (sec) => {
                              if (sec.type === "reviews") {
                                sec.props.reviews[idx].verified =
                                  e.target.checked;
                              }
                            })
                          }
                          className="accent-orange-500"
                        />
                        Verified
                      </label>
                    </div>

                    <textarea
                      rows={2}
                      value={review.comment}
                      onChange={(e) =>
                        updateSection(selected.id, (sec) => {
                          if (sec.type === "reviews") {
                            sec.props.reviews[idx].comment = e.target.value;
                          }
                        })
                      }
                      className="w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : selected.type === "contact_delivery" ? (
            <div className="space-y-4">
              <Field
                label="Section Heading"
                value={selected.props.heading}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery")
                      sec.props.heading = val;
                  })
                }
              />
              <Field
                label="Hotline Phone"
                value={selected.props.phone}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") sec.props.phone = val;
                  })
                }
              />
              <Field
                label="WhatsApp Number / Link"
                value={selected.props.whatsappNumber}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") {
                      sec.props.whatsappNumber = val;
                    }
                  })
                }
              />
              <Field
                label="Facebook Page URL"
                value={selected.props.facebookUrl}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") {
                      sec.props.facebookUrl = val;
                    }
                  })
                }
              />
              <Field
                label="Business Hours"
                value={selected.props.businessHours}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") {
                      sec.props.businessHours = val;
                    }
                  })
                }
              />

              <div className="space-y-2 border-t border-zinc-800 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-zinc-400">
                    Delivery Timeline ({selected.props.deliveryTimeline.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selected.id, (sec) => {
                        if (sec.type === "contact_delivery") {
                          sec.props.deliveryTimeline.push(
                            "নতুন ডেলিভারি তথ্য যোগ করুন",
                          );
                        }
                      })
                    }
                    className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-700"
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                </div>

                {selected.props.deliveryTimeline.map((line, idx) => (
                  <div
                    key={`tl-${selected.id}-${idx}`}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={line}
                      onChange={(e) =>
                        updateSection(selected.id, (sec) => {
                          if (sec.type === "contact_delivery") {
                            sec.props.deliveryTimeline[idx] = e.target.value;
                          }
                        })
                      }
                      className="flex-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(selected.id, (sec) => {
                          if (sec.type === "contact_delivery") {
                            sec.props.deliveryTimeline.splice(idx, 1);
                          }
                        })
                      }
                      className="rounded p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                      aria-label={`Remove timeline bullet ${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <Field
                label="Return Policy Title"
                value={selected.props.returnPolicyTitle}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") {
                      sec.props.returnPolicyTitle = val;
                    }
                  })
                }
              />
              <TextAreaField
                label="Return / Replacement Policy"
                value={selected.props.returnPolicy}
                onChange={(val) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "contact_delivery") {
                      sec.props.returnPolicy = val;
                    }
                  })
                }
              />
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

              <OrderFieldsEditor
                sectionId={selected.id}
                fields={selected.props.fields}
                onChangeFields={(nextFields) =>
                  updateSection(selected.id, (sec) => {
                    if (sec.type === "order_form") {
                      sec.props.fields = nextFields;
                    }
                  })
                }
              />
            </div>
          ))}

        {/* TAB 2: PRODUCT PRICING, PACKAGES, DELIVERY ZONES & PAYMENT */}
        {tab === "product" && <ProductPricingEditor />}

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
              <span className="block text-xs font-semibold uppercase text-zinc-400">
                Brand Primary Color
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {MATTE_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select primary color ${hex}`}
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
                  aria-label="Custom brand primary color"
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

            <div>
              <span className="block text-xs font-semibold uppercase text-zinc-400">
                Matte Surface Background
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SURFACE_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() =>
                      updateShopMeta((s) => {
                        s.theme.surfaceColor = swatch.hex;
                      })
                    }
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-left text-xs ${
                      site.theme.surfaceColor.toLowerCase() === swatch.hex
                        ? "border-orange-500 bg-zinc-900 text-white"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: swatch.hex }}
                      className="h-4 w-4 rounded border border-zinc-600"
                    />
                    {swatch.label}
                  </button>
                ))}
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
    <label className="block text-xs font-semibold uppercase text-zinc-400">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
      />
    </label>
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
    <label className="block text-xs font-semibold uppercase text-zinc-400">
      {label}
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white outline-none focus:border-orange-500"
      />
    </label>
  );
}
