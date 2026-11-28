import { arrayMove } from "@dnd-kit/sortable";
import { temporal } from "zundo";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import {
  cloneDefaultOrderFields,
  type PageSection,
  type SiteConfig,
} from "@/lib/site-schema";

export type SectionType = PageSection["type"];
export type InspectorTab = "element" | "pricing" | "theme";

function shortId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 6)}`;
}

export function createDefaultSection(type: SectionType): PageSection {
  const id = shortId(`sec_${type}`);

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
              id: shortId("feat"),
              title: "প্রিমিয়াম কোয়ালিটি",
              description: "১০০% অরিজিনাল ও যাচাইকৃত পণ্য।",
            },
            {
              id: shortId("feat"),
              title: "দ্রুত হোম ডেলিভারি",
              description: "সারা বাংলাদেশে ৪৮ ঘণ্টার মধ্যে ডেলিভারি।",
            },
            {
              id: shortId("feat"),
              title: "ক্যাশ অন ডেলিভারি",
              description: "পণ্য হাতে পেয়ে টাকা পরিশোধের সুবিধা।",
            },
          ],
        },
      };
    case "reviews":
      return {
        id,
        type: "reviews",
        props: {
          heading: "সম্মানিত ক্রেতাদের মতামত",
          subheading: "আমাদের পণ্য ব্যবহার করে ক্রেতারা যা বলছেন",
          reviews: [
            {
              id: shortId("rev"),
              author: "তানভীর আহমেদ",
              location: "ধানমন্ডি, ঢাকা",
              rating: 5,
              comment:
                "প্রোডাক্টের মান ছবির মতোই অসাধারণ। সময়মতো ডেলিভারি পেয়ে খুব খুশি হয়েছি।",
              verified: true,
            },
            {
              id: shortId("rev"),
              author: "নুসরাত জাহান",
              location: "চট্টগ্রাম",
              rating: 5,
              comment:
                "কোনো অগ্রিম ছাড়াই অর্ডার করেছিলাম। হাতে পেয়ে চেক করে নিয়েছি, শতভাগ সন্তুষ্ট।",
              verified: true,
            },
            {
              id: shortId("rev"),
              author: "রাকিবুল ইসলাম",
              location: "সিলেট",
              rating: 5,
              comment:
                "প্যাকেজিং ও সার্ভিস দুটোই প্রশংসনীয়। নিশ্চিন্তে অর্ডার করতে পারেন।",
              verified: true,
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
          fields: cloneDefaultOrderFields().map((field) => ({
            ...field,
            id: shortId("fld"),
          })),
        },
      };
    case "contact_delivery":
      return {
        id,
        type: "contact_delivery",
        props: {
          heading: "যোগাযোগ ও ডেলিভারি নীতিমালা",
          phone: "01711-000000",
          whatsappNumber: "01711-000000",
          facebookUrl: "https://facebook.com",
          businessHours: "প্রতিদিন সকাল ৯টা থেকে রাত ১০টা",
          deliveryTimeline: [
            "ঢাকার ভেতরে ২৪ থেকে ৪৮ ঘণ্টার মধ্যে হোম ডেলিভারি",
            "ঢাকার বাইরে ৪৮ থেকে ৭২ ঘণ্টার মধ্যে কুরিয়ার ডেলিভারি",
            "ডেলিভারি ম্যানের সামনে পণ্য যাচাই করে নেওয়ার সুবিধা",
          ],
          returnPolicyTitle: "রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা",
          returnPolicy:
            "পণ্য ক্ষতিগ্রস্ত বা অমিল হলে ডেলিভারি চার্জ ছাড়াই রিটার্ন অথবা দ্রুত ফ্রি রিপ্লেসমেন্ট পাবেন।",
        },
      };
  }
}

function cloneSectionWithFreshIds(section: PageSection): PageSection {
  const cloned = structuredClone(section);
  cloned.id = shortId(`sec_${cloned.type}`);

  switch (cloned.type) {
    case "features":
      cloned.props.items = cloned.props.items.map((item) => ({
        ...item,
        id: shortId("feat"),
      }));
      break;
    case "reviews":
      cloned.props.reviews = cloned.props.reviews.map((review) => ({
        ...review,
        id: shortId("rev"),
      }));
      break;
    case "order_form":
      cloned.props.fields = cloned.props.fields.map((field) => ({
        ...field,
        id: shortId("fld"),
      }));
      break;
    case "hero":
    case "contact_delivery":
      break;
  }

  return cloned;
}

interface EditorState {
  site: SiteConfig | null;
  selectedSectionId: string | null;
  activeFieldKey: string | null;
  inspectorTab: InspectorTab;
  viewport: "desktop" | "mobile";
  isDirty: boolean;
}

interface EditorActions {
  initSite: (site: SiteConfig) => void;
  selectSection: (id: string | null) => void;
  selectAdjacentSection: (direction: "prev" | "next") => void;
  setActiveFieldKey: (key: string | null) => void;
  setInspectorTab: (tab: InspectorTab) => void;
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
  moveSection: (sectionId: string, direction: "up" | "down") => void;
  reorderSections: (activeId: string, overId: string) => void;
}

export type EditorStore = EditorState & EditorActions;

export const useEditorStore = create<EditorStore>()(
  temporal(
    immer((set) => ({
      site: null,
      selectedSectionId: null,
      activeFieldKey: null,
      inspectorTab: "element",
      viewport: "desktop",
      isDirty: false,

      initSite: (site) =>
        set((state) => {
          state.site = site;
          state.selectedSectionId = site.sections[0]?.id ?? null;
          state.activeFieldKey = null;
          state.inspectorTab = "element";
          state.isDirty = false;
        }),

      selectSection: (id) =>
        set((state) => {
          if (state.selectedSectionId !== id) {
            state.activeFieldKey = null;
          }
          state.selectedSectionId = id;
          if (id !== null && state.inspectorTab !== "element") {
            state.inspectorTab = "element";
          }
        }),

      selectAdjacentSection: (direction) =>
        set((state) => {
          if (!state.site || state.site.sections.length === 0) return;
          const sections = state.site.sections;
          const currentIdx = sections.findIndex(
            (s) => s.id === state.selectedSectionId,
          );
          if (currentIdx === -1) {
            state.selectedSectionId =
              direction === "next"
                ? sections[0].id
                : sections[sections.length - 1].id;
          } else {
            const nextIdx =
              direction === "next"
                ? Math.min(sections.length - 1, currentIdx + 1)
                : Math.max(0, currentIdx - 1);
            state.selectedSectionId = sections[nextIdx].id;
          }
          state.activeFieldKey = null;
          state.inspectorTab = "element";
        }),

      setActiveFieldKey: (key) =>
        set((state) => {
          state.activeFieldKey = key;
        }),

      setInspectorTab: (tab) =>
        set((state) => {
          state.inspectorTab = tab;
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
          state.activeFieldKey = null;
          state.inspectorTab = "element";
          state.isDirty = true;
        }),

      removeSection: (sectionId) =>
        set((state) => {
          if (!state.site) return;
          const idx = state.site.sections.findIndex((s) => s.id === sectionId);
          state.site.sections = state.site.sections.filter(
            (s) => s.id !== sectionId,
          );
          if (state.selectedSectionId === sectionId) {
            const fallback =
              state.site.sections[idx] ??
              state.site.sections[idx - 1] ??
              state.site.sections[0] ??
              null;
            state.selectedSectionId = fallback?.id ?? null;
            state.activeFieldKey = null;
          }
          state.isDirty = true;
        }),

      duplicateSection: (sectionId) =>
        set((state) => {
          if (!state.site) return;
          const idx = state.site.sections.findIndex((s) => s.id === sectionId);
          if (idx === -1) return;
          const cloned = cloneSectionWithFreshIds(state.site.sections[idx]);
          state.site.sections.splice(idx + 1, 0, cloned);
          state.selectedSectionId = cloned.id;
          state.activeFieldKey = null;
          state.isDirty = true;
        }),

      moveSection: (sectionId, direction) =>
        set((state) => {
          if (!state.site) return;
          const idx = state.site.sections.findIndex((s) => s.id === sectionId);
          if (idx === -1) return;
          const targetIdx = direction === "up" ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= state.site.sections.length) return;
          state.site.sections = arrayMove(state.site.sections, idx, targetIdx);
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
      // Only site document participates in Undo/Redo; activeFieldKey/selection/tab stay out of history
      partialize: (state) => ({ site: state.site }),
      limit: 50,
    },
  ),
);
