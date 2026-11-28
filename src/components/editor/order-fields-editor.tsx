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
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { type CSSProperties, useState } from "react";
import type { OrderField, OrderFieldType } from "@/lib/site-schema";

interface FieldPreset {
  key: string;
  chipLabel: string;
  create: () => Omit<OrderField, "id">;
}

const FIELD_PRESETS: readonly FieldPreset[] = [
  {
    key: "size",
    chipLabel: "Size",
    create: () => ({
      name: "size",
      label: "সাইজ নির্বাচন করুন",
      placeholder: "সাইজ বেছে নিন",
      type: "radio",
      required: true,
      options: ["M", "L", "XL", "XXL"],
      systemRole: "custom",
    }),
  },
  {
    key: "color",
    chipLabel: "Color",
    create: () => ({
      name: "color",
      label: "কালার নির্বাচন করুন",
      placeholder: "কালার বেছে নিন",
      type: "select",
      required: true,
      options: ["Black", "Maroon", "Navy Blue"],
      systemRole: "custom",
    }),
  },
  {
    key: "alt_phone",
    chipLabel: "Alt Phone",
    create: () => ({
      name: "altPhone",
      label: "বিকল্প মোবাইল নম্বর",
      placeholder: "018XXXXXXXX",
      type: "tel",
      required: false,
      systemRole: "custom",
    }),
  },
  {
    key: "note",
    chipLabel: "Delivery Note",
    create: () => ({
      name: "deliveryNote",
      label: "ডেলিভারি নোট",
      placeholder: "যেমন: বিকেল ৫টার পর কল করবেন",
      type: "textarea",
      required: false,
      systemRole: "custom",
    }),
  },
  {
    key: "custom",
    chipLabel: "Custom",
    create: () => ({
      name: `custom_${Date.now().toString(36).slice(-4)}`,
      label: "অতিরিক্ত তথ্য",
      placeholder: "এখানে লিখুন",
      type: "text",
      required: false,
      systemRole: "custom",
    }),
  },
];

const FIELD_TYPES: readonly { value: OrderFieldType; label: string }[] = [
  { value: "text", label: "Text Input" },
  { value: "tel", label: "Phone (BD 01X)" },
  { value: "textarea", label: "Multi-line Text" },
  { value: "select", label: "Dropdown Select" },
  { value: "radio", label: "Radio Chips" },
];

function uniqueFieldName(
  base: string,
  existing: readonly OrderField[],
): string {
  const taken = new Set(existing.map((f) => f.name));
  if (!taken.has(base)) return base;
  let counter = 2;
  while (taken.has(`${base}_${counter}`)) {
    counter += 1;
  }
  return `${base}_${counter}`;
}

function isCriticalField(field: OrderField): boolean {
  return field.systemRole === "name" || field.systemRole === "phone";
}

interface OrderFieldsEditorProps {
  sectionId: string;
  fields: OrderField[];
  onChangeFields: (nextFields: OrderField[]) => void;
}

