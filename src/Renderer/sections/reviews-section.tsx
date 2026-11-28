import { BadgeCheck, MapPin, Star } from "lucide-react";
import type { SectionEditorContext } from "@/lib/editable-bridge";
import type { ReviewItem, SiteConfig } from "@/lib/site-schema";

export type ReviewsProps = Extract<
  SiteConfig["sections"][number],
  { type: "reviews" }
>["props"];

export interface ReviewsEditorBridge {
  context: SectionEditorContext;
  onChangeHeading: (heading: string) => void;
  onChangeSubheading: (subheading: string) => void;
  onChangeReview: (index: number, patch: Partial<ReviewItem>) => void;
}

interface ReviewsSectionProps {
  props: ReviewsProps;
  editor?: ReviewsEditorBridge;
}

const STAR_SLOTS = [1, 2, 3, 4, 5] as const;

export function ReviewsSection({ props, editor }: ReviewsSectionProps) {
  const avgRating =
    props.reviews.length > 0
      ? (
          props.reviews.reduce((sum, item) => sum + item.rating, 0) /
          props.reviews.length
        ).toFixed(1)
      : "5.0";

  return (
    <section className="border-b border-zinc-200 bg-[var(--brand-surface)] py-14">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-800">
            <Star
              strokeWidth={1.5}
              className="h-3.5 w-3.5 fill-[var(--brand-primary)] text-[var(--brand-primary)]"
            />
            <span>
              {avgRating} / 5.0 ({props.reviews.length} রিভিউ)
            </span>
          </div>

          {editor ? (
            editor.context.renderEditable({
              fieldKey: "heading",
              value: props.heading,
              onCommit: editor.onChangeHeading,
              as: "h2",
              placeholder: "Reviews heading",
              className:
                "mt-3 block text-2xl font-bold text-zinc-950 md:text-3xl",
              ariaLabel: "Edit reviews heading",
            })
          ) : (
            <h2 className="mt-3 text-2xl font-bold text-zinc-950 md:text-3xl">
              {props.heading}
            </h2>
          )}

          {editor ? (
            editor.context.renderEditable({
              fieldKey: "subheading",
              value: props.subheading,
              onCommit: editor.onChangeSubheading,
              as: "p",
              placeholder: "Reviews subheading",
              className: "mt-2 block text-sm text-zinc-600",
              ariaLabel: "Edit reviews subheading",
            })
          ) : (
            <p className="mt-2 text-sm text-zinc-600">{props.subheading}</p>
          )}
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {props.reviews.map((review, idx) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    role="img"
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {STAR_SLOTS.map((slot) => (
                      <Star
                        key={slot}
                        strokeWidth={1.5}
                        className={`h-4 w-4 ${
                          slot <= review.rating
                            ? "fill-[var(--brand-primary)] text-[var(--brand-primary)]"
                            : "text-zinc-300"
                        }`}
                      />
                    ))}
                  </div>
                  {review.verified && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      <BadgeCheck strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ভেরিফায়েড
                    </span>
                  )}
                </div>

                {editor ? (
                  editor.context.renderEditable({
                    fieldKey: `reviews.${idx}.comment`,
                    value: review.comment,
                    onCommit: (comment) =>
                      editor.onChangeReview(idx, { comment }),
                    as: "p",
                    multiline: true,
                    placeholder: "Customer review comment",
                    className:
                      "mt-3 block text-sm leading-relaxed text-zinc-700",
                    ariaLabel: `Edit review ${idx + 1} comment`,
                  })
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                    “{review.comment}”
                  </p>
                )}
              </div>

              <div className="mt-4 border-t border-zinc-100 pt-3">
                {editor ? (
                  editor.context.renderEditable({
                    fieldKey: `reviews.${idx}.author`,
                    value: review.author,
                    onCommit: (author) =>
                      editor.onChangeReview(idx, { author }),
                    as: "p",
                    placeholder: "Customer name",
                    className: "block text-sm font-bold text-zinc-950",
                    ariaLabel: `Edit review ${idx + 1} author`,
                  })
                ) : (
                  <p className="text-sm font-bold text-zinc-950">
                    {review.author}
                  </p>
                )}

                <div className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">
                  <MapPin strokeWidth={1.5} className="h-3 w-3 shrink-0" />
                  {editor ? (
                    editor.context.renderEditable({
                      fieldKey: `reviews.${idx}.location`,
                      value: review.location,
                      onCommit: (location) =>
                        editor.onChangeReview(idx, { location }),
                      as: "span",
                      placeholder: "Location",
                      className: "block text-xs text-zinc-500",
                      ariaLabel: `Edit review ${idx + 1} location`,
                    })
                  ) : (
                    <span>{review.location}</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
