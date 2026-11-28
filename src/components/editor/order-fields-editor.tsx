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
  ChevronRight,
  GripVertical,
  Lock,
  Plus,
  Trash2,
} from "lucide-react";
import { type CSSProperties, useState } from "react";
import type { OrderField, OrderFieldType } from "@/lib/site-schema";
import { useEditorStore } from "@/store/editor-store";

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
    chipLabel: "Note",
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
  { value: "text", label: "Text" },
  { value: "tel", label: "BD Phone (01X)" },
  { value: "textarea", label: "Textarea" },
  { value: "select", label: "Select" },
  { value: "radio", label: "Radio" },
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
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const activeFieldKey = useEditorStore((s) => s.activeFieldKey);
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);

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
    <div className="space-y-2.5">
      {/* Compact quick-add preset pills */}
      <div className="flex flex-wrap gap-1">
        {FIELD_PRESETS.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => handleAddPreset(preset)}
            className="inline-flex h-6 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#181C24] px-2 font-mono text-[11px] text-[#9CA3AF] hover:border-white/[0.16] hover:text-[#F3F4F6]"
          >
            <Plus strokeWidth={1.5} className="h-3 w-3 text-[#60A5FA]" />
            {preset.chipLabel}
          </button>
        ))}
      </div>

      {/* Sortable compact rows */}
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
          <div className="space-y-1.5">
            {fields.map((field) => {
              const fieldKey = `fields.${field.id}`;
              const isSyncedActive = activeFieldKey === fieldKey;
              return (
                <SortableFieldRow
                  key={field.id}
                  field={field}
                  fieldKey={fieldKey}
                  isSyncedActive={isSyncedActive}
                  isExpanded={expandedId === field.id || isSyncedActive}
                  onToggleExpand={() =>
                    setExpandedId(expandedId === field.id ? null : field.id)
                  }
                  onFocusField={() => setActiveFieldKey(fieldKey)}
                  onBlurField={() => setActiveFieldKey(null)}
                  onUpdate={(patch) => handleUpdateField(field.id, patch)}
                  onRemove={() => handleRemoveField(field.id)}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableFieldRow({
  field,
  fieldKey,
  isSyncedActive,
  isExpanded,
  onToggleExpand,
  onFocusField,
  onBlurField,
  onUpdate,
  onRemove,
}: {
  field: OrderField;
  fieldKey: string;
  isSyncedActive: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onFocusField: () => void;
  onBlurField: () => void;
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
      data-field-key={fieldKey}
      className={`relative rounded-[6px] border bg-[#181C24] ${
        isSyncedActive ? "border-[#3B82F6]" : "border-white/[0.08]"
      }`}
    >
      {isSyncedActive && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-[#3B82F6]"
        />
      )}

      {/* Single-line 30px header */}
      <div className="flex h-[30px] items-center justify-between gap-1.5 px-2">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab text-[#6B7280] hover:text-[#F3F4F6] active:cursor-grabbing"
            aria-label="Drag field to reorder"
          >
            <GripVertical strokeWidth={1.5} className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
          >
            {isExpanded ? (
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
            <span className="truncate text-[12px] font-medium text-[#F3F4F6]">
              {field.label}
            </span>
            {field.required && (
              <span className="font-mono text-[10px] text-[#60A5FA]">*</span>
            )}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span className="rounded-[4px] bg-[#0B0D10] px-1.5 py-0.5 font-mono text-[10px] text-[#9CA3AF]">
            {field.type}
          </span>

          {critical ? (
            <span
              className="flex h-5 w-5 items-center justify-center text-[#6B7280]"
              title="Core order field"
            >
              <Lock strokeWidth={1.5} className="h-3 w-3" />
            </span>
          ) : (
            <button
              type="button"
              onClick={onRemove}
              className="flex h-5 w-5 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444]"
              aria-label={`Remove ${field.label}`}
            >
              <Trash2 strokeWidth={1.5} className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Inline expanded properties */}
      {isExpanded && (
        <div className="space-y-2 border-t border-white/[0.08] p-2.5 text-[12px]">
          <label className="block text-[11px] text-[#9CA3AF]">
            Label
            <input
              type="text"
              value={field.label}
              onFocus={onFocusField}
              onBlur={onBlurField}
              onChange={(e) => onUpdate({ label: e.target.value })}
              className="mt-1 h-[28px] w-full rounded-[6px] border border-white/[0.08] bg-[#12151B] px-2 text-[12px] text-[#F3F4F6] outline-none focus:border-[#3B82F6]"
            />
          </label>

          <label className="block text-[11px] text-[#9CA3AF]">
            Placeholder
            <input
              type="text"
              value={field.placeholder}
              onFocus={onFocusField}
              onBlur={onBlurField}
              onChange={(e) => onUpdate({ placeholder: e.target.value })}
              className="mt-1 h-[28px] w-full rounded-[6px] border border-white/[0.08] bg-[#12151B] px-2 text-[12px] text-[#F3F4F6] outline-none focus:border-[#3B82F6]"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[11px] text-[#9CA3AF]">
              Type
              <select
                value={field.type}
                disabled={field.systemRole === "phone"}
                onChange={(e) =>
                  onUpdate({ type: e.target.value as OrderFieldType })
                }
                className="mt-1 h-[28px] w-full rounded-[6px] border border-white/[0.08] bg-[#12151B] px-2 font-mono text-[11px] text-[#F3F4F6] outline-none focus:border-[#3B82F6] disabled:opacity-40"
              >
                {FIELD_TYPES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col justify-end">
              <label className="flex h-[28px] cursor-pointer items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#12151B] px-2 text-[11px] text-[#F3F4F6]">
                <span>Required</span>
                <input
                  type="checkbox"
                  checked={field.required}
                  disabled={critical}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="accent-[#3B82F6]"
                />
              </label>
            </div>
          </div>

          {needsOptions && (
            <div className="space-y-1.5 border-t border-white/[0.08] pt-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#6B7280]">
                  Options ({options.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      options: [...options, `Option ${options.length + 1}`],
                    })
                  }
                  className="inline-flex h-5 items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#12151B] px-1.5 font-mono text-[10px] text-[#9CA3AF] hover:text-[#F3F4F6]"
                >
                  <Plus strokeWidth={1.5} className="h-3 w-3" /> Add
                </button>
              </div>

              {options.map((opt, idx) => (
                <div
                  key={`${field.id}-opt-${idx}`}
                  className="flex items-center gap-1"
                >
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...options];
                      next[idx] = e.target.value;
                      onUpdate({ options: next });
                    }}
                    className="h-[26px] flex-1 rounded-[6px] border border-white/[0.08] bg-[#12151B] px-2 text-[12px] text-[#F3F4F6] outline-none focus:border-[#3B82F6]"
                  />
                  <button
                    type="button"
                    disabled={options.length <= 1}
                    onClick={() => {
                      const next = options.filter((_, i) => i !== idx);
                      onUpdate({ options: next });
                    }}
                    className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#6B7280] hover:bg-[#EF4444]/15 hover:text-[#EF4444] disabled:opacity-30"
                    aria-label="Remove option"
                  >
                    <Trash2 strokeWidth={1.5} className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
