"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  Download,
  ExternalLink,
  Eye,
  GripVertical,
  LayoutGrid,
  MessageSquareQuote,
  Monitor,
  PhoneCall,
  Plus,
  Redo2,
  Rocket,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Trash2,
  Undo2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useStore } from "zustand";
import { publishSiteAction } from "@/app/dashboard/editor/actions";
import type { SectionEditorContext } from "@/lib/editable-bridge";
import { compileSiteToSingleHtml } from "@/lib/export-single-html";
import type { PageSection, SiteConfig } from "@/lib/site-schema";
import { ContactDeliverySection } from "@/Renderer/sections/contact-delivery-section";
import { FeaturesSection } from "@/Renderer/sections/features-section";
import { HeroSection } from "@/Renderer/sections/hero-section";
import { OrderFormSection } from "@/Renderer/sections/order-form-section";
import { ReviewsSection } from "@/Renderer/sections/reviews-section";
import { type SectionType, useEditorStore } from "@/store/editor-store";
import { HtmlPreviewModal } from "./html-preview-modal";
import { InlineEditableText } from "./inline-editable-text";
import { InspectorPanel } from "./inspector-panel";
import { NewShopModal } from "./new-shop-modal";
import { SortableCanvasSection } from "./sortable-canvas-section";

interface VisualEditorProps {
  initialSite: SiteConfig;
  allDomains: string[];
}

const LAYER_LABELS: Record<SectionType, string> = {
  hero: "Hero Banner",
  features: "Features Grid",
  reviews: "Customer Reviews",
  order_form: "Order Form",
  contact_delivery: "Contact & Delivery",
};

const ADD_SECTION_OPTIONS: readonly {
  type: SectionType;
  label: string;
}[] = [
  { type: "hero", label: "Hero Banner" },
  { type: "features", label: "Features Grid" },
  { type: "reviews", label: "Customer Reviews" },
  { type: "order_form", label: "COD Order Form" },
  { type: "contact_delivery", label: "Contact & Delivery" },
];

function SectionTypeIcon({ type }: { type: SectionType }) {
  switch (type) {
    case "hero":
      return <Sparkles className="h-3.5 w-3.5 text-orange-500" />;
    case "features":
      return <LayoutGrid className="h-3.5 w-3.5 text-orange-500" />;
    case "reviews":
      return <MessageSquareQuote className="h-3.5 w-3.5 text-orange-500" />;
    case "order_form":
      return <ShoppingBag className="h-3.5 w-3.5 text-orange-500" />;
    case "contact_delivery":
      return <PhoneCall className="h-3.5 w-3.5 text-orange-500" />;
  }
}

