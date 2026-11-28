"use client";

import { FeaturesSection } from "@/Renderer/sections/features-section";
import { HeroSection } from "@/Renderer/sections/hero-section";
import { OrderFormSection } from "@/Renderer/sections/order-form-section";
import { publishSiteAction } from "@/app/dashboard/editor/actions";
import type { PageSection, SiteConfig } from "@/lib/site-schema";
import { useEditorStore } from "@/store/editor-store";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  ExternalLink,
  GripVertical,
  Monitor,
  Plus,
  Redo2,
  Rocket,
  Smartphone,
  Trash2,
  Undo2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type CSSProperties } from "react";
import { useStore } from "zustand";
import { InspectorPanel } from "./inspector-panel";

interface VisualEditorProps {
  initialSite: SiteConfig;
  allDomains: string[];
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
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-2 text-xs ${
        isSelected
          ? "border-orange-500 bg-zinc-900 text-white"
          : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-700"
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab text-zinc-500 hover:text-zinc-200 active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <span className="font-medium capitalize">
          {section.type.replace("_", " ")}
        </span>
      </div>

      <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          title="Duplicate"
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

  const site = useEditorStore((s) => s.site);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const viewport = useEditorStore((s) => s.viewport);
  const isDirty = useEditorStore((s) => s.isDirty);

  const initSite = useEditorStore((s) => s.initSite);
  const selectSection = useEditorStore((s) => s.selectSection);
  const setViewport = useEditorStore((s) => s.setViewport);
  const markClean = useEditorStore((s) => s.markClean);
  const addSection = useEditorStore((s) => s.addSection);
  const removeSection = useEditorStore((s) => s.removeSection);
  const duplicateSection = useEditorStore((s) => s.duplicateSection);
  const reorderSections = useEditorStore((s) => s.reorderSections);

  const pastCount = useStore(
    useEditorStore.temporal,
    (s) => s.pastStates.length,
  );
  const futureCount = useStore(
    useEditorStore.temporal,
    (s) => s.futureStates.length,
  );

  // শপ পাল্টালে স্টোর রিসেট + হিস্ট্রি ক্লিয়ার
  useEffect(() => {
    initSite(initialSite);
    useEditorStore.temporal.getState().clear();
  }, [initialSite, initSite]);

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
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

  if (!site) return null;

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000";
  const liveUrl = `http://${site.subdomain}.${rootDomain}`;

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

  const canvasThemeVars = {
    "--brand-primary": site.theme.primaryColor,
    "--brand-surface": site.theme.surfaceColor,
  } as CSSProperties;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* TOP TOOLBAR */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 px-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold tracking-tight text-white">
            Page Studio
          </span>
          <select
            value={site.subdomain}
            onChange={(e) =>
              router.push(`/dashboard/editor?shop=${e.target.value}`)
            }
            className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-100 outline-none"
          >
            {allDomains.map((d) => (
              <option key={d} value={d}>
                {d}.{rootDomain}
              </option>
            ))}
          </select>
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
            >
              <Undo2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={futureCount === 0}
              onClick={() => useEditorStore.temporal.getState().redo()}
              className="rounded px-2 py-1 text-zinc-300 hover:bg-zinc-800 disabled:opacity-30"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Live Link + Publish */}
        <div className="flex items-center gap-2">
          <a
            href={liveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-900"
          >
            Live Site <ExternalLink className="h-3.5 w-3.5" />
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
                items={site.sections.map((s) => s.id)}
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
              {(
                [
                  ["hero", "Hero Banner"],
                  ["features", "Features Grid"],
                  ["order_form", "COD Order Form"],
                ] as const
              ).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => addSection(type)}
                  className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800"
                >
                  <Plus className="h-3.5 w-3.5 text-orange-500" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER CANVAS */}
        <main className="flex-1 overflow-y-auto bg-zinc-900 p-6">
          <div
            style={canvasThemeVars}
            className={`mx-auto min-h-full overflow-hidden rounded-xl border border-zinc-700 bg-[var(--brand-surface)] text-zinc-900 shadow-2xl transition-all duration-200 ${
              viewport === "mobile" ? "w-[390px]" : "w-full max-w-5xl"
            }`}
          >
            {/* Preview Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
              <span className="font-bold text-zinc-950">{site.shopName}</span>
              <span className="rounded-md bg-[var(--brand-primary)] px-3 py-1 text-xs font-semibold text-white">
                অর্ডার করুন
              </span>
            </div>

            {/* Interactive Sections */}
            {site.sections.map((section) => {
              const isSelected = selectedSectionId === section.id;
              return (
                <div
                  key={section.id}
                  onClick={() => selectSection(section.id)}
                  className={`relative cursor-pointer transition-all ${
                    isSelected
                      ? "ring-2 ring-inset ring-orange-500"
                      : "hover:ring-1 hover:ring-inset hover:ring-zinc-400"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-2 left-2 z-10 rounded bg-orange-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {section.type}
                    </span>
                  )}

                  {section.type === "hero" && (
                    <HeroSection props={section.props} product={site.product} />
                  )}
                  {section.type === "features" && (
                    <FeaturesSection props={section.props} />
                  )}
                  {section.type === "order_form" && (
                    <div className="pointer-events-none opacity-95">
                      <OrderFormSection
                        props={section.props}
                        product={site.product}
                        subdomain={site.subdomain}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>

        {/* RIGHT INSPECTOR */}
        <InspectorPanel />
      </div>
    </div>
  );
}
