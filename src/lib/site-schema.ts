import { z } from "zod";

export const RESERVED_SUBDOMAINS = new Set(["www", "app", "api", "admin"]);

export const BusinessTypeSchema = z.enum([
  "food",
  "fashion",
  "electronics",
  "general",
]);

export const OrderFieldTypeSchema = z.enum([
  "text",
  "tel",
  "textarea",
  "select",
  "radio",
]);

export const OrderFieldSystemRoleSchema = z.enum([
  "name",
  "phone",
  "address",
  "custom",
]);

export const OrderFieldSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  label: z.string().min(1),
  placeholder: z.string().default(""),
  type: OrderFieldTypeSchema,
  required: z.boolean().default(true),
  options: z.array(z.string()).optional(),
  systemRole: OrderFieldSystemRoleSchema.optional(),
});

export type OrderField = z.infer<typeof OrderFieldSchema>;
export type OrderFieldType = z.infer<typeof OrderFieldTypeSchema>;
export type OrderFieldSystemRole = z.infer<typeof OrderFieldSystemRoleSchema>;

export const DEFAULT_ORDER_FIELDS: readonly OrderField[] = [
  {
    id: "fld_name",
    name: "customerName",
    label: "আপনার নাম",
    placeholder: "যেমন: মাহামুদুল হাসান",
    type: "text",
    required: true,
    systemRole: "name",
  },
  {
    id: "fld_phone",
    name: "phone",
    label: "মোবাইল নম্বর",
    placeholder: "017XXXXXXXX",
    type: "tel",
    required: true,
    systemRole: "phone",
  },
  {
    id: "fld_address",
    name: "address",
    label: "সম্পূর্ণ ঠিকানা",
    placeholder: "বাসা/রোড নং, এলাকা, থানা, জেলা",
    type: "textarea",
    required: true,
    systemRole: "address",
  },
];

export function cloneDefaultOrderFields(): OrderField[] {
  return DEFAULT_ORDER_FIELDS.map((field) => ({
    ...field,
    options: field.options ? [...field.options] : undefined,
  }));
}

export const HeroSectionSchema = z.object({
  id: z.string(),
  type: z.literal("hero"),
  props: z.object({
    badge: z.string(),
    headline: z.string(),
    subheadline: z.string(),
    ctaText: z.string(),
    imageUrl: z.string().url(),
  }),
});

export const FeaturesSectionSchema = z.object({
  id: z.string(),
  type: z.literal("features"),
  props: z.object({
    heading: z.string(),
    items: z.array(
      z.object({
        id: z.string().optional(),
        title: z.string(),
        description: z.string(),
      }),
    ),
  }),
});

export const ReviewItemSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(1),
  location: z.string().default(""),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().min(1),
  verified: z.boolean().default(true),
});

export type ReviewItem = z.infer<typeof ReviewItemSchema>;

export const ReviewsSectionSchema = z.object({
  id: z.string(),
  type: z.literal("reviews"),
  props: z.object({
    heading: z.string(),
    subheading: z.string().default("আমাদের সম্মানিত ক্রেতাদের বাস্তব মতামত"),
    reviews: z.array(ReviewItemSchema),
  }),
});

export const ContactDeliverySectionSchema = z.object({
  id: z.string(),
  type: z.literal("contact_delivery"),
  props: z.object({
    heading: z.string(),
    phone: z.string(),
    whatsappNumber: z.string(),
    facebookUrl: z.string(),
    businessHours: z.string(),
    deliveryTimeline: z.array(z.string()),
    returnPolicyTitle: z.string().default("রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা"),
    returnPolicy: z.string(),
  }),
});

export const OrderFormSectionSchema = z.object({
  id: z.string(),
  type: z.literal("order_form"),
  props: z
    .object({
      heading: z.string(),
      subtext: z.string(),
      submitLabel: z.string(),
      allowOnlinePayment: z.boolean().default(false),
      fields: z.array(OrderFieldSchema).optional(),
    })
    .transform((props) => ({
      ...props,
      fields:
        props.fields && props.fields.length > 0
          ? props.fields.map((field) => ({
              ...field,
              options: field.options ? [...field.options] : undefined,
            }))
          : cloneDefaultOrderFields(),
    })),
});

export const PageSectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  FeaturesSectionSchema,
  ReviewsSectionSchema,
  OrderFormSectionSchema,
  ContactDeliverySectionSchema,
]);

export const ProductPackageSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  regularPrice: z.number().nonnegative(),
  offerPrice: z.number().positive(),
  badge: z.string().optional(),
});

export type ProductPackage = z.infer<typeof ProductPackageSchema>;

export const DeliveryZoneSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  charge: z.number().nonnegative(),
});

export type DeliveryZone = z.infer<typeof DeliveryZoneSchema>;

export const PaymentConfigSchema = z.object({
  codEnabled: z.boolean().default(true),
  onlinePaymentEnabled: z.boolean().default(false),
  onlinePaymentLabel: z.string().default("bKash / Nagad Send Money"),
  onlinePaymentNumber: z.string().default("01700-000000"),
  onlinePaymentInstructions: z
    .string()
    .default("উপরের নম্বরে Send Money করে নিচে Transaction ID দিন।"),
  requireTransactionId: z.boolean().default(true),
});

export type PaymentConfig = z.infer<typeof PaymentConfigSchema>;

