import type { SiteConfig } from "@/lib/site-schema";

type FeaturesProps = Extract<
  SiteConfig["sections"][number],
  { type: "features" }
>["props"];

export function FeaturesSection({ props }: { props: FeaturesProps }) {
  return (
    <section className="border-y border-zinc-200 bg-white py-14">
      <div className="mx-auto max-w-5xl px-4">
        <h2 className="text-center text-2xl font-bold text-zinc-950 md:text-3xl">
          {props.heading}
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {props.items.map((item, idx) => (
            <div
              key={item.title}
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-6"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--brand-primary)] text-sm font-bold text-white">
                0{idx + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold text-zinc-900">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
