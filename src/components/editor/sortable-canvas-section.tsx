"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { PageSection } from "@/lib/site-schema";

const SECTION_LABELS: Record<PageSection["type"], string> = {
  hero: "Hero Banner",
  features: "Features Grid",
  reviews: "Customer Reviews",
  order_form: "Order Form",
  contact_delivery: "Contact & Delivery",
};

interface SortableCanvasSectionProps {
  section: PageSection;
  index: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  children: ReactNode;
}

export function SortableCanvasSection({
  section,
  index,
  total,
  isSelected,
  onSelect,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onDelete,
  children,
}: SortableCanvasSectionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const chromeVisibility = isSelected
    ? "opacity-100 pointer-events-auto"
    : "opacity-0 pointer-events-none group-hover/section:opacity-100 group-hover/section:pointer-events-auto";

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Canvas wrapper selects section on click without nesting interactive roles over child controls
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) {
          onSelect();
        }
      }}
      className={`group/section relative transition-shadow ${
        isDragging
          ? "z-30 opacity-80 shadow-2xl ring-2 ring-orange-500"
          : isSelected
            ? "ring-2 ring-inset ring-orange-500"
            : "hover:ring-1 hover:ring-inset hover:ring-zinc-400"
      }`}
    >
      {/* Top-Left Section Badge */}
      <span
        className={`absolute top-2.5 left-2.5 z-20 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider transition-opacity ${
          isSelected
            ? "bg-orange-600 text-white opacity-100"
            : "bg-zinc-900 text-zinc-200 opacity-0 group-hover/section:opacity-100"
        }`}
      >
        {SECTION_LABELS[section.type]}
      </span>

      {/* Top-Right Matte Floating Section Action Bar */}
      <div
        className={`absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-950 p-1 text-zinc-200 shadow-lg transition-opacity ${chromeVisibility}`}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab rounded p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white active:cursor-grabbing"
          title="Drag section to reorder"
          aria-label="Drag section to reorder"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <div className="mx-0.5 h-3.5 w-px bg-zinc-800" />

        <button
          type="button"
          disabled={index === 0}
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          title="Move section up"
          aria-label="Move section up"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={index === total - 1}
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          title="Move section down"
          aria-label="Move section down"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>

        <div className="mx-0.5 h-3.5 w-px bg-zinc-800" />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded p-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white"
          title="Duplicate section"
          aria-label="Duplicate section"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded p-1.5 text-zinc-400 hover:bg-red-950 hover:text-red-400"
          title="Delete section"
          aria-label="Delete section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {children}
    </div>
  );
}