function SortableLayerItem({
  section,
  isSelected,
  onSelect,
  onDuplicate,
  onDelete,
}: {
  section: PageSection;
  isSelected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: section.id });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center justify-between rounded-md border px-2.5 py-2 text-xs ${
        isSelected
          ? "border-orange-500 bg-zinc-900 text-white"
          : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab text-zinc-500 hover:text-zinc-200 active:cursor-grabbing"
          aria-label="Drag layer to reorder"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onSelect}
          className="min-w-0 flex-1 truncate text-left font-medium"
        >
          {LAYER_LABELS[section.type]}
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          title="Duplicate"
          aria-label="Duplicate section"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-red-400"
          title="Delete"
          aria-label="Delete section"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function VisualEditor({ initialSite, allDomains }: VisualEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isNewShopOpen, setIsNewShopOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const site = useEditorStore((s) => s.site);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const viewport = useEditorStore((s) => s.viewport);
  const isDirty = useEditorStore((s) => s.isDirty);

  const initSite = useEditorStore((s) => s.initSite);
  const selectSection = useEditorStore((s) => s.selectSection);
  const setViewport = useEditorStore((s) => s.setViewport);
  const markClean = useEditorStore((s) => s.markClean);
  const updateShopMeta = useEditorStore((s) => s.updateShopMeta);
  const updateSection = useEditorStore((s) => s.updateSection);
  const addSection = useEditorStore((s) => s.addSection);
  const removeSection = useEditorStore((s) => s.removeSection);
  const duplicateSection = useEditorStore((s) => s.duplicateSection);
  const moveSection = useEditorStore((s) => s.moveSection);
  const reorderSections = useEditorStore((s) => s.reorderSections);

  const pastCount = useStore(
    useEditorStore.temporal,
    (s) => s.pastStates.length,
  );
  const futureCount = useStore(
    useEditorStore.temporal,
    (s) => s.futureStates.length,
  );

  useEffect(() => {
    initSite(initialSite);
    useEditorStore.temporal.getState().clear();
  }, [initialSite, initSite]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y (skipped while typing inside form inputs)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable)
      ) {
        return;
      }

      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        useEditorStore.temporal.getState().undo();
      } else if (
        e.key.toLowerCase() === "y" ||
        (e.key.toLowerCase() === "z" && e.shiftKey)
      ) {
        e.preventDefault();
        useEditorStore.temporal.getState().redo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const compiledHtml = useMemo(() => {
    if (!site || !isPreviewOpen) return "";
    return compileSiteToSingleHtml(site, new Date().getFullYear());
  }, [site, isPreviewOpen]);

  if (!site) return null;

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";
  const liveUrl = `http://${site.subdomain}.${rootDomain}`;
  const sectionIds = site.sections.map((s) => s.id);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderSections(String(active.id), String(over.id));
    }
  }

  function handlePublish() {
    if (!site) return;
    setStatusMsg(null);
    startTransition(async () => {
      const res = await publishSiteAction(site);
      if (res.ok) {
        markClean();
        setStatusMsg("Published live");
        setTimeout(() => setStatusMsg(null), 2500);
      } else {
        setStatusMsg(res.error ?? "Publish failed");
      }
    });
  }

  function handleExportHtml() {
    if (!site) return;
    const html = compileSiteToSingleHtml(site, new Date().getFullYear());
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${site.subdomain}-landing.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMsg(`Exported ${site.subdomain}-landing.html`);
    setTimeout(() => setStatusMsg(null), 2500);
  }

  function createEditorContext(
    sectionId: string,
    isSelected: boolean,
  ): SectionEditorContext {
    return {
      isSelected,
      renderEditable: (slot) => (
        <InlineEditableText
          value={slot.value}
          onCommit={slot.onCommit}
          isSectionSelected={isSelected}
          onRequestSelect={() => selectSection(sectionId)}
          as={slot.as}
          multiline={slot.multiline}
          placeholder={slot.placeholder}
          className={slot.className}
          ariaLabel={slot.ariaLabel}
        />
      ),
    };
  }

  const canvasThemeVars = {
    "--brand-primary": site.theme.primaryColor,
    "--brand-surface": site.theme.surfaceColor,
  } as CSSProperties;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* TOP TOOLBAR */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-800 px-4">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-white">
            <Store className="h-4 w-4 text-orange-500" />
            Page Studio
          </span>

          <select
            value={site.subdomain}
            aria-label="Select shop subdomain"
            onChange={(e) =>
              router.push(`/dashboard/editor?shop=${e.target.value}`)
            }
            className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-100 outline-none focus:border-orange-500"
          >
            {allDomains.map((d) => (
              <option key={d} value={d}>
                {d}.{rootDomain}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsNewShopOpen(true)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-zinc-100 hover:border-orange-500 hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5 text-orange-500" />
            New Shop
          </button>

          {isDirty && (
            <span className="rounded bg-amber-950 px-2 py-0.5 text-[11px] font-medium text-amber-300">
              Unsaved
            </span>
          )}
          {statusMsg && (
            <span className="rounded bg-emerald-950 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              {statusMsg}
            </span>
          )}
        </div>

        {/* Center: Viewport + Undo/Redo */}
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`rounded px-2 py-1 ${
                viewport === "desktop"
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400"
              }`}
              title="Desktop View"
              aria-label="Desktop View"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`rounded px-2 py-1 ${
                viewport === "mobile"
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400"
              }`}
              title="Mobile View"
              aria-label="Mobile View"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>

          <div className="flex rounded-md border border-zinc-800 bg-zinc-900 p-0.5">
            <button
              type="button"
              disabled={pastCount === 0}
              onClick={() => useEditorStore.temporal.getState().undo()}
              className="rounded px-2 py-1 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30"
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={futureCount === 0}
              onClick={() => useEditorStore.temporal.getState().redo()}
              className="rounded px-2 py-1 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30"
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Single-HTML Preview/Export + Live Site + Publish */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            title="Preview standalone Single-HTML output"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Preview HTML</span>
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
            title="Download standalone .html landing page"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Export HTML</span>
          </button>

          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
          >
            <span className="hidden md:inline">Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            disabled={isPending}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 rounded-md bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-orange-500 disabled:opacity-50"
          >
            <Rocket className="h-3.5 w-3.5" />
            {isPending ? "Publishing..." : "Publish"}
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN STUDIO */}
      <div className="flex min-h-0 flex-1">
        {/* LEFT SIDEBAR: LAYERS + ADD BLOCKS */}
        <aside className="flex w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Page Layers (Drag to Reorder)
          </p>

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
            <DndContext
              id="editor-layers-dnd"
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sectionIds}
                strategy={verticalListSortingStrategy}
              >
                {site.sections.map((section) => (
                  <SortableLayerItem
                    key={section.id}
                    section={section}
                    isSelected={selectedSectionId === section.id}
                    onSelect={() => selectSection(section.id)}
                    onDuplicate={() => duplicateSection(section.id)}
                    onDelete={() => removeSection(section.id)}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>

          <div className="border-t border-zinc-800 pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Add Section
            </p>
            <div className="grid gap-1.5">
              {ADD_SECTION_OPTIONS.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => addSection(item.type)}
                  className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800"
                >
                  <SectionTypeIcon type={item.type} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER CANVAS: DIRECT ON-CANVAS DND + INLINE TEXT EDITING */}
        <main className="flex-1 overflow-y-auto bg-zinc-900 p-6">
          <div
            style={canvasThemeVars}
            className={`mx-auto min-h-full overflow-hidden rounded-xl border border-zinc-700 bg-[var(--brand-surface)] text-zinc-900 shadow-2xl transition-all duration-200 ${
              viewport === "mobile" ? "w-[390px]" : "w-full max-w-5xl"
            }`}
          >
            {/* Preview Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
              <InlineEditableText
                value={site.shopName}
                onCommit={(next) =>
                  updateShopMeta((s) => {
                    s.shopName = next;
                  })
                }
                isSectionSelected={true}
                as="span"
                placeholder="Shop Name"
                className="font-bold text-zinc-950"
                ariaLabel="Edit shop name"
              />
              <span className="rounded-md bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-white">
                অর্ডার করুন
              </span>
            </div>

            {/* Sortable Interactive Canvas Sections */}
            <DndContext
              id="editor-canvas-dnd"
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sectionIds}
                strategy={verticalListSortingStrategy}
              >
                {site.sections.map((section, idx) => {
                  const isSelected = selectedSectionId === section.id;
                  const context = createEditorContext(section.id, isSelected);

                  return (
                    <SortableCanvasSection
                      key={section.id}
                      section={section}
                      index={idx}
                      total={site.sections.length}
                      isSelected={isSelected}
                      onSelect={() => selectSection(section.id)}
                      onMoveUp={() => moveSection(section.id, "up")}
                      onMoveDown={() => moveSection(section.id, "down")}
                      onDuplicate={() => duplicateSection(section.id)}
                      onDelete={() => removeSection(section.id)}
                    >
                      {section.type === "hero" && (
                        <HeroSection
                          props={section.props}
                          product={site.product}
                          packages={site.packages}
                          editor={{
                            context,
                            onChange: (patch) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "hero") {
                                  Object.assign(sec.props, patch);
                                }
                              }),
                          }}
                        />
                      )}

                      {section.type === "features" && (
                        <FeaturesSection
                          props={section.props}
                          editor={{
                            context,
                            onChangeHeading: (heading) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "features") {
                                  sec.props.heading = heading;
                                }
                              }),
                            onChangeItem: (itemIdx, patch) =>
                              updateSection(section.id, (sec) => {
                                if (
                                  sec.type === "features" &&
                                  sec.props.items[itemIdx]
                                ) {
                                  Object.assign(
                                    sec.props.items[itemIdx],
                                    patch,
                                  );
                                }
                              }),
                          }}
                        />
                      )}

                      {section.type === "reviews" && (
                        <ReviewsSection
                          props={section.props}
                          editor={{
                            context,
                            onChangeHeading: (heading) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "reviews") {
                                  sec.props.heading = heading;
                                }
                              }),
                            onChangeSubheading: (subheading) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "reviews") {
                                  sec.props.subheading = subheading;
                                }
                              }),
                            onChangeReview: (reviewIdx, patch) =>
                              updateSection(section.id, (sec) => {
                                if (
                                  sec.type === "reviews" &&
                                  sec.props.reviews[reviewIdx]
                                ) {
                                  Object.assign(
                                    sec.props.reviews[reviewIdx],
                                    patch,
                                  );
                                }
                              }),
                          }}
                        />
                      )}

                      {section.type === "order_form" && (
                        <OrderFormSection
                          props={section.props}
                          product={site.product}
                          packages={site.packages}
                          deliveryZones={site.deliveryZones}
                          payment={site.payment}
                          subdomain={site.subdomain}
                          editor={{
                            context,
                            onChange: (patch) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "order_form") {
                                  Object.assign(sec.props, patch);
                                }
                              }),
                            onChangeFieldLabel: (fieldId, label) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type !== "order_form") return;
                                const target = sec.props.fields.find(
                                  (f) => f.id === fieldId,
                                );
                                if (target) target.label = label;
                              }),
                          }}
                        />
                      )}

                      {section.type === "contact_delivery" && (
                        <ContactDeliverySection
                          props={section.props}
                          editor={{
                            context,
                            onChange: (patch) =>
                              updateSection(section.id, (sec) => {
                                if (sec.type === "contact_delivery") {
                                  Object.assign(sec.props, patch);
                                }
                              }),
                            onChangeTimelineItem: (itemIdx, nextVal) =>
                              updateSection(section.id, (sec) => {
                                if (
                                  sec.type === "contact_delivery" &&
                                  sec.props.deliveryTimeline[itemIdx] !==
                                    undefined
                                ) {
                                  sec.props.deliveryTimeline[itemIdx] = nextVal;
                                }
                              }),
                          }}
                        />
                      )}
                    </SortableCanvasSection>
                  );
                })}
              </SortableContext>
            </DndContext>

            {site.sections.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center text-zinc-500">
                <p className="text-sm font-semibold">
                  No sections on this page
                </p>
                <p className="mt-1 text-xs">
                  Add a Hero, Features, Reviews, or Order Form from the left
                  panel.
                </p>
              </div>
            )}
          </div>
        </main>

        {/* RIGHT INSPECTOR */}
        <InspectorPanel />
      </div>

      {/* MODALS */}
      <NewShopModal
        isOpen={isNewShopOpen}
        rootDomain={rootDomain}
        onClose={() => setIsNewShopOpen(false)}
        onCreated={(newSubdomain) => {
          setIsNewShopOpen(false);
          router.push(`/dashboard/editor?shop=${newSubdomain}`);
          router.refresh();
        }}
      />

      <HtmlPreviewModal
        isOpen={isPreviewOpen}
        html={compiledHtml}
        subdomain={site.subdomain}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleExportHtml}
      />
    </div>
  );
}
