import type { ReactNode } from "react";

export interface EditableTextSlot {
  value: string;
  onCommit: (nextValue: string) => void;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export interface SectionEditorContext {
  isSelected: boolean;
  renderEditable: (slot: EditableTextSlot) => ReactNode;
}
