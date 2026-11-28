import type { ReactNode } from "react";

export interface EditableTextSlot {
  fieldKey: string;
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
  activeFieldKey: string | null;
  renderEditable: (slot: EditableTextSlot) => ReactNode;
}
