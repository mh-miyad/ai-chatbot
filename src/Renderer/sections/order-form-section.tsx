"use client";

import {
  Banknote,
  CheckCircle2,
  Minus,
  Package,
  Plus,
  Smartphone,
  Truck,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import type { SectionEditorContext } from "@/lib/editable-bridge";
import {
  buildDynamicOrderSchema,
  type DeliveryZone,
  type OrderField,
  type PaymentConfig,
  type ProductPackage,
  type SiteConfig,
} from "@/lib/site-schema";

export type OrderFormProps = Extract<
  SiteConfig["sections"][number],
  { type: "order_form" }
>["props"];

export interface OrderFormEditorBridge {
  context: SectionEditorContext;
  onChange: (
    patch: Partial<Pick<OrderFormProps, "heading" | "subtext" | "submitLabel">>,
  ) => void;
  onChangeFieldLabel: (fieldId: string, label: string) => void;
}

interface OrderFormSectionProps {
  props: OrderFormProps;
  product: SiteConfig["product"];
  packages?: ProductPackage[];
  deliveryZones?: DeliveryZone[];
  payment?: PaymentConfig;
  subdomain: string;
  utmSource?: string;
  editor?: OrderFormEditorBridge;
}

const FALLBACK_PAYMENT: PaymentConfig = {
  codEnabled: true,
  onlinePaymentEnabled: false,
  onlinePaymentLabel: "bKash / Nagad Send Money",
  onlinePaymentNumber: "01700-000000",
  onlinePaymentInstructions:
    "উপরের নম্বরে Send Money করে নিচে Transaction ID দিন।",
  requireTransactionId: true,
};

export function OrderFormSection({
  props,
  product,
  packages = [],
  deliveryZones = [],
  payment = FALLBACK_PAYMENT,
  subdomain,
  utmSource,
  editor,
}: OrderFormSectionProps) {
  const fields = props.fields ?? [];
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    packages[0]?.id ?? "",
  );
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    deliveryZones[0]?.id ?? "",
  );
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">(
    payment.codEnabled ? "cod" : "online",
  );
  const [transactionId, setTransactionId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedPayload, setSubmittedPayload] = useState<string | null>(null);

  const activePackage: ProductPackage = packages.find(
    (pkg) => pkg.id === selectedPackageId,
  ) ??
    packages[0] ?? {
      id: "pkg_fallback",
      label: product.unitLabel,
      regularPrice: product.regularPrice,
      offerPrice: product.offerPrice,
    };

  const activeZone: DeliveryZone = deliveryZones.find(
    (zone) => zone.id === selectedZoneId,
  ) ??
    deliveryZones[0] ?? {
      id: "zone_fallback",
      label: "ঢাকার ভেতরে",
      charge: product.deliveryInsideDhaka,
    };

  const effectivePaymentMethod: "cod" | "online" =
    paymentMethod === "online" && payment.onlinePaymentEnabled
      ? "online"
      : payment.codEnabled
        ? "cod"
        : "online";

  const showPaymentSelector =
    payment.codEnabled && payment.onlinePaymentEnabled;
  const subtotal = activePackage.offerPrice * quantity;
  const deliveryFee = activeZone.charge;
  const grandTotal = subtotal + deliveryFee;

  function setFieldValue(name: string, value: string) {
    setFieldValues((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (editor) return;

    setErrors({});

    const normalizedFields: Record<string, string> = {};
    for (const field of fields) {
      normalizedFields[field.name] = fieldValues[field.name] ?? "";
    }

    const schema = buildDynamicOrderSchema(fields, {
      requireTransactionId:
        effectivePaymentMethod === "online" && payment.requireTransactionId,
    });

    const result = schema.safeParse({
      fields: normalizedFields,
      packageId: activePackage.id,
      deliveryZoneId: activeZone.id,
      quantity,
      paymentMethod: effectivePaymentMethod,
      transactionId,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key =
          issue.path[0] === "fields" && issue.path[1] !== undefined
            ? String(issue.path[1])
            : String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    const orderPayload = {
      shop: subdomain,
      productId: product.id,
      productName: product.name,
      package: {
        id: activePackage.id,
        label: activePackage.label,
        unitPrice: activePackage.offerPrice,
      },
      quantity: result.data.quantity,
      deliveryZone: {
        id: activeZone.id,
        label: activeZone.label,
        charge: activeZone.charge,
      },
      paymentMethod: result.data.paymentMethod,
      ...(result.data.paymentMethod === "online" && result.data.transactionId
        ? { transactionId: result.data.transactionId }
        : {}),
      customer: result.data.fields,
      subtotal,
      deliveryFee,
      grandTotal,
      utmSource: utmSource ?? "direct",
    };

    setSubmittedPayload(JSON.stringify(orderPayload, null, 2));
  }

  return (
    <section id="order-section" className="mx-auto max-w-4xl px-4 py-14">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        {editor ? (
          editor.context.renderEditable({
            fieldKey: "heading",
            value: props.heading,
            onCommit: (heading) => editor.onChange({ heading }),
            as: "h2",
            placeholder: "Order form heading",
            className: "block text-2xl font-bold text-zinc-950",
            ariaLabel: "Edit order form heading",
          })
        ) : (
          <h2 className="text-2xl font-bold text-zinc-950">{props.heading}</h2>
        )}

        {editor ? (
          editor.context.renderEditable({
            fieldKey: "subtext",
            value: props.subtext,
            onCommit: (subtext) => editor.onChange({ subtext }),
            as: "p",
            multiline: true,
            placeholder: "Order form subtext",
            className: "mt-1 block text-sm text-zinc-600",
            ariaLabel: "Edit order form subtext",
          })
        ) : (
          <p className="mt-1 text-sm text-zinc-600">{props.subtext}</p>
        )}

        {submittedPayload ? (
          <div className="mt-6 rounded-lg border border-emerald-300 bg-emerald-50 p-5">
            <div className="flex items-center gap-2 text-emerald-900">
              <CheckCircle2 className="h-5 w-5" />
              <h3 className="text-lg font-bold">অর্ডার সফলভাবে রিসিভ হয়েছে!</h3>
            </div>
            <p className="mt-1 text-sm text-emerald-800">
              সেলার ড্যাশবোর্ডে এই ডেটাটিই (প্যাকেজ, ডেলিভারি জোন ও UTM সহ) সেভ হবে:
            </p>
            <pre className="mt-3 overflow-x-auto rounded bg-zinc-950 p-3 text-xs text-zinc-100">
              {submittedPayload}
            </pre>
            <button
              type="button"
              onClick={() => setSubmittedPayload(null)}
              className="mt-4 rounded-md bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              আরেকটি টেস্ট অর্ডার দিন
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            {/* Step 1: Package / Variant Selector */}
            {packages.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
                  <Package className="h-4 w-4 text-[var(--brand-primary)]" />
                  <span>প্যাকেজ নির্বাচন করুন</span>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {packages.map((pkg) => {
                    const isSelected = pkg.id === activePackage.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPackageId(pkg.id)}
                        className={`relative flex flex-col items-start rounded-lg border-2 p-3.5 text-left transition-colors ${
                          isSelected
                            ? "border-[var(--brand-primary)] bg-zinc-50"
                            : "border-zinc-200 bg-white hover:border-zinc-400"
                        }`}
                      >
                        {pkg.badge && (
                          <span className="mb-1.5 rounded bg-[var(--brand-primary)] px-2 py-0.5 text-[10px] font-bold text-white">
                            {pkg.badge}
                          </span>
                        )}
                        <span className="text-sm font-bold text-zinc-950">
                          {pkg.label}
                        </span>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-base font-extrabold text-[var(--brand-primary)]">
                            ৳{pkg.offerPrice}
                          </span>
                          {pkg.regularPrice > pkg.offerPrice && (
                            <span className="text-xs text-zinc-400 line-through">
                              ৳{pkg.regularPrice}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              {/* Left Column: Dynamic Customer Fields */}
              <div className="space-y-4">
                {fields.map((field) => (
                  <DynamicFieldControl
                    key={field.id}
                    field={field}
                    value={fieldValues[field.name] ?? ""}
                    error={errors[field.name]}
                    onChange={(val) => setFieldValue(field.name, val)}
                    editor={editor}
                  />
                ))}
              </div>

              {/* Right Column: Quantity, Delivery Zones, Payment & Summary */}
              <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-5">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-bold text-zinc-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {activePackage.label} — ৳{activePackage.offerPrice}
                    </p>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center justify-between border-t border-zinc-200 pt-3">
                    <span className="text-sm font-medium text-zinc-700">
                      পরিমাণ
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-zinc-950">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        className="flex h-8 w-8 items-center justify-center rounded border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Delivery Zones */}
                  <div className="space-y-2 border-t border-zinc-200 pt-3 text-sm">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-zinc-600">
                      <Truck className="h-3.5 w-3.5" />
                      <span>ডেলিভারি এরিয়া</span>
                    </div>
                    {deliveryZones.map((zone) => {
                      const isChecked = zone.id === activeZone.id;
                      return (
                        <label
                          key={zone.id}
                          className={`flex cursor-pointer items-center justify-between rounded border p-2.5 transition-colors ${
                            isChecked
                              ? "border-[var(--brand-primary)] bg-white"
                              : "border-zinc-300 bg-white hover:border-zinc-400"
                          }`}
                        >
                          <span className="flex items-center gap-2 text-zinc-900">
                            <input
                              type="radio"
                              name={`delivery_zone_${subdomain}`}
                              checked={isChecked}
                              onChange={() => setSelectedZoneId(zone.id)}
                              className="accent-[var(--brand-primary)]"
                            />
                            {zone.label}
                          </span>
                          <span className="font-semibold text-zinc-900">
                            ৳{zone.charge}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {/* Payment Method Selector / Info */}
                  <div className="space-y-2 border-t border-zinc-200 pt-3 text-sm">
                    <p className="text-xs font-bold uppercase tracking-wide text-zinc-600">
                      পেমেন্ট মেথড
                    </p>

                    {showPaymentSelector ? (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("cod")}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            effectivePaymentMethod === "cod"
                              ? "border-[var(--brand-primary)] bg-white text-zinc-950"
                              : "border-zinc-300 bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          <Banknote className="h-3.5 w-3.5" />
                          ক্যাশ অন ডেলিভারি
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("online")}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            effectivePaymentMethod === "online"
                              ? "border-[var(--brand-primary)] bg-white text-zinc-950"
                              : "border-zinc-300 bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          <Smartphone className="h-3.5 w-3.5" />
                          {payment.onlinePaymentLabel}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-800">
                        {effectivePaymentMethod === "cod" ? (
                          <>
                            <Banknote className="h-4 w-4 text-[var(--brand-primary)]" />
                            <span>ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পেমেন্ট)</span>
                          </>
                        ) : (
                          <>
                            <Smartphone className="h-4 w-4 text-[var(--brand-primary)]" />
                            <span>{payment.onlinePaymentLabel}</span>
                          </>
                        )}
                      </div>
                    )}

                    {effectivePaymentMethod === "online" &&
                      payment.onlinePaymentEnabled && (
                        <div className="space-y-2 rounded-lg border border-zinc-300 bg-white p-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-zinc-700">
                              {payment.onlinePaymentLabel}
                            </span>
                            <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono font-bold text-white">
                              {payment.onlinePaymentNumber}
                            </span>
                          </div>
                          <p className="text-zinc-600">
                            {payment.onlinePaymentInstructions}
                          </p>
                          {payment.requireTransactionId && (
                            <div>
                              <label className="block font-semibold text-zinc-800">
                                Transaction ID *
                                <input
                                  type="text"
                                  value={transactionId}
                                  readOnly={Boolean(editor)}
                                  onChange={(e) =>
                                    setTransactionId(e.target.value)
                                  }
                                  placeholder="যেমন: 9G7H2K1L0P"
                                  className="mt-1 w-full rounded border border-zinc-300 px-2.5 py-2 text-xs text-zinc-900 outline-none focus:border-zinc-900"
                                />
                              </label>
                              {errors.transactionId && (
                                <p className="mt-1 text-xs text-red-600">
                                  {errors.transactionId}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                  </div>

                  {/* Totals */}
                  <div className="space-y-1 border-t border-zinc-200 pt-3 text-sm">
                    <div className="flex justify-between text-zinc-600">
                      <span>
                        সাবটোটাল ({quantity}x ৳{activePackage.offerPrice})
                      </span>
                      <span>৳{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>ডেলিভারি চার্জ ({activeZone.label})</span>
                      <span>৳{deliveryFee}</span>
                    </div>
                    <div className="flex justify-between pt-2 text-base font-extrabold text-zinc-950">
                      <span>
                        সর্বমোট (
                        {effectivePaymentMethod === "cod" ? "COD" : "Online"})
                      </span>
                      <span>৳{grandTotal}</span>
                    </div>
                  </div>
                </div>

                {editor ? (
                  <div className="mt-5 flex w-full items-center justify-center gap-1 rounded-lg bg-[var(--brand-primary)] py-3 text-sm font-bold text-white">
                    {editor.context.renderEditable({
                      fieldKey: "submitLabel",
                      value: props.submitLabel,
                      onCommit: (submitLabel) =>
                        editor.onChange({ submitLabel }),
                      as: "span",
                      placeholder: "Submit button label",
                      ariaLabel: "Edit order submit button label",
                    })}
                    <span> — ৳{grandTotal}</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="mt-5 w-full rounded-lg bg-[var(--brand-primary)] py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                  >
                    {props.submitLabel} — ৳{grandTotal}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

function DynamicFieldControl({
  field,
  value,
  error,
  onChange,
  editor,
}: {
  field: OrderField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  editor?: OrderFormEditorBridge;
}) {
  const inputId = `order_field_${field.id}`;
  const options = field.options ?? [];

  return (
    <div>
      <div className="flex items-center gap-1 text-sm font-semibold text-zinc-800">
        {editor ? (
          editor.context.renderEditable({
            fieldKey: `fields.${field.id}`,
            value: field.label,
            onCommit: (label) => editor.onChangeFieldLabel(field.id, label),
            as: "span",
            placeholder: "Field label",
            ariaLabel: `Edit field label ${field.label}`,
          })
        ) : (
          <label htmlFor={inputId}>{field.label}</label>
        )}
        {field.required && <span className="text-red-600">*</span>}
      </div>

      {field.type === "textarea" && (
        <textarea
          id={inputId}
          rows={3}
          value={value}
          readOnly={Boolean(editor)}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
        />
      )}

      {(field.type === "text" || field.type === "tel") && (
        <input
          id={inputId}
          type={field.type === "tel" ? "tel" : "text"}
          inputMode={field.type === "tel" ? "tel" : undefined}
          value={value}
          readOnly={Boolean(editor)}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
        />
      )}

      {field.type === "select" && (
        <select
          id={inputId}
          value={value}
          disabled={Boolean(editor)}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
        >
          <option value="">{field.placeholder || "নির্বাচন করুন"}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      )}

      {field.type === "radio" && (
        <div className="mt-1.5 flex flex-wrap gap-2">
          {options.map((opt) => {
            const active = value === opt;
            return (
              <label
                key={opt}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--brand-primary)] bg-zinc-900 text-white"
                    : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400"
                }`}
              >
                <input
                  type="radio"
                  name={inputId}
                  value={opt}
                  checked={active}
                  disabled={Boolean(editor)}
                  onChange={() => onChange(opt)}
                  className="sr-only"
                />
                {opt}
              </label>
            );
          })}
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