export function OrderFieldsEditor({
  sectionId,
  fields,
  onChangeFields,
}: OrderFieldsEditorProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    fields[0]?.id ?? null,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function handleAddPreset(preset: FieldPreset) {
    const draft = preset.create();
    const id = `fld_${crypto.randomUUID().slice(0, 6)}`;
    const nextField: OrderField = {
      ...draft,
      id,
      name: uniqueFieldName(draft.name, fields),
    };
    onChangeFields([...fields, nextField]);
    setExpandedId(id);
  }

  function handleUpdateField(id: string, patch: Partial<OrderField>) {
    onChangeFields(
      fields.map((field) => {
        if (field.id !== id) return field;
        const next: OrderField = { ...field, ...patch };
        if (
          (next.type === "select" || next.type === "radio") &&
          (!next.options || next.options.length === 0)
        ) {
          next.options = ["Option 1", "Option 2"];
        }
        return next;
      }),
    );
  }

  function handleRemoveField(id: string) {
    const target = fields.find((f) => f.id === id);
    if (!target || isCriticalField(target)) return;
    onChangeFields(fields.filter((f) => f.id !== id));
    if (expandedId === id) {
      setExpandedId(null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onChangeFields(arrayMove(fields, oldIndex, newIndex));
  }

  return (
    <div className="space-y-3 border-t border-zinc-800 pt-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Form Fields ({fields.length})
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-500">
          Drag to reorder or add custom fields below.
        </p>
      </div>

      {/* Quick-add preset pills */}
      <div className="flex flex-wrap gap-1.5">
        {FIELD_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => handleAddPreset(preset)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800"
          >
            <Plus className="h-3 w-3 text-orange-500" />
            {preset.chipLabel}
          </button>
        ))}
      </div>

      {/* Sortable Field List */}
      <DndContext
        id={`order-fields-dnd-${sectionId}`}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fields.map((f) => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {fields.map((field) => (
              <SortableFieldCard
                key={field.id}
                field={field}
                isExpanded={expandedId === field.id}
                onToggleExpand={() =>
                  setExpandedId(expandedId === field.id ? null : field.id)
                }
                onUpdate={(patch) => handleUpdateField(field.id, patch)}
                onRemove={() => handleRemoveField(field.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableFieldCard({
  field,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onRemove,
}: {
  field: OrderField;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (patch: Partial<OrderField>) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: field.id });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const critical = isCriticalField(field);
  const needsOptions = field.type === "select" || field.type === "radio";
  const options = field.options ?? [];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border border-zinc-800 bg-zinc-900"
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab text-zinc-500 hover:text-zinc-200 active:cursor-grabbing"
            aria-label="Drag field to reorder"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          >
            <span className="truncate text-xs font-semibold text-zinc-100">
              {field.label}
            </span>
            {field.required && (
              <span className="text-[10px] font-bold text-orange-400">*</span>
            )}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase text-zinc-400">
            {field.type}
          </span>

          {critical ? (
            <span
              className="p-1 text-zinc-600"
              title="Core order field (cannot delete)"
            >
              <Lock className="h-3 w-3" />
            </span>
          ) : (
            <button
              type="button"
              onClick={onRemove}
              className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
              aria-label={`Remove ${field.label}`}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleExpand}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            aria-label={isExpanded ? "Collapse field" : "Expand field"}
          >
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Controls */}
      {isExpanded && (
        <div className="space-y-3 border-t border-zinc-800 p-3 text-xs">
          <div>
            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              Label
              <input
                type="text"
                value={field.label}
                onChange={(e) => onUpdate({ label: e.target.value })}
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              Placeholder
              <input
                type="text"
                value={field.placeholder}
                onChange={(e) => onUpdate({ placeholder: e.target.value })}
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-white outline-none focus:border-orange-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[11px] font-semibold uppercase text-zinc-400">
              Field Type
              <select
                value={field.type}
                disabled={field.systemRole === "phone"}
                onChange={(e) =>
                  onUpdate({ type: e.target.value as OrderFieldType })
                }
                className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-white outline-none focus:border-orange-500 disabled:opacity-50"
              >
                {FIELD_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col justify-end">
              <label className="flex cursor-pointer items-center justify-between rounded border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200">
                <span>Required</span>
                <input
                  type="checkbox"
                  checked={field.required}
                  disabled={critical}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="accent-orange-500"
                />
              </label>
            </div>
          </div>

          {needsOptions && (
            <div className="space-y-2 border-t border-zinc-800 pt-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase text-zinc-400">
                  Options ({options.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      options: [...options, `Option ${options.length + 1}`],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-200 hover:bg-zinc-700"
                >
                  <Plus className="h-3 w-3" /> Add
                </button>
              </div>

              <div className="space-y-1.5">
                {options.map((opt, idx) => (
                  <div
                    key={`${field.id}-opt-${idx}`}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...options];
                        next[idx] = e.target.value;
                        onUpdate({ options: next });
                      }}
                      className="flex-1 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-white outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      disabled={options.length <= 1}
                      onClick={() => {
                        const next = options.filter((_, i) => i !== idx);
                        onUpdate({ options: next });
                      }}
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-red-400 disabled:opacity-30"
                      aria-label="Remove option"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
