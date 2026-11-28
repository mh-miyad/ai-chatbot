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
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  GripVertical,
  LayoutPanelLeft,
  Monitor,
  Plus,
  Redo2,
  Rocket,
  Smartphone,
  Trash2,
  Undo2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  useCallback,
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

const SECTION_META: Record<
  SectionType,
  { label: string; dotColor: string; shortTag: string }
> = {
  hero: { label: "Hero Banner", dotColor: "#60A5FA", shortTag: "hero" },
  features: { label: "Features", dotColor: "#9CA3AF", shortTag: "features" },
  reviews: { label: "Reviews", dotColor: "#60A5FA", shortTag: "reviews" },
  order_form: {
    label: "Order Form",
    dotColor: "#22C55E",
    shortTag: "order_form",
  },
  contact_delivery: {
    label: "Contact & Policy",
    dotColor: "#9CA3AF",
    shortTag: "contact",
  },
};

const ADD_SECTION_TYPES: readonly SectionType[] = [
  "hero",
  "features",
  "reviews",
  "order_form",
  "contact_delivery",
];

function SortableLayerRow({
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

  const meta = SECTION_META[section.type];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex h-[30px] items-center justify-between gap-1 rounded-[6px] border px-1.5 transition-colors ${
        isSelected
          ? "border-[#3B82F6]/60 bg-[#181C24] text-[#F3F4F6]"
          : "border-transparent bg-transparent text-[#9CA3AF] hover:border-white/[0.08] hover:bg-[#181C24]/50 hover:text-[#F3F4F6]"
      }`}
    >
      {isSelected && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-[#3B82F6]"
        />
      )}

      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex h-5 w-4 shrink-0 cursor-grab items-center justify-center text-[#6B7280] hover:text-[#F3F4F6] active:cursor-grabbing"
          aria-label="Drag layer to reorder"
        >
          <GripVertical strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>

        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: meta.dotColor }}
        />

        <button
          type="button"
          onClick={onSelect}
          className="min-w-0 flex-1 truncate text-left font-mono text-[12px]"
        >
          {meta.shortTag}
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-white/[0.08] hover:text-[#F3F4F6]"
          title="Duplicate"
          aria-label="Duplicate section"
        >
          <Copy strokeWidth={1.5} className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
          title="Delete"
          aria-label="Delete section"
        >
          <Trash2 strokeWidth={1.5} className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function VisualEditor({ initialSite, allDomains }: VisualEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [isNewShopOpen, setIsNewShopOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const site = useEditorStore((s) => s.site);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const activeFieldKey = useEditorStore((s) => s.activeFieldKey);
  const viewport = useEditorStore((s) => s.viewport);
  const isDirty = useEditorStore((s) => s.isDirty);

  const initSite = useEditorStore((s) => s.initSite);
  const selectSection = useEditorStore((s) => s.selectSection);
  const selectAdjacentSection = useEditorStore((s) => s.selectAdjacentSection);
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);
  const setInspectorTab = useEditorStore((s) => s.setInspectorTab);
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

  const handlePublish = useCallback(() => {
    const currentSite = useEditorStore.getState().site;
    if (!currentSite) return;
    setStatusNote(null);
    startTransition(async () => {
      const res = await publishSiteAction(currentSite);
      if (res.ok) {
        markClean();
        setStatusNote("PUBLISHED");
        setTimeout(() => setStatusNote(null), 2400);
      } else {
        setStatusNote(res.error ?? "PUBLISH FAILED");
      }
    });
  }, [markClean]);

  // Global Studio Keyboard Ergonomics
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      const keyLower = e.key.toLowerCase();

      // Always intercept Ctrl/Cmd+S to publish instead of opening browser Save dialog
      if (mod && keyLower === "s") {
        e.preventDefault();
        handlePublish();
        return;
      }

      const activeEl = document.activeElement;
      const isTypingTarget =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable);

      if (isTypingTarget) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (isPreviewOpen) {
          setIsPreviewOpen(false);
          return;
        }
        if (isNewShopOpen) {
          setIsNewShopOpen(false);
          return;
        }
        const state = useEditorStore.getState();
        if (state.activeFieldKey) {
          state.setActiveFieldKey(null);
        } else if (state.selectedSectionId) {
          state.selectSection(null);
        }
        return;
      }

      if (isPreviewOpen || isNewShopOpen) return;

      if (mod && keyLower === "z" && !e.shiftKey) {
        e.preventDefault();
        useEditorStore.temporal.getState().undo();
        return;
      }

      if (mod && (keyLower === "y" || (keyLower === "z" && e.shiftKey))) {
        e.preventDefault();
        useEditorStore.temporal.getState().redo();
        return;
      }

      if (mod && keyLower === "d") {
        const currentSelected = useEditorStore.getState().selectedSectionId;
        if (currentSelected) {
          e.preventDefault();
          duplicateSection(currentSelected);
        }
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        selectAdjacentSection("prev");
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectAdjacentSection("next");
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        const currentSelected = useEditorStore.getState().selectedSectionId;
        if (currentSelected) {
          e.preventDefault();
          removeSection(currentSelected);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    duplicateSection,
    handlePublish,
    isNewShopOpen,
    isPreviewOpen,
    removeSection,
    selectAdjacentSection,
  ]);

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
  const selectedSection =
    site.sections.find((s) => s.id === selectedSectionId) ?? null;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderSections(String(active.id), String(over.id));
    }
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
    setStatusNote("HTML EXPORTED");
    setTimeout(() => setStatusNote(null), 2400);
  }

  function createEditorContext(
    sectionId: string,
    isSelected: boolean,
  ): SectionEditorContext {
    return {
      isSelected,
      activeFieldKey: isSelected ? activeFieldKey : null,
      renderEditable: (slot) => (
        <InlineEditableText
          fieldKey={slot.fieldKey}
          value={slot.value}
          onCommit={slot.onCommit}
          isSectionSelected={isSelected}
          isFieldHighlighted={isSelected && activeFieldKey === slot.fieldKey}
          onRequestSelect={() => {
            selectSection(sectionId);
            setInspectorTab("element");
          }}
          onActiveFieldChange={(nextKey) => setActiveFieldKey(nextKey)}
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
    <div className="flex h-screen flex-col overflow-hidden bg-[#0B0D10] text-[#F3F4F6]">
      {/* COMPACT TOP BAR (44px, #12151B) */}
      <header className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#12151B] px-3">
        {/* Left: Workspace Icon + Shop Switcher + Status Pill */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 pr-1">
            <LayoutPanelLeft
              strokeWidth={1.5}
              className="h-[15px] w-[15px] text-[#60A5FA]"
            />
            <span className="text-[12px] font-semibold tracking-tight text-[#F3F4F6]">
              Studio
            </span>
          </div>

          <span className="h-4 w-px bg-white/[0.08]" />

          <select
            value={site.subdomain}
            aria-label="Select shop subdomain"
            onChange={(e) =>
              router.push(`/dashboard/editor?shop=${e.target.value}`)
            }
            className="h-[28px] rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[12px] text-[#F3F4F6] outline-none hover:border-white/[0.16] focus:border-[#3B82F6]"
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
            className="inline-flex h-[28px] items-center gap-1 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2 text-[12px] font-medium text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
            title="Create new subdomain shop"
          >
            <Plus strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>

          {/* Live / Edited Status Pill */}
          {isDirty ? (
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-[4px] border border-[#60A5FA]/25 bg-[#60A5FA]/10 px-2 font-mono text-[11px] tabular-nums text-[#60A5FA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" />
              EDITED
            </span>
          ) : (
            <span className="inline-flex h-[22px] items-center gap-1.5 rounded-[4px] border border-[#22C55E]/25 bg-[#22C55E]/10 px-2 font-mono text-[11px] tabular-nums text-[#22C55E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              LIVE
            </span>
          )}

          {statusNote && (
            <span className="hidden rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 py-0.5 font-mono text-[11px] text-[#9CA3AF] xl:inline">
              {statusNote}
            </span>
          )}
        </div>

        {/* Center: Viewport Segmented Switcher + Undo / Redo */}
        <div className="flex items-center gap-2">
          <div className="flex h-[28px] items-center rounded-[6px] border border-white/[0.08] bg-[#0B0D10] p-0.5 font-mono text-[11px] tabular-nums">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`inline-flex h-[22px] items-center gap-1.5 rounded-[4px] px-2 transition-colors ${
                viewport === "desktop"
                  ? "bg-[#181C24] text-[#F3F4F6]"
                  : "text-[#6B7280] hover:text-[#9CA3AF]"
              }`}
              title="Desktop 1024px"
              aria-label="Desktop 1024px viewport"
            >
              <Monitor strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span className="hidden md:inline">1024px</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`inline-flex h-[22px] items-center gap-1.5 rounded-[4px] px-2 transition-colors ${
                viewport === "mobile"
                  ? "bg-[#181C24] text-[#F3F4F6]"
                  : "text-[#6B7280] hover:text-[#9CA3AF]"
              }`}
              title="Mobile 390px"
              aria-label="Mobile 390px viewport"
            >
              <Smartphone strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span className="hidden md:inline">390px</span>
            </button>
          </div>

          <div className="flex h-[28px] items-center rounded-[6px] border border-white/[0.08] bg-[#0B0D10] p-0.5">
            <button
              type="button"
              disabled={pastCount === 0}
              onClick={() => useEditorStore.temporal.getState().undo()}
              className="inline-flex h-[22px] items-center gap-1 rounded-[4px] px-1.5 text-[#9CA3AF] hover:bg-[#181C24] hover:text-[#F3F4F6] disabled:opacity-30"
              title="Undo (Ctrl+Z)"
              aria-label="Undo (Ctrl+Z)"
            >
              <Undo2 strokeWidth={1.5} className="h-3.5 w-3.5" />
              {pastCount > 0 && (
                <span className="font-mono text-[10px] tabular-nums text-[#6B7280]">
                  {pastCount}
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={futureCount === 0}
              onClick={() => useEditorStore.temporal.getState().redo()}
              className="inline-flex h-[22px] items-center gap-1 rounded-[4px] px-1.5 text-[#9CA3AF] hover:bg-[#181C24] hover:text-[#F3F4F6] disabled:opacity-30"
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 strokeWidth={1.5} className="h-3.5 w-3.5" />
              {futureCount > 0 && (
                <span className="font-mono text-[10px] tabular-nums text-[#6B7280]">
                  {futureCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Right: Preview HTML, Export HTML, Live Link, Publish (#3B82F6 CTA) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] font-medium text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
            title="Preview standalone Single-HTML output"
          >
            <Eye strokeWidth={1.5} className="h-[15px] w-[15px]" />
            <span className="hidden xl:inline">Preview</span>
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] font-medium text-[#F3F4F6] hover:border-white/[0.16]"
            title="Export standalone .html file"
          >
            <Download strokeWidth={1.5} className="h-[15px] w-[15px]" />
            <span className="hidden lg:inline">Export HTML</span>
          </button>

          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] font-medium text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
            title={`Open ${liveUrl}`}
          >
            <span className="hidden md:inline">Live</span>
            <ExternalLink strokeWidth={1.5} className="h-[15px] w-[15px]" />
          </a>

          <button
            type="button"
            disabled={isPending}
            onClick={handlePublish}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[6px] bg-[#3B82F6] px-3 text-[12px] font-medium text-white transition-colors hover:bg-[#2563EB] disabled:opacity-50"
            title="Publish changes (Ctrl+S)"
          >
            <Rocket strokeWidth={1.5} className="h-[15px] w-[15px]" />
            <span>{isPending ? "Publishing..." : "Publish"}</span>
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN WORKSPACE */}
      <div className="flex min-h-0 flex-1">
        {/* LEFT LAYER TREE PANEL (240px, #12151B) */}
        <aside className="flex w-[240px] shrink-0 flex-col border-r border-white/[0.08] bg-[#12151B]">
          <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.08] px-3">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              Layers
            </span>
            <span className="rounded-[4px] bg-[#181C24] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#9CA3AF]">
              {site.sections.length}
            </span>
          </div>

          <div className="studio-scroll flex-1 space-y-1 overflow-y-auto p-2">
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
                  <SortableLayerRow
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

          {/* Add Section Technical Spec List */}
          <div className="border-t border-white/[0.08] p-2.5">
            <p className="mb-2 px-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-[#6B7280]">
              Add Section
            </p>
            <div className="space-y-1">
              {ADD_SECTION_TYPES.map((type) => {
                const meta = SECTION_META[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addSection(type)}
                    className="flex h-[32px] w-full items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#181C24]/50 px-2.5 text-[12px] text-[#9CA3AF] transition-colors hover:border-white/[0.16] hover:bg-[#181C24] hover:text-[#F3F4F6]"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: meta.dotColor }}
                      />
                      <span className="font-medium">{meta.label}</span>
                    </span>
                    <Plus
                      strokeWidth={1.5}
                      className="h-3.5 w-3.5 text-[#6B7280]"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER TECHNICAL CANVAS (#0B0D10 + 20px DOT GRID) */}
        <main
          onClick={() => {
            selectSection(null);
            setActiveFieldKey(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              selectSection(null);
              setActiveFieldKey(null);
            }
          }}
          className="studio-dot-grid studio-scroll flex-1 overflow-y-auto p-6"
        >
          <div
            style={canvasThemeVars}
            className={`mx-auto min-h-full overflow-hidden rounded-[8px] border border-white/[0.14] bg-[var(--brand-surface)] text-zinc-900 transition-all duration-150 ${
              viewport === "mobile" ? "w-[390px]" : "w-full max-w-[1024px]"
            }`}
          >
            {/* Preview Site Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
              <InlineEditableText
                fieldKey="shopName"
                value={site.shopName}
                onCommit={(next) =>
                  updateShopMeta((s) => {
                    s.shopName = next;
                  })
                }
                isSectionSelected={true}
                isFieldHighlighted={activeFieldKey === "shopName"}
                onRequestSelect={() => {
                  selectSection(null);
                  setInspectorTab("theme");
                }}
                onActiveFieldChange={(key) => setActiveFieldKey(key)}
                as="span"
                placeholder="Shop Name"
                className="font-bold text-zinc-950"
                ariaLabel="Edit shop name"
              />
              <span className="rounded-[6px] bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-white">
                অর্ডার করুন
              </span>
            </div>

            {/* Sortable 3-State Interactive Sections */}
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
                            onFocusPricingField: (fieldKey) => {
                              selectSection(section.id);
                              setInspectorTab("pricing");
                              setActiveFieldKey(fieldKey);
                            },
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
                <p className="text-sm font-semibold">No sections on canvas</p>
                <p className="mt-1 font-mono text-xs text-zinc-400">
                  Add a section from the left panel to begin.
                </p>
              </div>
            )}
          </div>
        </main>

        {/* RIGHT COLLAPSIBLE INSPECTOR (300px, #12151B) */}
        <InspectorPanel />
      </div>

      {/* BOTTOM TECHNICAL STATUS BAR (28px, #12151B, font-mono 11px) */}
      <footer className="flex h-[28px] shrink-0 items-center justify-between gap-3 border-t border-white/[0.08] bg-[#12151B] px-3 font-mono text-[11px] text-[#9CA3AF]">
        {/* Left: Interactive Selection Breadcrumb */}
        <nav
          aria-label="Selection breadcrumb"
          className="flex min-w-0 items-center gap-1"
        >
          <button
            type="button"
            onClick={() => {
              selectSection(null);
              setActiveFieldKey(null);
              setInspectorTab("theme");
            }}
            className="truncate rounded-[4px] px-1 py-0.5 text-[#9CA3AF] hover:bg-[#181C24] hover:text-[#F3F4F6]"
          >
            {site.subdomain}.localhost
          </button>

          {selectedSection && (
            <>
              <ChevronRight
                strokeWidth={1.5}
                className="h-3 w-3 shrink-0 text-[#6B7280]"
              />
              <button
                type="button"
                onClick={() => {
                  selectSection(selectedSection.id);
                  setActiveFieldKey(null);
                  setInspectorTab("element");
                }}
                className="truncate rounded-[4px] px-1 py-0.5 text-[#F3F4F6] hover:bg-[#181C24]"
              >
                {selectedSection.type}
              </button>
            </>
          )}

          {activeFieldKey && (
            <>
              <ChevronRight
                strokeWidth={1.5}
                className="h-3 w-3 shrink-0 text-[#6B7280]"
              />
              <span className="truncate rounded-[4px] bg-[#3B82F6]/15 px-1.5 py-0.5 text-[#60A5FA]">
                {activeFieldKey}
              </span>
            </>
          )}
        </nav>

        {/* Center: Keyboard Legend */}
        <div className="hidden items-center gap-2 text-[#6B7280] lg:flex">
          <span>⌘Z Undo</span>
          <span>·</span>
          <span>↑↓ Select</span>
          <span>·</span>
          <span>⌘D Dup</span>
          <span>·</span>
          <span>Del Remove</span>
          <span>·</span>
          <span>Esc Deselect</span>
        </div>

        {/* Right: Tabular Telemetry */}
        <div className="flex shrink-0 items-center gap-2 tabular-nums text-[#9CA3AF]">
          <span>{site.sections.length} sections</span>
          <span className="text-[#6B7280]">·</span>
          <span>{selectedSection ? "1 active" : "0 active"}</span>
          <span className="text-[#6B7280]">·</span>
          <span
            className={
              isPending
                ? "text-[#60A5FA]"
                : isDirty
                  ? "text-[#60A5FA]"
                  : "text-[#22C55E]"
            }
          >
            {isPending ? "Publishing" : isDirty ? "Modified" : "Ready"}
          </span>
        </div>
      </footer>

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
