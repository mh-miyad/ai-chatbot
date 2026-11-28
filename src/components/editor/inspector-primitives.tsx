"use client";

import { ChevronDown, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useEditorStore } from "@/store/editor-store";

export function InspectorGroup({
  title,
  badge,
  action,
  defaultOpen = true,
  children,
}: {
  title: string;
  badge?: string | number;
  action?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/[0.08]">
      <div className="flex h-9 items-center justify-between px-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-mono text-[11px] font-medium uppercase tracking-wider text-[#6B7280] hover:text-[#9CA3AF]"
        >
          {open ? (
            <ChevronDown strokeWidth={1.5} className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight strokeWidth={1.5} className="h-3.5 w-3.5 shrink-0" />
          )}
          <span className="truncate">{title}</span>
          {badge !== undefined && (
            <span className="rounded-[4px] bg-[#181C24] px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#9CA3AF]">
              {badge}
            </span>
          )}
        </button>
        {action && <div className="ml-2 shrink-0">{action}</div>}
      </div>

      {open && <div className="space-y-2.5 px-3 pb-3.5">{children}</div>}
    </div>
  );
}

export function SyncedFieldShell({
  fieldKey,
  label,
  children,
}: {
  fieldKey: string;
  label: string;
  children: ReactNode;
}) {
  const activeFieldKey = useEditorStore((s) => s.activeFieldKey);
  const isActive = activeFieldKey === fieldKey;
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isActive && wrapperRef.current) {
      wrapperRef.current.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [isActive]);

  return (
    <div
      ref={wrapperRef}
      className={`relative rounded-[6px] transition-colors ${
        isActive ? "bg-[#181C24] px-2 py-1.5 -mx-2" : ""
      }`}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-[#3B82F6]"
        />
      )}
      <span
        className={`block text-[11px] font-medium ${
          isActive ? "text-[#60A5FA]" : "text-[#9CA3AF]"
        }`}
      >
        {label}
      </span>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export function StudioTextInput({
  fieldKey,
  label,
  value,
  placeholder,
  mono = false,
  onChange,
}: {
  fieldKey: string;
  label: string;
  value: string;
  placeholder?: string;
  mono?: boolean;
  onChange: (value: string) => void;
}) {
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);

  return (
    <SyncedFieldShell fieldKey={fieldKey} label={label}>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => setActiveFieldKey(fieldKey)}
        onBlur={() => setActiveFieldKey(null)}
        onChange={(e) => onChange(e.target.value)}
        className={`h-[30px] w-full rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 text-[12px] text-[#F3F4F6] placeholder-[#6B7280] outline-none transition-colors focus:border-[#3B82F6] ${
          mono ? "font-mono tabular-nums" : "font-sans"
        }`}
      />
    </SyncedFieldShell>
  );
}

export function StudioTextarea({
  fieldKey,
  label,
  value,
  rows = 3,
  placeholder,
  onChange,
}: {
  fieldKey: string;
  label: string;
  value: string;
  rows?: number;
  placeholder?: string;
  onChange: (value: string) => void;
}) {
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);

  return (
    <SyncedFieldShell fieldKey={fieldKey} label={label}>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onFocus={() => setActiveFieldKey(fieldKey)}
        onBlur={() => setActiveFieldKey(null)}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2.5 py-1.5 text-[12px] leading-relaxed text-[#F3F4F6] placeholder-[#6B7280] outline-none transition-colors focus:border-[#3B82F6]"
      />
    </SyncedFieldShell>
  );
}

export function StudioCurrencyInput({
  fieldKey,
  label,
  value,
  min = 0,
  onChange,
}: {
  fieldKey: string;
  label: string;
  value: number;
  min?: number;
  onChange: (value: number) => void;
}) {
  const setActiveFieldKey = useEditorStore((s) => s.setActiveFieldKey);

  return (
    <SyncedFieldShell fieldKey={fieldKey} label={label}>
      <div className="flex h-[30px] items-center rounded-[6px] border border-white/[0.08] bg-[#181C24] px-2 transition-colors focus-within:border-[#3B82F6]">
        <span className="select-none font-mono text-[11px] text-[#6B7280]">
          ৳
        </span>
        <input
          type="number"
          min={min}
          value={value}
          onFocus={() => setActiveFieldKey(fieldKey)}
          onBlur={() => setActiveFieldKey(null)}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
          className="h-full w-full bg-transparent pl-1.5 font-mono text-[12px] tabular-nums text-[#F3F4F6] outline-none"
        />
      </div>
    </SyncedFieldShell>
  );
}
