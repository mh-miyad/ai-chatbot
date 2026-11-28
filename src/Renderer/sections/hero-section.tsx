import type { SiteConfig } from "@/lib/site-schema";

type HeroProps = Extract<
  SiteConfig["sections"][number],
  { type: "hero" }
>["props"];

interface HeroSectionProps {
  props: HeroProps;
  product: SiteConfig["product"];
}

export function HeroSection({ props, product }: HeroSectionProps) {
  const savings = product.regularPrice - product.offerPrice;

  return (
    <section className="mx-auto grid max-w-5xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
      <div>
        <span className="inline-block rounded-md bg-zinc-900 px-3 py-1 text-xs font-semibold text-white">
          {props.badge}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight text-zinc-950 md:text-4xl">
          {props.headline}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-600">
          {props.subheadline}
        </p>

        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-3xl font-extrabold text-[var(--brand-primary)]">
            ৳{product.offerPrice}
          </span>
          <span className="text-lg text-zinc-400 line-through">
            ৳{product.regularPrice}
          </span>
          {savings > 0 && (
            <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs font-semibold text-zinc-800">
              সাশ্রয় ৳{savings}
            </span>
          )}
        </div>

        <a
          href="#order-section"
          className="mt-6 inline-block rounded-lg bg-[var(--brand-primary)] px-7 py-3.5 text-base font-bold text-white transition-opacity hover:opacity-90"
        >
          {props.ctaText}
        </a>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
        <img
          src={props.imageUrl}
          alt={product.name}
          className="h-80 w-full object-cover md:h-96"
        />
      </div>
    </section>
  );
}
