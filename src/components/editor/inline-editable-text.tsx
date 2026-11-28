"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";

interface InlineEditableTextProps {
  value: string;
  onCommit: (nextValue: string) => void;
  isSectionSelected: boolean;
  onRequestSelect?: () => void;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function InlineEditableText({
  value,
  onCommit,
  isSectionSelected,
  onRequestSelect,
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
  }

  function startEditing(e: MouseEvent) {
    e.stopPropagation();
    onRequestSelect?.();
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
      commitAndClose();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelAndClose();
    }
  }

  function handleTextareaKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelAndClose();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      commitAndClose();
    }
  }

  if (isEditing) {
    const sharedEditClass = `${className} w-full rounded bg-transparent px-1 -mx-1 outline-none ring-2 ring-orange-500`;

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
          className={`${sharedEditClass} resize-none overflow-hidden`}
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
        className={sharedEditClass}
      />
    );
  }

  const Tag = as;
  const displayValue = value || placeholder;
  const interactiveClass = `${className} cursor-text rounded-sm transition-shadow hover:outline hover:outline-1 hover:outline-dashed hover:outline-orange-500/80`;
  const titleHint = isSectionSelected
    ? "Click to edit inline"
    : "Double-click to edit inline";

  return (
    <Tag
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      title={titleHint}
      className={interactiveClass}
    >
      {displayValue}
    </Tag>
  );
}