const RawSiteConfigSchema = z.object({
  subdomain: z.string().min(2),
  shopName: z.string(),
  businessType: BusinessTypeSchema,
  seo: z.object({
    title: z.string(),
    description: z.string(),
  }),
  theme: z.object({
    primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    surfaceColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
  product: z.object({
    id: z.string(),
    name: z.string(),
    unitLabel: z.string(),
    regularPrice: z.number().positive(),
    offerPrice: z.number().positive(),
    deliveryInsideDhaka: z.number().nonnegative(),
    deliveryOutsideDhaka: z.number().nonnegative(),
  }),
  packages: z.array(ProductPackageSchema).optional(),
  deliveryZones: z.array(DeliveryZoneSchema).optional(),
  payment: PaymentConfigSchema.optional(),
  sections: z.array(PageSectionSchema),
});

export const SiteConfigSchema = RawSiteConfigSchema.transform((raw) => {
  const packages: ProductPackage[] =
    raw.packages && raw.packages.length > 0
      ? raw.packages
      : [
          {
            id: "pkg_default",
            label: raw.product.unitLabel,
            regularPrice: raw.product.regularPrice,
            offerPrice: raw.product.offerPrice,
            badge: "বেস্ট সেলার",
          },
        ];

  const deliveryZones: DeliveryZone[] =
    raw.deliveryZones && raw.deliveryZones.length > 0
      ? raw.deliveryZones
      : [
          {
            id: "zone_inside_dhaka",
            label: "ঢাকার ভেতরে",
            charge: raw.product.deliveryInsideDhaka,
          },
          {
            id: "zone_outside_dhaka",
            label: "ঢাকার বাইরে",
            charge: raw.product.deliveryOutsideDhaka,
          },
        ];

  const legacyOnlinePayment = raw.sections.some(
    (section) =>
      section.type === "order_form" && section.props.allowOnlinePayment,
  );

  const payment: PaymentConfig = raw.payment
    ? { ...raw.payment }
    : PaymentConfigSchema.parse({
        codEnabled: true,
        onlinePaymentEnabled: legacyOnlinePayment,
      });

  return {
    ...raw,
    packages,
    deliveryZones,
    payment,
  };
});

export const SubdomainSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "সাবডোমেইন কমপক্ষে ২ অক্ষরের হতে হবে")
  .max(32, "সাবডোমেইন সর্বোচ্চ ৩২ অক্ষরের হতে পারে")
  .regex(
    /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
    "শুধুমাত্র ছোট হাতের ইংরেজি অক্ষর, সংখ্যা এবং হাইফেন (-) ব্যবহার করা যাবে",
  )
  .refine(
    (val) => !RESERVED_SUBDOMAINS.has(val),
    "এই সাবডোমেইনটি সংরক্ষিত, অন্য নাম চেষ্টা করুন",
  );

export const CreateShopSchema = z.object({
  shopName: z
    .string()
    .trim()
    .min(2, "শপের নাম কমপক্ষে ২ অক্ষরের হতে হবে")
    .max(80, "শপের নাম সর্বোচ্চ ৮০ অক্ষরের হতে পারে"),
  subdomain: SubdomainSlugSchema,
  businessType: BusinessTypeSchema,
});

export type CreateShopInput = z.infer<typeof CreateShopSchema>;
export type BusinessType = z.infer<typeof BusinessTypeSchema>;
export type PageSection = z.infer<typeof PageSectionSchema>;
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
export type SiteConfigInput = z.input<typeof SiteConfigSchema>;

export const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

export function buildDynamicOrderSchema(
  fields: readonly OrderField[],
  options?: {
    requireTransactionId?: boolean;
  },
) {
  const fieldShape: Record<string, z.ZodType<string>> = {};

  for (const field of fields) {
    const isPhone = field.type === "tel" || field.systemRole === "phone";

    if (isPhone) {
      if (field.required) {
        fieldShape[field.name] = z
          .string()
          .trim()
          .regex(
            BD_PHONE_REGEX,
            "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)",
          );
      } else {
        fieldShape[field.name] = z
          .string()
          .trim()
          .refine(
            (val) => val === "" || BD_PHONE_REGEX.test(val),
            "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)",
          );
      }
      continue;
    }

    if (field.type === "select" || field.type === "radio") {
      const allowedOptions = (field.options ?? [])
        .map((opt) => opt.trim())
        .filter(Boolean);
      if (field.required) {
        fieldShape[field.name] = z
          .string()
          .trim()
          .min(1, `${field.label} নির্বাচন করুন`)
          .refine(
            (val) =>
              allowedOptions.length === 0 || allowedOptions.includes(val),
            `${field.label} থেকে একটি সঠিক অপশন নির্বাচন করুন`,
          );
      } else {
        fieldShape[field.name] = z.string().trim();
      }
      continue;
    }

    if (field.required) {
      if (field.systemRole === "name") {
        fieldShape[field.name] = z
          .string()
          .trim()
          .min(2, `${field.label} সঠিকভাবে লিখুন`);
      } else if (field.systemRole === "address") {
        fieldShape[field.name] = z
          .string()
          .trim()
          .min(6, `${field.label} বিস্তারিত লিখুন`);
      } else {
        fieldShape[field.name] = z
          .string()
          .trim()
          .min(1, `${field.label} পূরণ করুন`);
      }
    } else {
      fieldShape[field.name] = z.string().trim();
    }
  }

  const transactionIdSchema = options?.requireTransactionId
    ? z.string().trim().min(4, "সঠিক Transaction ID লিখুন")
    : z.string().trim().optional().default("");

  return z.object({
    fields: z.object(fieldShape),
    packageId: z.string().min(1, "একটি প্যাকেজ নির্বাচন করুন"),
    deliveryZoneId: z.string().min(1, "ডেলিভারি এরিয়া নির্বাচন করুন"),
    quantity: z.number().int().min(1).max(20),
    paymentMethod: z.enum(["cod", "online"]),
    transactionId: transactionIdSchema,
  });
}
