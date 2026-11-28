import type { SectionEditorContext } from "@/lib/editable-bridge";
import type { SiteConfig } from "@/lib/site-schema";

export type FeaturesProps = Extract<
  SiteConfig["sections"][number],
  { type: "features" }
>["props"];

export interface FeaturesEditorBridge {
  context: SectionEditorContext;
  onChangeHeading: (heading: string) => void;
  onChangeItem: (
    index: number,
    patch: { title?: string; description?: string },
  ) => void;
}

interface FeaturesSectionProps {
  props: FeaturesProps;
  editor?: FeaturesEditorBridge;
}

export function FeaturesSection({ props, editor }: FeaturesSectionProps) {
  return (
    <section className="border-y border-zinc-200 bg-white py-14">
      <div className="mx-auto max-w-5xl px-4">
        {editor ? (
          editor.context.renderEditable({
            fieldKey: "heading",
            value: props.heading,
            onCommit: editor.onChangeHeading,
            as: "h2",
            placeholder: "Section heading",
            className:
              "block text-center text-2xl font-bold text-zinc-950 md:text-3xl",
            ariaLabel: "Edit features heading",
          })
        ) : (
          <h2 className="text-center text-2xl font-bold text-zinc-950 md:text-3xl">
            {props.heading}
          </h2>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {props.items.map((item, idx) => (
            <div
              key={item.id ?? `${item.title}-${idx}`}
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--brand-primary)] text-sm font-bold text-white">
                {String(idx + 1).padStart(2, "0")}
              </span>

              {editor ? (
                editor.context.renderEditable({
                  fieldKey: `items.${idx}.title`,
                  value: item.title,
                  onCommit: (title) => editor.onChangeItem(idx, { title }),
                  as: "h3",
                  placeholder: "Feature title",
                  className: "mt-4 block text-lg font-bold text-zinc-900",
                  ariaLabel: `Edit feature ${idx + 1} title`,
                })
              ) : (
                <h3 className="mt-4 text-lg font-bold text-zinc-900">
                  {item.title}
                </h3>
              )}

              {editor ? (
                editor.context.renderEditable({
                  fieldKey: `items.${idx}.description`,
                  value: item.description,
                  onCommit: (description) =>
                    editor.onChangeItem(idx, { description }),
                  as: "p",
                  multiline: true,
                  placeholder: "Feature description",
                  className: "mt-2 block text-sm leading-relaxed text-zinc-600",
                  ariaLabel: `Edit feature ${idx + 1} description`,
                })
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
