import { z } from "zod";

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
        title: z.string(),
        description: z.string(),
      }),
    ),
  }),
});

export const OrderFormSectionSchema = z.object({
  id: z.string(),
  type: z.literal("order_form"),
  props: z.object({
    heading: z.string(),
    subtext: z.string(),
    submitLabel: z.string(),
    allowOnlinePayment: z.boolean(),
  }),
});

export const PageSectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  FeaturesSectionSchema,
  OrderFormSectionSchema,
]);

export const SiteConfigSchema = z.object({
  subdomain: z.string().min(2),
  shopName: z.string(),
  businessType: z.enum(["food", "fashion", "electronics", "general"]),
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
  sections: z.array(PageSectionSchema),
});

export const CodOrderSchema = z.object({
  customerName: z.string().trim().min(2, "আপনার সঠিক নাম লিখুন"),
  phone: z
    .string()
    .trim()
    .regex(
      /^01[3-9]\d{8}$/,
      "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)",
    ),
  address: z.string().trim().min(8, "বিস্তারিত ডেলিভারি ঠিকানা লিখুন"),
  deliveryZone: z.enum(["inside_dhaka", "outside_dhaka"]),
  quantity: z.number().int().min(1).max(20),
});

export type PageSection = z.infer<typeof PageSectionSchema>;
export type SiteConfig = z.infer<typeof SiteConfigSchema>;
export type CodOrderInput = z.infer<typeof CodOrderSchema>;
