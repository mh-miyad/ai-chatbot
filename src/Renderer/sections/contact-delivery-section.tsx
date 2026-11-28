import {
  CheckCircle2,
  Clock,
  Globe,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { SectionEditorContext } from "@/lib/editable-bridge";
import type { SiteConfig } from "@/lib/site-schema";

export type ContactDeliveryProps = Extract<
  SiteConfig["sections"][number],
  { type: "contact_delivery" }
>["props"];

export interface ContactDeliveryEditorBridge {
  context: SectionEditorContext;
  onChange: (patch: Partial<ContactDeliveryProps>) => void;
  onChangeTimelineItem: (index: number, value: string) => void;
}

interface ContactDeliverySectionProps {
  props: ContactDeliveryProps;
  editor?: ContactDeliveryEditorBridge;
}

function buildWhatsAppHref(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "#";
  const normalized = digits.startsWith("01") ? `88${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

function buildSafeExternalHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "#";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function ContactDeliverySection({
  props,
  editor,
}: ContactDeliverySectionProps) {
  const cleanPhoneHref = `tel:${props.phone.replace(/[^\d+]/g, "")}`;
  const whatsappHref = buildWhatsAppHref(props.whatsappNumber);
  const facebookHref = buildSafeExternalHref(props.facebookUrl);

  return (
    <section className="border-t border-zinc-200 bg-white py-14">
      <div className="mx-auto max-w-5xl px-4">
        {editor ? (
          editor.context.renderEditable({
            fieldKey: "heading",
            value: props.heading,
            onCommit: (heading) => editor.onChange({ heading }),
            as: "h2",
            placeholder: "Contact & Delivery heading",
            className:
              "block text-center text-2xl font-bold text-zinc-950 md:text-3xl",
            ariaLabel: "Edit contact section heading",
          })
        ) : (
          <h2 className="text-center text-2xl font-bold text-zinc-950 md:text-3xl">
            {props.heading}
          </h2>
        )}

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          {/* Contact Card */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6">
            <h3 className="text-base font-bold text-zinc-950">সরাসরি যোগাযোগ</h3>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--brand-primary)] text-white">
                  <Phone strokeWidth={1.5} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-500">
                    হটলাইন নম্বর
                  </p>
                  {editor ? (
                    editor.context.renderEditable({
                      fieldKey: "phone",
                      value: props.phone,
                      onCommit: (phone) => editor.onChange({ phone }),
                      as: "p",
                      placeholder: "017XXXXXXXX",
                      className: "block font-bold text-zinc-950",
                      ariaLabel: "Edit phone number",
                    })
                  ) : (
                    <a
                      href={cleanPhoneHref}
                      className="font-bold text-zinc-950 hover:underline"
                    >
                      {props.phone}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-emerald-700 text-white">
                  <MessageCircle strokeWidth={1.5} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-500">
                    WhatsApp সাপোর্ট
                  </p>
                  {editor ? (
                    editor.context.renderEditable({
                      fieldKey: "whatsappNumber",
                      value: props.whatsappNumber,
                      onCommit: (whatsappNumber) =>
                        editor.onChange({ whatsappNumber }),
                      as: "p",
                      placeholder: "WhatsApp number or link",
                      className: "block font-bold text-zinc-950",
                      ariaLabel: "Edit WhatsApp number",
                    })
                  ) : (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-zinc-950 hover:underline"
                    >
                      {props.whatsappNumber}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white">
                  <Globe strokeWidth={1.5} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Facebook পেজ
                  </p>
                  {editor ? (
                    editor.context.renderEditable({
                      fieldKey: "facebookUrl",
                      value: props.facebookUrl,
                      onCommit: (facebookUrl) =>
                        editor.onChange({ facebookUrl }),
                      as: "p",
                      placeholder: "https://facebook.com/yourpage",
                      className: "block truncate font-semibold text-zinc-900",
                      ariaLabel: "Edit Facebook URL",
                    })
                  ) : (
                    <a
                      href={facebookHref}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate font-semibold text-zinc-900 hover:underline"
                    >
                      {props.facebookUrl}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-zinc-200 text-zinc-900">
                  <Clock strokeWidth={1.5} className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-500">সাপোর্ট সময়</p>
                  {editor ? (
                    editor.context.renderEditable({
                      fieldKey: "businessHours",
                      value: props.businessHours,
                      onCommit: (businessHours) =>
                        editor.onChange({ businessHours }),
                      as: "p",
                      placeholder: "Business hours",
                      className: "block font-semibold text-zinc-900",
                      ariaLabel: "Edit business hours",
                    })
                  ) : (
                    <p className="font-semibold text-zinc-900">
                      {props.businessHours}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Timeline & Return Policy */}
          <div className="flex flex-col justify-between gap-5 rounded-xl border border-zinc-200 bg-zinc-50 p-6">
            <div>
              <div className="flex items-center gap-2">
                <Truck
                  strokeWidth={1.5}
                  className="h-5 w-5 text-[var(--brand-primary)]"
                />
                <h3 className="text-base font-bold text-zinc-950">
                  ডেলিভারি সময়সূচি
                </h3>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-zinc-700">
                {props.deliveryTimeline.map((line, idx) => (
                  <li
                    key={`timeline-${idx}-${line.slice(0, 12)}`}
                    className="flex items-start gap-2.5"
                  >
                    <CheckCircle2
                      strokeWidth={1.5}
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]"
                    />
                    {editor ? (
                      editor.context.renderEditable({
                        fieldKey: `deliveryTimeline.${idx}`,
                        value: line,
                        onCommit: (next) =>
                          editor.onChangeTimelineItem(idx, next),
                        as: "span",
                        placeholder: "Delivery detail",
                        className: "block flex-1 leading-relaxed",
                        ariaLabel: `Edit delivery timeline item ${idx + 1}`,
                      })
                    ) : (
                      <span className="leading-relaxed">{line}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  strokeWidth={1.5}
                  className="h-4 w-4 text-[var(--brand-primary)]"
                />
                {editor ? (
                  editor.context.renderEditable({
                    fieldKey: "returnPolicyTitle",
                    value: props.returnPolicyTitle,
                    onCommit: (returnPolicyTitle) =>
                      editor.onChange({ returnPolicyTitle }),
                    as: "h4",
                    placeholder: "Return policy title",
                    className: "block text-sm font-bold text-zinc-950",
                    ariaLabel: "Edit return policy title",
                  })
                ) : (
                  <h4 className="text-sm font-bold text-zinc-950">
                    {props.returnPolicyTitle}
                  </h4>
                )}
              </div>

              {editor ? (
                editor.context.renderEditable({
                  fieldKey: "returnPolicy",
                  value: props.returnPolicy,
                  onCommit: (returnPolicy) => editor.onChange({ returnPolicy }),
                  as: "p",
                  multiline: true,
                  placeholder: "Return & replacement policy details",
                  className: "mt-2 block text-xs leading-relaxed text-zinc-600",
                  ariaLabel: "Edit return policy",
                })
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  {props.returnPolicy}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
