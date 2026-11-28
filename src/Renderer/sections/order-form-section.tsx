"use client";

import { CodOrderSchema, type SiteConfig } from "@/lib/site-schema";
import { useState, type FormEvent } from "react";

type OrderFormProps = Extract<
  SiteConfig["sections"][number],
  { type: "order_form" }
>["props"];

interface OrderFormSectionProps {
  props: OrderFormProps;
  product: SiteConfig["product"];
  subdomain: string;
  utmSource?: string;
}

export function OrderFormSection({
  props,
  product,
  subdomain,
  utmSource,
}: OrderFormSectionProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<
    "inside_dhaka" | "outside_dhaka"
  >("inside_dhaka");
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedPayload, setSubmittedPayload] = useState<string | null>(null);

  const deliveryFee =
    deliveryZone === "inside_dhaka"
      ? product.deliveryInsideDhaka
      : product.deliveryOutsideDhaka;
  const subtotal = product.offerPrice * quantity;
  const grandTotal = subtotal + deliveryFee;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const result = CodOrderSchema.safeParse({
      customerName,
      phone,
      address,
      deliveryZone,
      quantity,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? "form");
        fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    // পরে এখানে তোমার NestJS POST /api/v1/orders হিট করবে
    const orderPayload = {
      shop: subdomain,
      productId: product.id,
      ...result.data,
      grandTotal,
      utmSource: utmSource ?? "direct",
    };

    setSubmittedPayload(JSON.stringify(orderPayload, null, 2));
  }

  return (
    <section id="order-section" className="mx-auto max-w-3xl px-4 py-14">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        <h2 className="text-2xl font-bold text-zinc-950">{props.heading}</h2>
        <p className="mt-1 text-sm text-zinc-600">{props.subtext}</p>

        {submittedPayload ? (
          <div className="mt-6 rounded-lg border border-emerald-300 bg-emerald-50 p-5">
            <h3 className="text-lg font-bold text-emerald-900">
              অর্ডার সফলভাবে রিসিভ হয়েছে!
            </h3>
            <p className="mt-1 text-sm text-emerald-800">
              সেলার ড্যাশবোর্ডে এই ডেটাটিই (UTM সহ) সেভ হবে:
            </p>
            <pre className="mt-3 overflow-x-auto rounded bg-zinc-950 p-3 text-xs text-zinc-100">
              {submittedPayload}
            </pre>
            <button
              type="button"
              onClick={() => setSubmittedPayload(null)}
              className="mt-4 rounded-md bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
            >
              আরেকটি টেস্ট অর্ডার দিন
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 grid gap-6 md:grid-cols-2"
          >
            {/* বাম পাশে: কাস্টমারের তথ্য */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-zinc-800">
                  আপনার নাম *
                </label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="যেমন: মাহামুদুল হাসান"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-800">
                  মোবাইল নম্বর *
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  inputMode="tel"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-800">
                  সম্পূর্ণ ঠিকানা *
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা/রোড নং, এলাকা, থানা, জেলা"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                )}
              </div>
            </div>

            {/* ডান পাশে: অর্ডার সামারি ও ডেলিভারি জোন */}
            <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-5">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-bold text-zinc-900">
                    {product.name}
                  </p>
                  <p className="text-xs text-zinc-500">{product.unitLabel}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-700">পরিমাণ</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="h-8 w-8 rounded border border-zinc-300 bg-white font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      className="h-8 w-8 rounded border border-zinc-300 bg-white font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-2 border-t border-zinc-200 pt-3 text-sm">
                  <label className="flex cursor-pointer items-center justify-between rounded border border-zinc-300 bg-white p-2.5">
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={deliveryZone === "inside_dhaka"}
                        onChange={() => setDeliveryZone("inside_dhaka")}
                      />
                      ঢাকার ভেতরে
                    </span>
                    <span className="font-semibold">
                      ৳{product.deliveryInsideDhaka}
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded border border-zinc-300 bg-white p-2.5">
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={deliveryZone === "outside_dhaka"}
                        onChange={() => setDeliveryZone("outside_dhaka")}
                      />
                      ঢাকার বাইরে
                    </span>
                    <span className="font-semibold">
                      ৳{product.deliveryOutsideDhaka}
                    </span>
                  </label>
                </div>

                <div className="space-y-1 border-t border-zinc-200 pt-3 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>সাবটোটাল</span>
                    <span>৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>ডেলিভারি চার্জ</span>
                    <span>৳{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-extrabold text-zinc-950">
                    <span>সর্বমোট (COD)</span>
                    <span>৳{grandTotal}</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 w-full rounded-lg bg-[var(--brand-primary)] py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                {props.submitLabel} — ৳{grandTotal}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
