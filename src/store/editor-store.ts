import type { PageSection, SiteConfig } from "@/lib/site-schema";
import { arrayMove } from "@dnd-kit/sortable";
import { temporal } from "zundo";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

type SectionType = PageSection["type"];

function createDefaultSection(type: SectionType): PageSection {
  const id = `sec_${type}_${crypto.randomUUID().slice(0, 6)}`;

  switch (type) {
    case "hero":
      return {
        id,
        type: "hero",
        props: {
          badge: "স্পেশাল অফার",
          headline: "নতুন হিরো সেকশন হেডলাইন",
          subheadline: "আপনার প্রোডাক্টের মূল আকর্ষণ এখানে ২ লাইনে লিখুন।",
          ctaText: "এখনই অর্ডার করুন",
          imageUrl:
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80",
        },
      };
    case "features":
      return {
        id,
        type: "features",
        props: {
          heading: "প্রোডাক্টের বিশেষ বৈশিষ্ট্য",
          items: [
            {
              title: "প্রিমিয়াম কোয়ালিটি",
              description: "১০০% অরিজিনাল ও যাচাইকৃত পণ্য।",
            },
            {
              title: "দ্রুত হোম ডেলিভারি",
              description: "সারা বাংলাদেশে ৪৮ ঘণ্টার মধ্যে ডেলিভারি।",
            },
            {
              title: "ক্যাশ অন ডেলিভারি",
              description: "পণ্য হাতে পেয়ে টাকা পরিশোধের সুবিধা।",
            },
          ],
        },
      };
    case "order_form":
      return {
        id,
        type: "order_form",
        props: {
          heading: "অর্ডার কনফার্ম করতে ফর্ম পূরণ করুন",
          subtext: "কোনো অগ্রিম টাকা লাগবে না।",
          submitLabel: "অর্ডার কনফার্ম করুন",
          allowOnlinePayment: false,
        },
      };
  }
}

interface EditorState {
  site: SiteConfig | null;
  selectedSectionId: string | null;
  viewport: "desktop" | "mobile";
  isDirty: boolean;
}

interface EditorActions {
  initSite: (site: SiteConfig) => void;
  selectSection: (id: string | null) => void;
  setViewport: (viewport: "desktop" | "mobile") => void;
  markClean: () => void;
  updateShopMeta: (updater: (site: SiteConfig) => void) => void;
  updateSection: (
    sectionId: string,
    updater: (section: PageSection) => void,
  ) => void;
  addSection: (type: SectionType) => void;
  removeSection: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => void;
  reorderSections: (activeId: string, overId: string) => void;
}

export type EditorStore = EditorState & EditorActions;

export const useEditorStore = create<EditorStore>()(
  temporal(
    immer((set) => ({
      site: null,
      selectedSectionId: null,
      viewport: "desktop",
      isDirty: false,

      initSite: (site) =>
        set((state) => {
          state.site = site;
          state.selectedSectionId = site.sections[0]?.id ?? null;
          state.isDirty = false;
        }),

      selectSection: (id) =>
        set((state) => {
          state.selectedSectionId = id;
        }),

      setViewport: (viewport) =>
        set((state) => {
          state.viewport = viewport;
        }),

      markClean: () =>
        set((state) => {
          state.isDirty = false;
        }),

      updateShopMeta: (updater) =>
        set((state) => {
          if (!state.site) return;
          updater(state.site);
          state.isDirty = true;
        }),

      updateSection: (sectionId, updater) =>
        set((state) => {
          if (!state.site) return;
          const target = state.site.sections.find((s) => s.id === sectionId);
          if (!target) return;
          updater(target);
          state.isDirty = true;
        }),

      addSection: (type) =>
        set((state) => {
          if (!state.site) return;
          const next = createDefaultSection(type);
          state.site.sections.push(next);
          state.selectedSectionId = next.id;
          state.isDirty = true;
        }),

      removeSection: (sectionId) =>
        set((state) => {
          if (!state.site) return;
          state.site.sections = state.site.sections.filter(
            (s) => s.id !== sectionId,
          );
          if (state.selectedSectionId === sectionId) {
            state.selectedSectionId = state.site.sections[0]?.id ?? null;
          }
          state.isDirty = true;
        }),

      duplicateSection: (sectionId) =>
        set((state) => {
          if (!state.site) return;
          const idx = state.site.sections.findIndex((s) => s.id === sectionId);
          if (idx === -1) return;
          const cloned = structuredClone(state.site.sections[idx]);
          cloned.id = `sec_${cloned.type}_${crypto.randomUUID().slice(0, 6)}`;
          state.site.sections.splice(idx + 1, 0, cloned);
          state.selectedSectionId = cloned.id;
          state.isDirty = true;
        }),

      reorderSections: (activeId, overId) =>
        set((state) => {
          if (!state.site || activeId === overId) return;
          const oldIndex = state.site.sections.findIndex(
            (s) => s.id === activeId,
          );
          const newIndex = state.site.sections.findIndex(
            (s) => s.id === overId,
          );
          if (oldIndex === -1 || newIndex === -1) return;
          state.site.sections = arrayMove(
            state.site.sections,
            oldIndex,
            newIndex,
          );
          state.isDirty = true;
        }),
    })),
    {
      // শুধু site ডেটাই Undo/Redo হিস্ট্রিতে থাকবে
      partialize: (state) => ({ site: state.site }),
      limit: 40,
    },
  ),
);
