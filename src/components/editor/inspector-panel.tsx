"use client";

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { type InspectorTab, useEditorStore } from "@/store/editor-store";
import {
  InspectorGroup,
  StudioTextarea,
  StudioTextInput,
} from "./inspector-primitives";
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
  { hex: "#fafaf9", label: "Stone" },
  { hex: "#ffffff", label: "White" },
  { hex: "#f4f4f5", label: "Zinc" },
  { hex: "#f5f5f4", label: "Linen" },
];

const RATING_STARS = [1, 2, 3, 4, 5] as const;

const TABS: readonly { id: InspectorTab; label: string }[] = [
  { id: "element", label: "Element" },
  { id: "pricing", label: "Pricing" },
  { id: "theme", label: "Theme" },
];

export function InspectorPanel() {
  const site = useEditorStore((s) => s.site);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const activeFieldKey = useEditorStore((s) => s.activeFieldKey);
  const inspectorTab = useEditorStore((s) => s.inspectorTab);
  const setInspectorTab = useEditorStore((s) => s.setInspectorTab);
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);
  const updateSection = useEditorStore((s) => s.updateSection);
  const updateShopMeta = useEditorStore((s) => s.updateShopMeta);

  const [expandedFeatureIdx, setExpandedFeatureIdx] = useState<number | null>(
    0,
  );
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  if (!site) return null;

  const selected = site.sections.find((s) => s.id === selectedSectionId);

  return (
    <aside className="flex h-full w-[300px] shrink-0 flex-col border-l border-white/[0.08] bg-[#12151B] text-[#F3F4F6]">
      {/* Compact Segmented Tabs (Element | Pricing | Theme) */}
      <div className="grid h-9 shrink-0 grid-cols-3 border-b border-white/[0.08]">
        {TABS.map((item) => {
          const active = inspectorTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setInspectorTab(item.id)}
              className={`relative text-[12px] font-medium transition-colors ${
                active
                  ? "text-[#F3F4F6]"
                  : "text-[#6B7280] hover:text-[#9CA3AF]"
              }`}
            >
              {item.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute right-3 bottom-0 left-3 h-[2px] bg-[#3B82F6]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Node Telemetry Strip */}
      {inspectorTab === "element" && selected && (
        <div className="flex h-7 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0B0D10]/70 px-3 font-mono text-[11px]">
          <span className="truncate text-[#9CA3AF]">
            {selected.type}{" "}
            <span className="text-[#6B7280]">#{selected.id}</span>
          </span>
          {activeFieldKey && (
            <span className="ml-2 shrink-0 rounded-[4px] bg-[#3B82F6]/15 px-1.5 py-0.5 text-[10px] text-[#60A5FA]">
              {activeFieldKey}
            </span>
          )}
        </div>
      )}

      <div className="studio-scroll flex-1 overflow-y-auto">
        {/* TAB 1: ELEMENT */}
        {inspectorTab === "element" &&
          (!selected ? (
            <div className="p-4 text-[12px] text-[#6B7280]">
              <p className="font-medium text-[#9CA3AF]">No section selected</p>
              <p className="mt-1 leading-relaxed">
                Click any section on the canvas or layer tree to inspect its
                properties, or switch to Theme to edit global shop settings.
              </p>
            </div>
          ) : selected.type === "hero" ? (
            <div>
              <InspectorGroup title="Content">
                <StudioTextInput
                  fieldKey="badge"
                  label="Badge"
                  value={selected.props.badge}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "hero") sec.props.badge = val;
                    })
                  }
                />
                <StudioTextarea
                  fieldKey="headline"
                  label="Headline"
                  rows={2}
                  value={selected.props.headline}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "hero") sec.props.headline = val;
                    })
                  }
                />
                <StudioTextarea
                  fieldKey="subheadline"
                  label="Subheadline"
                  rows={3}
                  value={selected.props.subheadline}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "hero") sec.props.subheadline = val;
                    })
                  }
                />
              </InspectorGroup>

              <InspectorGroup title="Action & Media">
                <StudioTextInput
                  fieldKey="ctaText"
                  label="CTA Button Label"
                  value={selected.props.ctaText}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "hero") sec.props.ctaText = val;
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="imageUrl"
                  label="Product Image URL"
                  value={selected.props.imageUrl}
                  mono
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "hero") sec.props.imageUrl = val;
                    })
                  }
                />
              </InspectorGroup>
            </div>
          ) : selected.type === "features" ? (
            <div>
              <InspectorGroup title="Header">
                <StudioTextInput
                  fieldKey="heading"
                  label="Section Heading"
                  value={selected.props.heading}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "features") sec.props.heading = val;
                    })
                  }
                />
              </InspectorGroup>

              <InspectorGroup
                title="Feature Items"
                badge={selected.props.items.length}
                action={
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selected.id, (sec) => {
                        if (sec.type === "features") {
                          const nextIdx = sec.props.items.length;
                          sec.props.items.push({
                            id: `feat_${crypto.randomUUID().slice(0, 6)}`,
                            title: "নতুন ফিচার",
                            description: "ফিচারের বিস্তারিত এখানে লিখুন।",
                          });
                          setExpandedFeatureIdx(nextIdx);
                        }
                      })
                    }
                    className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
                  >
                    <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
                  </button>
                }
              >
                <div className="space-y-1.5">
                  {selected.props.items.map((item, index) => {
                    const isSynced =
                      activeFieldKey === `items.${index}.title` ||
                      activeFieldKey === `items.${index}.description`;
                    const isOpen = expandedFeatureIdx === index || isSynced;

                    return (
                      <div
                        key={item.id ?? `feat-idx-${index}`}
                        className={`rounded-[6px] border bg-[#181C24] ${
                          isSynced ? "border-[#3B82F6]" : "border-white/[0.08]"
                        }`}
                      >
                        <div className="flex h-[30px] items-center justify-between gap-1.5 px-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedFeatureIdx(isOpen ? null : index)
                            }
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
                            <span className="font-mono text-[10px] tabular-nums text-[#6B7280]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="truncate text-[12px] text-[#F3F4F6]">
                              {item.title}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateSection(selected.id, (sec) => {
                                if (sec.type === "features") {
                                  sec.props.items.splice(index, 1);
                                }
                              })
                            }
                            className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
                            aria-label={`Delete item ${index + 1}`}
                          >
                            <Trash2 strokeWidth={1.5} className="h-3 w-3" />
                          </button>
                        </div>

                        {isOpen && (
                          <div className="space-y-2 border-t border-white/[0.08] bg-[#12151B] p-2.5">
                            <StudioTextInput
                              fieldKey={`items.${index}.title`}
                              label="Title"
                              value={item.title}
                              onChange={(val) =>
                                updateSection(selected.id, (sec) => {
                                  if (sec.type === "features") {
                                    sec.props.items[index].title = val;
                                  }
                                })
                              }
                            />
                            <StudioTextarea
                              fieldKey={`items.${index}.description`}
                              label="Description"
                              rows={2}
                              value={item.description}
                              onChange={(val) =>
                                updateSection(selected.id, (sec) => {
                                  if (sec.type === "features") {
                                    sec.props.items[index].description = val;
                                  }
                                })
                              }
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </InspectorGroup>
            </div>
          ) : selected.type === "reviews" ? (
            <div>
              <InspectorGroup title="Header">
                <StudioTextInput
                  fieldKey="heading"
                  label="Section Heading"
                  value={selected.props.heading}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "reviews") sec.props.heading = val;
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="subheading"
                  label="Subheading"
                  value={selected.props.subheading}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "reviews") sec.props.subheading = val;
                    })
                  }
                />
              </InspectorGroup>

              <InspectorGroup
                title="Reviews"
                badge={selected.props.reviews.length}
                action={
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selected.id, (sec) => {
                        if (sec.type === "reviews") {
                          const id = `rev_${crypto.randomUUID().slice(0, 6)}`;
                          sec.props.reviews.push({
                            id,
                            author: "নতুন ক্রেতা",
                            location: "ঢাকা",
                            rating: 5,
                            comment: "প্রোডাক্টের মান ও ডেলিভারি সার্ভিস খুবই ভালো।",
                            verified: true,
                          });
                          setExpandedReviewId(id);
                        }
                      })
                    }
                    className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
                  >
                    <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
                  </button>
                }
              >
                <div className="space-y-1.5">
                  {selected.props.reviews.map((review, idx) => {
                    const isSynced =
                      activeFieldKey === `reviews.${idx}.author` ||
                      activeFieldKey === `reviews.${idx}.location` ||
                      activeFieldKey === `reviews.${idx}.comment`;
                    const isOpen = expandedReviewId === review.id || isSynced;

                    return (
                      <div
                        key={review.id}
                        className={`rounded-[6px] border bg-[#181C24] ${
                          isSynced ? "border-[#3B82F6]" : "border-white/[0.08]"
                        }`}
                      >
                        <div className="flex h-[30px] items-center justify-between gap-1 px-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedReviewId(isOpen ? null : review.id)
                            }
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
                            <span className="truncate text-[12px] text-[#F3F4F6]">
                              {review.author}
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-[#60A5FA]">
                              {review.rating}.0
                            </span>
                          </button>

                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateSection(selected.id, (sec) => {
                                  if (sec.type !== "reviews" || idx === 0)
                                    return;
                                  const [moved] = sec.props.reviews.splice(
                                    idx,
                                    1,
                                  );
                                  sec.props.reviews.splice(idx - 1, 0, moved);
                                })
                              }
                              className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-white/[0.06] hover:text-[#F3F4F6] disabled:opacity-30"
                              aria-label="Move review up"
                            >
                              <ArrowUp strokeWidth={1.5} className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={
                                idx === selected.props.reviews.length - 1
                              }
                              onClick={() =>
                                updateSection(selected.id, (sec) => {
                                  if (
                                    sec.type !== "reviews" ||
                                    idx >= sec.props.reviews.length - 1
                                  )
                                    return;
                                  const [moved] = sec.props.reviews.splice(
                                    idx,
                                    1,
                                  );
                                  sec.props.reviews.splice(idx + 1, 0, moved);
                                })
                              }
                              className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-white/[0.06] hover:text-[#F3F4F6] disabled:opacity-30"
                              aria-label="Move review down"
                            >
                              <ArrowDown
                                strokeWidth={1.5}
                                className="h-3 w-3"
                              />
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
                              className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
                              aria-label="Delete review"
                            >
                              <Trash2 strokeWidth={1.5} className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="space-y-2 border-t border-white/[0.08] bg-[#12151B] p-2.5">
                            <div className="grid grid-cols-2 gap-2">
                              <StudioTextInput
                                fieldKey={`reviews.${idx}.author`}
                                label="Author"
                                value={review.author}
                                onChange={(val) =>
                                  updateSection(selected.id, (sec) => {
                                    if (sec.type === "reviews") {
                                      sec.props.reviews[idx].author = val;
                                    }
                                  })
                                }
                              />
                              <StudioTextInput
                                fieldKey={`reviews.${idx}.location`}
                                label="Location"
                                value={review.location}
                                onChange={(val) =>
                                  updateSection(selected.id, (sec) => {
                                    if (sec.type === "reviews") {
                                      sec.props.reviews[idx].location = val;
                                    }
                                  })
                                }
                              />
                            </div>

                            <div className="flex items-center justify-between pt-0.5">
                              <div className="flex items-center gap-0.5">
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
                                      strokeWidth={1.5}
                                      className={`h-3.5 w-3.5 ${
                                        star <= review.rating
                                          ? "fill-[#60A5FA] text-[#60A5FA]"
                                          : "text-[#6B7280]"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>

                              <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-[#9CA3AF]">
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
                                  className="accent-[#3B82F6]"
                                />
                                Verified
                              </label>
                            </div>

                            <StudioTextarea
                              fieldKey={`reviews.${idx}.comment`}
                              label="Comment"
                              rows={2}
                              value={review.comment}
                              onChange={(val) =>
                                updateSection(selected.id, (sec) => {
                                  if (sec.type === "reviews") {
                                    sec.props.reviews[idx].comment = val;
                                  }
                                })
                              }
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </InspectorGroup>
            </div>
          ) : selected.type === "contact_delivery" ? (
            <div>
              <InspectorGroup title="Contact Channels">
                <StudioTextInput
                  fieldKey="heading"
                  label="Section Heading"
                  value={selected.props.heading}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery")
                        sec.props.heading = val;
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="phone"
                  label="Hotline Phone"
                  value={selected.props.phone}
                  mono
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery")
                        sec.props.phone = val;
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="whatsappNumber"
                  label="WhatsApp Number"
                  value={selected.props.whatsappNumber}
                  mono
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery") {
                        sec.props.whatsappNumber = val;
                      }
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="facebookUrl"
                  label="Facebook Page URL"
                  value={selected.props.facebookUrl}
                  mono
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery") {
                        sec.props.facebookUrl = val;
                      }
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="businessHours"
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
              </InspectorGroup>

              <InspectorGroup
                title="Delivery Timeline"
                badge={selected.props.deliveryTimeline.length}
                action={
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
                    className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
                  >
                    <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
                  </button>
                }
              >
                <div className="space-y-1.5">
                  {selected.props.deliveryTimeline.map((line, idx) => {
                    const key = `deliveryTimeline.${idx}`;
                    const isSynced = activeFieldKey === key;
                    return (
                      <div
                        key={`tl-${selected.id}-${idx}`}
                        className={`flex items-center gap-1 rounded-[6px] ${
                          isSynced ? "ring-1 ring-[#3B82F6]" : ""
                        }`}
                      >
                        <input
                          type="text"
                          value={line}
                          onFocus={() => setActiveFieldKey(key)}
                          onBlur={() => setActiveFieldKey(null)}
                          onChange={(e) =>
                            updateSection(selected.id, (sec) => {
                              if (sec.type === "contact_delivery") {
                                sec.props.deliveryTimeline[idx] =
                                  e.target.value;
                              }
                            })
                          }
                          className="h-[28px] flex-1 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2 text-[12px] text-[#F3F4F6] outline-none focus:border-[#3B82F6]"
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
                          className="flex h-7 w-7 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
                          aria-label={`Remove timeline bullet ${idx + 1}`}
                        >
                          <Trash2 strokeWidth={1.5} className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </InspectorGroup>

              <InspectorGroup title="Return Policy">
                <StudioTextInput
                  fieldKey="returnPolicyTitle"
                  label="Policy Title"
                  value={selected.props.returnPolicyTitle}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery") {
                        sec.props.returnPolicyTitle = val;
                      }
                    })
                  }
                />
                <StudioTextarea
                  fieldKey="returnPolicy"
                  label="Policy Details"
                  rows={3}
                  value={selected.props.returnPolicy}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "contact_delivery") {
                        sec.props.returnPolicy = val;
                      }
                    })
                  }
                />
              </InspectorGroup>
            </div>
          ) : (
            <div>
              <InspectorGroup title="Form Copy">
                <StudioTextInput
                  fieldKey="heading"
                  label="Heading"
                  value={selected.props.heading}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "order_form") sec.props.heading = val;
                    })
                  }
                />
                <StudioTextarea
                  fieldKey="subtext"
                  label="Subtext"
                  rows={2}
                  value={selected.props.subtext}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "order_form") sec.props.subtext = val;
                    })
                  }
                />
                <StudioTextInput
                  fieldKey="submitLabel"
                  label="Submit Button Label"
                  value={selected.props.submitLabel}
                  onChange={(val) =>
                    updateSection(selected.id, (sec) => {
                      if (sec.type === "order_form")
                        sec.props.submitLabel = val;
                    })
                  }
                />
              </InspectorGroup>

              <InspectorGroup
                title="Form Fields"
                badge={selected.props.fields.length}
              >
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
              </InspectorGroup>
            </div>
          ))}

        {/* TAB 2: PRICING, PACKAGES, DELIVERY ZONES & PAYMENT */}
        {inspectorTab === "pricing" && <ProductPricingEditor />}

        {/* TAB 3: THEME & SEO */}
        {inspectorTab === "theme" && (
          <div>
            <InspectorGroup title="Brand Identity">
              <StudioTextInput
                fieldKey="shopName"
                label="Shop Name"
                value={site.shopName}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.shopName = val;
                  })
                }
              />

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-[#9CA3AF]">
                    Primary Palette
                  </span>
                  <span className="font-mono text-[11px] uppercase tabular-nums text-[#6B7280]">
                    {site.theme.primaryColor}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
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
                      className={`h-6 w-6 rounded-[4px] border ${
                        site.theme.primaryColor.toLowerCase() === hex
                          ? "border-white ring-1 ring-[#3B82F6]"
                          : "border-white/[0.16]"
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
                    className="h-6 w-8 cursor-pointer rounded-[4px] border border-white/[0.16] bg-[#181C24]"
                  />
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-[#9CA3AF]">
                  Surface Background
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {SURFACE_SWATCHES.map((swatch) => {
                    const active =
                      site.theme.surfaceColor.toLowerCase() === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() =>
                          updateShopMeta((s) => {
                            s.theme.surfaceColor = swatch.hex;
                          })
                        }
                        className={`flex h-[28px] items-center gap-2 rounded-[6px] border px-2 text-left text-[12px] transition-colors ${
                          active
                            ? "border-[#3B82F6] bg-[#181C24] text-[#F3F4F6]"
                            : "border-white/[0.08] bg-[#181C24]/50 text-[#9CA3AF] hover:border-white/[0.16]"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: swatch.hex }}
                          className="h-3.5 w-3.5 rounded-[3px] border border-white/20"
                        />
                        {swatch.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </InspectorGroup>

            <InspectorGroup title="SEO Metadata">
              <StudioTextInput
                fieldKey="seo.title"
                label="Meta Title"
                value={site.seo.title}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.seo.title = val;
                  })
                }
              />
              <StudioTextarea
                fieldKey="seo.description"
                label="Meta Description"
                rows={3}
                value={site.seo.description}
                onChange={(val) =>
                  updateShopMeta((s) => {
                    s.seo.description = val;
                  })
                }
              />
            </InspectorGroup>
          </div>
        )}
      </div>
    </aside>
  );
}
