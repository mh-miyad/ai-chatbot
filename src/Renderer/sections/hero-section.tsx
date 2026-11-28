import type { SectionEditorContext } from "@/lib/editable-bridge";
import type { ProductPackage, SiteConfig } from "@/lib/site-schema";

export type HeroProps = Extract<
  SiteConfig["sections"][number],
  { type: "hero" }
>["props"];

export interface HeroEditorBridge {
  context: SectionEditorContext;
  onChange: (patch: Partial<HeroProps>) => void;
  onFocusPricingField?: (fieldKey: string) => void;
}

interface HeroSectionProps {
  props: HeroProps;
  product: SiteConfig["product"];
  packages?: ProductPackage[];
  editor?: HeroEditorBridge;
}

export function HeroSection({
  props,
  product,
  packages,
  editor,
}: HeroSectionProps) {
  const featuredPackage = packages?.[0];
  const offerPrice = featuredPackage?.offerPrice ?? product.offerPrice;
  const regularPrice = featuredPackage?.regularPrice ?? product.regularPrice;
  const unitLabel = featuredPackage?.label ?? product.unitLabel;
  const savings = regularPrice - offerPrice;

  return (
    <section className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
      <div>
        <span className="inline-block rounded-md bg-zinc-900 px-3 py-1 text-xs font-semibold text-white">
          {editor
            ? editor.context.renderEditable({
                fieldKey: "badge",
                value: props.badge,
                onCommit: (badge) => editor.onChange({ badge }),
                as: "span",
                placeholder: "Badge text",
                ariaLabel: "Edit hero badge",
              })
            : props.badge}
        </span>

        {editor ? (
          editor.context.renderEditable({
            fieldKey: "headline",
            value: props.headline,
            onCommit: (headline) => editor.onChange({ headline }),
            as: "h1",
            multiline: true,
            placeholder: "Hero headline",
            className:
              "mt-4 block text-3xl font-extrabold leading-tight text-zinc-950 md:text-4xl",
            ariaLabel: "Edit hero headline",
          })
        ) : (
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-zinc-950 md:text-4xl">
            {props.headline}
          </h1>
        )}

        {editor ? (
          editor.context.renderEditable({
            fieldKey: "subheadline",
            value: props.subheadline,
            onCommit: (subheadline) => editor.onChange({ subheadline }),
            as: "p",
            multiline: true,
            placeholder: "Subheadline description",
            className: "mt-4 block text-base leading-relaxed text-zinc-600",
            ariaLabel: "Edit hero subheadline",
          })
        ) : (
          <p className="mt-4 text-base leading-relaxed text-zinc-600">
            {props.subheadline}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-baseline gap-3">
          {editor?.onFocusPricingField ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                editor.onFocusPricingField?.("offerPrice");
              }}
              title="Click to edit Offer Price in Pricing Inspector"
              className={`rounded-[4px] px-1 -mx-1 text-3xl font-extrabold text-[var(--brand-primary)] transition-colors ${
                editor.context.activeFieldKey === "offerPrice"
                  ? "bg-[#3B82F6]/10 outline outline-1 outline-[#3B82F6]"
                  : "hover:outline hover:outline-1 hover:outline-dotted hover:outline-[#3B82F6]/60"
              }`}
            >
              ৳{offerPrice}
            </button>
          ) : (
            <span className="text-3xl font-extrabold text-[var(--brand-primary)]">
              ৳{offerPrice}
            </span>
          )}
          {regularPrice > offerPrice && (
            <span className="text-lg text-zinc-400 line-through">
              ৳{regularPrice}
            </span>
          )}
          {savings > 0 && (
            <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-800">
              সাশ্রয় ৳{savings}
            </span>
          )}
          {unitLabel && (
            <span className="text-xs font-medium text-zinc-500">
              • {unitLabel}
            </span>
          )}
        </div>

        {editor ? (
          <div className="mt-6 inline-block rounded-lg bg-[var(--brand-primary)] px-7 py-3.5 text-base font-bold text-white">
            {editor.context.renderEditable({
              fieldKey: "ctaText",
              value: props.ctaText,
              onCommit: (ctaText) => editor.onChange({ ctaText }),
              as: "span",
              placeholder: "CTA Button",
              ariaLabel: "Edit CTA button text",
            })}
          </div>
        ) : (
          <a
            href="#order-section"
            className="mt-6 inline-block rounded-lg bg-[var(--brand-primary)] px-7 py-3.5 text-base font-bold text-white transition-opacity hover:opacity-90"
          >
            {props.ctaText}
          </a>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        {/* biome-ignore lint/performance/noImgElement: User-supplied external product image URLs */}
        <img
          src={props.imageUrl}
          alt={product.name}
          className="h-80 w-full object-cover md:h-96"
        />
      </div>
    </section>
  );
}
