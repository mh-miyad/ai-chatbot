"use client";

import { Pencil } from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";

interface InlineEditableTextProps {
  fieldKey: string;
  value: string;
  onCommit: (nextValue: string) => void;
  isSectionSelected: boolean;
  isFieldHighlighted?: boolean;
  onRequestSelect?: () => void;
  onActiveFieldChange?: (fieldKey: string | null) => void;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function InlineEditableText({
  fieldKey,
  value,
  onCommit,
  isSectionSelected,
  isFieldHighlighted = false,
  onRequestSelect,
  onActiveFieldChange,
  as = "span",
  multiline = false,
  placeholder = "Click to edit",
  className = "",
  ariaLabel,
}: InlineEditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraft(value);
    }
  }, [value, isEditing]);

  useEffect(() => {
    if (!isEditing) return;

    if (multiline && textareaRef.current) {
      const el = textareaRef.current;
      el.focus();
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
      el.setSelectionRange(el.value.length, el.value.length);
    } else if (!multiline && inputRef.current) {
      const el = inputRef.current;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [isEditing, multiline]);

  function commitAndClose() {
    setIsEditing(false);
    onActiveFieldChange?.(null);
    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      setDraft(value);
      return;
    }
    if (draft !== value) {
      onCommit(draft);
    }
  }

  function cancelAndClose() {
    setDraft(value);
    setIsEditing(false);
    onActiveFieldChange?.(null);
  }

  function startEditing(e: MouseEvent) {
    e.stopPropagation();
    onRequestSelect?.();
    onActiveFieldChange?.(fieldKey);
    setDraft(value);
    setIsEditing(true);
  }

  function handleClick(e: MouseEvent) {
    if (!isSectionSelected) return;
    startEditing(e);
  }

  function handleDoubleClick(e: MouseEvent) {
    startEditing(e);
  }

  function handleInputKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      commitAndClose();
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cancelAndClose();
    }
  }

  function handleTextareaKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      cancelAndClose();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      e.stopPropagation();
      commitAndClose();
    }
  }

  if (isEditing) {
    const activeEditClass = `${className} w-full rounded-[4px] bg-[#3B82F6]/[0.08] px-1 -mx-1 outline-none ring-1 ring-[#3B82F6]`;

    if (multiline) {
      return (
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          aria-label={ariaLabel ?? placeholder}
          placeholder={placeholder}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onChange={(e) => {
            setDraft(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onBlur={commitAndClose}
          onKeyDown={handleTextareaKeyDown}
          className={`${activeEditClass} resize-none overflow-hidden`}
        />
      );
    }

    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        aria-label={ariaLabel ?? placeholder}
        placeholder={placeholder}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitAndClose}
        onKeyDown={handleInputKeyDown}
        className={activeEditClass}
      />
    );
  }

  const Tag = as;
  const displayValue = value || placeholder;
  const stateClass = isFieldHighlighted
    ? "bg-[#3B82F6]/[0.08] outline outline-1 outline-[#3B82F6]"
    : isSectionSelected
      ? "hover:outline hover:outline-1 hover:outline-dotted hover:outline-[#3B82F6]/60 hover:bg-[#3B82F6]/[0.04]"
      : "hover:outline hover:outline-1 hover:outline-dotted hover:outline-[#60A5FA]/50";
  const titleHint = isSectionSelected
    ? "Click to edit inline"
    : "Double-click to edit inline";

  return (
    <Tag
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      title={titleHint}
      className={`${className} group/editable relative cursor-text rounded-[4px] transition-colors ${stateClass}`}
    >
      {displayValue}
      {isSectionSelected && (
        <span
          aria-hidden="true"
          className="pointer-events-none ml-1.5 inline-flex items-center align-middle text-[#3B82F6] opacity-0 transition-opacity group-hover/editable:opacity-100"
        >
          <Pencil strokeWidth={1.5} className="h-3 w-3" />
        </span>
      )}
    </Tag>
  );
}
