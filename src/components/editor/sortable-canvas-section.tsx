"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { PageSection } from "@/lib/site-schema";

function semanticDotColor(type: PageSection["type"]): string {
  switch (type) {
    case "hero":
    case "reviews":
      return "#60A5FA";
    case "features":
    case "contact_delivery":
      return "#9CA3AF";
    case "order_form":
      return "#22C55E";
  }
}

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

  const dotColor = semanticDotColor(section.type);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Canvas wrapper selects section on click without nesting interactive roles over child controls
    <div
      ref={setNodeRef}
      style={style}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) {
          onSelect();
        }
      }}
      className={`group/section relative ${
        isDragging ? "z-30 opacity-80" : ""
      }`}
    >
      {/* State 1: Hover Dashed Bounding Outline (Unselected) */}
      {!isSelected && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border border-dashed border-[#60A5FA] opacity-0 transition-opacity group-hover/section:opacity-100"
        />
      )}

      {/* State 2: Active Solid #3B82F6 Frame + 4 Crisp 6x6px Corner Selection Handles */}
      {isSelected && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 border-[1.5px] border-[#3B82F6]"
        >
          <span className="absolute -top-[3px] -left-[3px] h-1.5 w-1.5 border-[1.5px] border-[#3B82F6] bg-[#0B0D10]" />
          <span className="absolute -top-[3px] -right-[3px] h-1.5 w-1.5 border-[1.5px] border-[#3B82F6] bg-[#0B0D10]" />
          <span className="absolute -bottom-[3px] -left-[3px] h-1.5 w-1.5 border-[1.5px] border-[#3B82F6] bg-[#0B0D10]" />
          <span className="absolute -right-[3px] -bottom-[3px] h-1.5 w-1.5 border-[1.5px] border-[#3B82F6] bg-[#0B0D10]" />
        </div>
      )}

      {/* Top-Left Compact Monospace Tag */}
      <div
        className={`pointer-events-none absolute top-2 left-2 z-20 inline-flex items-center gap-1.5 rounded-[4px] px-2 py-0.5 font-mono text-[11px] leading-4 tabular-nums transition-opacity ${
          isSelected
            ? "border border-[#3B82F6] bg-[#3B82F6] text-white opacity-100"
            : "border border-white/[0.16] bg-[#181C24] text-[#F3F4F6] opacity-0 group-hover/section:opacity-100"
        }`}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: isSelected ? "#FFFFFF" : dotColor }}
        />
        <span>{section.type}</span>
        <span className={isSelected ? "text-white/75" : "text-[#6B7280]"}>
          · #{section.id}
        </span>
      </div>

      {/* Top-Right Compact Floating Action Pill (28px height, #181C24, strokeWidth=1.5) */}
      <div
        className={`absolute top-2 right-2 z-20 flex h-[28px] items-center gap-0.5 rounded-[6px] border border-white/[0.16] bg-[#181C24] px-1 text-[#9CA3AF] transition-opacity ${
          isSelected
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0 group-hover/section:pointer-events-auto group-hover/section:opacity-100"
        }`}
      >
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="flex h-6 w-6 cursor-grab items-center justify-center rounded-[4px] text-[#9CA3AF] hover:bg-white/[0.06] hover:text-[#F3F4F6] active:cursor-grabbing"
          title="Drag section to reorder"
          aria-label="Drag section to reorder"
        >
          <GripVertical strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>

        <span className="mx-0.5 h-3.5 w-px bg-white/[0.08]" />

        <button
          type="button"
          disabled={index === 0}
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#9CA3AF] hover:bg-white/[0.06] hover:text-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-30"
          title="Move section up"
          aria-label="Move section up"
        >
          <ArrowUp strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={index === total - 1}
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#9CA3AF] hover:bg-white/[0.06] hover:text-[#F3F4F6] disabled:cursor-not-allowed disabled:opacity-30"
          title="Move section down"
          aria-label="Move section down"
        >
          <ArrowDown strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>

        <span className="mx-0.5 h-3.5 w-px bg-white/[0.08]" />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#9CA3AF] hover:bg-white/[0.06] hover:text-[#F3F4F6]"
          title="Duplicate section (Ctrl+D)"
          aria-label="Duplicate section"
        >
          <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#9CA3AF] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
          title="Delete section (Del)"
          aria-label="Delete section"
        >
          <Trash2 strokeWidth={1.5} className="h-3.5 w-3.5" />
        </button>
      </div>

      {children}
    </div>
  );
}
