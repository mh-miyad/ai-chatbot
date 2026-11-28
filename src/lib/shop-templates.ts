import {
  type BusinessType,
  cloneDefaultOrderFields,
  type SiteConfig,
  SiteConfigSchema,
} from "./site-schema";

export interface BusinessTemplateOption {
  type: BusinessType;
  label: string;
  tagline: string;
  accentColor: string;
}

export const BUSINESS_TEMPLATE_OPTIONS: readonly BusinessTemplateOption[] = [
  {
    type: "food",
    label: "Food & Organic",
    tagline: "Mango, honey, ghee, spices & seasonal groceries",
    accentColor: "#c2410c",
  },
  {
    type: "fashion",
    label: "Fashion & Apparel",
    tagline: "Three-piece, punjabi, saree, footwear & accessories",
    accentColor: "#881337",
  },
  {
    type: "electronics",
    label: "Gadgets & Tech",
    tagline: "Smartwatches, earbuds, powerbanks & home devices",
    accentColor: "#1e3a8a",
  },
  {
    type: "general",
    label: "General Store",
    tagline: "Home essentials, wellness, beauty & everyday products",
    accentColor: "#14532d",
  },
];

export function createStarterSiteConfig(input: {
  subdomain: string;
  shopName: string;
  businessType: BusinessType;
}): SiteConfig {
  const subdomain = input.subdomain.trim().toLowerCase();
  const shopName = input.shopName.trim();

  switch (input.businessType) {
    case "food":
      return SiteConfigSchema.parse({
        subdomain,
        shopName,
        businessType: "food",
        seo: {
          title: `খাঁটি প্রাকৃতিক পণ্য | ${shopName}`,
          description: `${shopName} থেকে শতভাগ খাঁটি ও কেমিক্যালমুক্ত পণ্য হোম ডেলিভারিতে অর্ডার করুন।`,
        },
        theme: {
          primaryColor: "#c2410c",
          surfaceColor: "#fafaf9",
        },
        product: {
          id: `prod_${subdomain}_main`,
          name: "খাঁটি প্রাকৃতিক স্পেশাল প্যাক",
          unitLabel: "৫ কেজি ফ্যামিলি প্যাক",
          regularPrice: 1250,
          offerPrice: 990,
          deliveryInsideDhaka: 80,
          deliveryOutsideDhaka: 130,
        },
        packages: [
          {
            id: "pkg_3kg",
            label: "৩ কেজি প্যাক",
            regularPrice: 800,
            offerPrice: 650,
          },
          {
            id: "pkg_5kg",
            label: "৫ কেজি ফ্যামিলি প্যাক",
            regularPrice: 1250,
            offerPrice: 990,
            badge: "জনপ্রিয়",
          },
          {
            id: "pkg_10kg",
            label: "১০ কেজি ভ্যালু প্যাক",
            regularPrice: 2400,
            offerPrice: 1850,
            badge: "বেস্ট ভ্যালু",
          },
        ],
        deliveryZones: [
          { id: "zone_inside_dhaka", label: "ঢাকার ভেতরে", charge: 80 },
          { id: "zone_sub_dhaka", label: "সাব-ঢাকা", charge: 100 },
          { id: "zone_outside_dhaka", label: "ঢাকার বাইরে", charge: 130 },
        ],
        payment: {
          codEnabled: true,
          onlinePaymentEnabled: false,
          onlinePaymentLabel: "bKash / Nagad Send Money",
          onlinePaymentNumber: "01700-000000",
          onlinePaymentInstructions:
            "উপরের নম্বরে Send Money করে নিচে Transaction ID দিন।",
          requireTransactionId: true,
        },
        sections: [
          {
            id: "sec_hero_1",
            type: "hero",
            props: {
              badge: "১০০% কেমিক্যাল ও ফরমালিন মুক্ত",
              headline: `${shopName}-এর সরাসরি বাছাইকৃত খাঁটি পণ্য`,
              subheadline:
                "কোনো অগ্রিম টাকা ছাড়াই অর্ডার করুন। পণ্য হাতে পেয়ে যাচাই করে তারপর ডেলিভারি ম্যানকে টাকা দিন।",
              ctaText: "এখনই অর্ডার করুন",
              imageUrl:
                "https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=80",
            },
          },
          {
            id: "sec_feat_1",
            type: "features",
            props: {
              heading: "কেন আমাদের কাছ থেকে অর্ডার করবেন?",
              items: [
                {
                  id: "feat_1",
                  title: "সরাসরি উৎস থেকে সংগ্রহ",
                  description:
                    "কোনো মধ্যস্বত্বভোগী ছাড়াই ফ্রেশ ও বাছাইকৃত মানের পণ্য প্যাকিং করা হয়।",
                },
                {
                  id: "feat_2",
                  title: "সম্পূর্ণ ক্যাশ অন ডেলিভারি",
                  description:
                    "অগ্রিম এক টাকাও লাগবে না। পণ্য হাতে পেয়ে নিশ্চিত হয়ে পেমেন্ট করবেন।",
                },
                {
                  id: "feat_3",
                  title: "ইনস্ট্যান্ট রিপ্লেসমেন্ট গ্যারান্টি",
                  description:
                    "পরিবহনে কোনো পণ্য ক্ষতিগ্রস্ত হলে দ্রুত ফ্রি রিপ্লেসমেন্ট পাবেন।",
                },
              ],
            },
          },
          {
            id: "sec_reviews_1",
            type: "reviews",
            props: {
              heading: "ক্রেতাদের মতামত ও রিভিউ",
              subheading: "সারা দেশের অসংখ্য সন্তুষ্ট ক্রেতার অভিজ্ঞতা",
              reviews: [
                {
                  id: "rev_1",
                  author: "তানভীর আহমেদ",
                  location: "ধানমন্ডি, ঢাকা",
                  rating: 5,
                  comment:
                    "প্যাকেজিং দারুণ ছিল এবং মান একদম খাঁটি। পরিবারের সবাই খুব পছন্দ করেছে।",
                  verified: true,
                },
                {
                  id: "rev_2",
                  author: "নুসরাত জাহান",
                  location: "চট্টগ্রাম",
                  rating: 5,
                  comment:
                    "অর্ডারের ৪৮ ঘণ্টার মধ্যেই হাতে পেয়েছি। কোনো অগ্রিম ছাড়াই এত ভালো সার্ভিস আশা করিনি।",
                  verified: true,
                },
                {
                  id: "rev_3",
                  author: "রাকিবুল ইসলাম",
                  location: "সিলেট",
                  rating: 5,
                  comment:
                    "দ্বিতীয়বার অর্ডার করলাম। স্বাদ এবং কোয়ালিটি আগের মতোই অসাধারণ।",
                  verified: true,
                },
              ],
            },
          },
          {
            id: "sec_order_1",
            type: "order_form",
            props: {
              heading: "অর্ডার কনফার্ম করতে নিচের ফর্মটি পূরণ করুন",
              subtext: "সারা বাংলাদেশে ৪৮ থেকে ৭২ ঘণ্টার মধ্যে হোম ডেলিভারি।",
              submitLabel: "অর্ডার কনফার্ম করুন",
              allowOnlinePayment: false,
              fields: cloneDefaultOrderFields(),
            },
          },
          {
            id: "sec_contact_1",
            type: "contact_delivery",
            props: {
              heading: "যোগাযোগ ও ডেলিভারি নীতিমালা",
              phone: "01711-000000",
              whatsappNumber: "01711-000000",
              facebookUrl: `https://facebook.com/${subdomain}`,
              businessHours: "প্রতিদিন সকাল ৯টা থেকে রাত ১০টা",
              deliveryTimeline: [
                "ঢাকার ভেতরে ২৪ থেকে ৪৮ ঘণ্টার মধ্যে হোম ডেলিভারি",
                "ঢাকার বাইরে ৪৮ থেকে ৭২ ঘণ্টার মধ্যে কুরিয়ার ডেলিভারি",
                "ডেলিভারি ম্যানের সামনে পণ্য চেক করে নেওয়ার সুযোগ",
              ],
              returnPolicyTitle: "রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা",
              returnPolicy:
                "পণ্য নষ্ট বা ছবির সাথে অমিল হলে ডেলিভারি চার্জ ছাড়াই সাথে সাথে রিটার্ন অথবা ২৪ ঘণ্টার মধ্যে রিপ্লেসমেন্ট পাবেন।",
            },
          },
        ],
      });

    case "fashion":
      return SiteConfigSchema.parse({
        subdomain,
        shopName,
        businessType: "fashion",
        seo: {
          title: `প্রিমিয়াম কালেকশন | ${shopName}`,
          description: `${shopName}-এর এক্সক্লুসিভ ফ্যাশন কালেকশন ক্যাশ অন ডেলিভারিতে অর্ডার করুন।`,
        },
        theme: {
          primaryColor: "#881337",
          surfaceColor: "#fafaf9",
        },
        product: {
          id: `prod_${subdomain}_main`,
          name: "প্রিমিয়াম কটন কালেকশন",
          unitLabel: "১ সেট (ফ্রি সাইজ)",
          regularPrice: 2200,
          offerPrice: 1650,
          deliveryInsideDhaka: 70,
          deliveryOutsideDhaka: 120,
        },
        packages: [
          {
            id: "pkg_1set",
            label: "১ পিস সেট",
            regularPrice: 2200,
            offerPrice: 1650,
            badge: "জনপ্রিয়",
          },
          {
            id: "pkg_2set",
            label: "২ পিস কম্বো সেট",
            regularPrice: 4400,
            offerPrice: 3100,
            badge: "সাশ্রয়ী",
          },
        ],
        deliveryZones: [
          { id: "zone_inside_dhaka", label: "ঢাকার ভেতরে", charge: 70 },
          { id: "zone_sub_dhaka", label: "সাব-ঢাকা", charge: 100 },
          { id: "zone_outside_dhaka", label: "ঢাকার বাইরে", charge: 120 },
        ],
        payment: {
          codEnabled: true,
          onlinePaymentEnabled: true,
          onlinePaymentLabel: "bKash / Nagad",
          onlinePaymentNumber: "01700-000000",
          onlinePaymentInstructions:
            "অগ্রিম পেমেন্ট করতে চাইলে Send Money করে নিচে Transaction ID দিন।",
          requireTransactionId: true,
        },
        sections: [
          {
            id: "sec_hero_1",
            type: "hero",
            props: {
              badge: "লিমিটেড স্টক কালেকশন",
              headline: `${shopName}-এর এক্সক্লুসিভ ১০০% পিওর কটন কালেকশন`,
              subheadline:
                "রং ওঠার কোনো ভয় নেই। ডেলিভারি ম্যানের সামনে কাপড় চেক করে নেওয়ার সুযোগ থাকছে।",
              ctaText: "অর্ডার করতে ক্লিক করুন",
              imageUrl:
                "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=900&q=80",
            },
          },
          {
            id: "sec_feat_1",
            type: "features",
            props: {
              heading: "কাপড়ের কোয়ালিটি ডিটেইলস",
              items: [
                {
                  id: "feat_1",
                  title: "১০০% কালার গ্যারান্টি",
                  description:
                    "ধোয়ার পর রং উঠলে বা কাপড় সংকুচিত হলে সহজ এক্সচেঞ্জ সুবিধা।",
                },
                {
                  id: "feat_2",
                  title: "আরামদায়ক ও প্রিমিয়াম ফিনিশিং",
                  description:
                    "গরম ও উৎসব—উভয় সময়ের জন্য মানানসই নিখুঁত সেলাই ও ফেব্রিক।",
                },
                {
                  id: "feat_3",
                  title: "চেক করে নেওয়ার সুবিধা",
                  description:
                    "ছবির সাথে মিল না থাকলে ডেলিভারি ম্যানের কাছেই রিটার্ন করতে পারবেন।",
                },
              ],
            },
          },
          {
            id: "sec_reviews_1",
            type: "reviews",
            props: {
              heading: "সম্মানিত ক্রেতাদের রিভিউ",
              subheading: "যারা ইতিমধ্যে আমাদের কালেকশন নিয়েছেন",
              reviews: [
                {
                  id: "rev_1",
                  author: "ফারহানা আক্তার",
                  location: "উত্তরা, ঢাকা",
                  rating: 5,
                  comment: "কাপড়ের মান ছবির চেয়েও সুন্দর। গরমে পরতে খুবই আরামদায়ক।",
                  verified: true,
                },
                {
                  id: "rev_2",
                  author: "সাদিয়া করিম",
                  location: "খুলনা",
                  rating: 5,
                  comment: "ঠিক সময়ে ডেলিভারি পেয়েছি এবং কালার একদম পারফেক্ট ছিল।",
                  verified: true,
                },
              ],
            },
          },
          {
            id: "sec_order_1",
            type: "order_form",
            props: {
              heading: "ক্যাশ অন ডেলিভারিতে অর্ডার করুন",
              subtext: "স্টক সীমিত, দ্রুত আপনার সাইজ ও অর্ডার বুক করুন।",
              submitLabel: "অর্ডার সম্পন্ন করুন",
              allowOnlinePayment: true,
              fields: [
                ...cloneDefaultOrderFields(),
                {
                  id: "fld_size",
                  name: "size",
                  label: "সাইজ নির্বাচন করুন",
                  placeholder: "সাইজ বেছে নিন",
                  type: "radio",
                  required: true,
                  options: ["M", "L", "XL", "XXL"],
                  systemRole: "custom",
                },
              ],
            },
          },
          {
            id: "sec_contact_1",
            type: "contact_delivery",
            props: {
              heading: "যোগাযোগ ও ডেলিভারি তথ্য",
              phone: "01711-000000",
              whatsappNumber: "01711-000000",
              facebookUrl: `https://facebook.com/${subdomain}`,
              businessHours: "সকাল ১০টা থেকে রাত ১১টা",
              deliveryTimeline: [
                "ঢাকা সিটিতে ২৪ ঘণ্টার মধ্যে দ্রুত ডেলিভারি",
                "সারা দেশে ২ থেকে ৩ দিনের মধ্যে হোম ডেলিভারি",
                "সাইজ না মিললে সহজ এক্সচেঞ্জ সুবিধা",
              ],
              returnPolicyTitle: "রিটার্ন ও এক্সচেঞ্জ পলিসি",
              returnPolicy:
                "ডেলিভারি ম্যানের সামনে পণ্য যাচাই করে নিতে পারবেন। সাইজ বা কালারে সমস্যা থাকলে ৩ দিনের মধ্যে এক্সচেঞ্জ করা যাবে।",
            },
          },
        ],
      });

    case "electronics":
      return SiteConfigSchema.parse({
        subdomain,
        shopName,
        businessType: "electronics",
        seo: {
          title: `অরিজিনাল স্মার্ট গ্যাজেট | ${shopName}`,
          description: `${shopName} থেকে অফিসিয়াল ওয়ারেন্টিসহ প্রিমিয়াম গ্যাজেট অর্ডার করুন।`,
        },
        theme: {
          primaryColor: "#1e3a8a",
          surfaceColor: "#f8fafc",
        },
        product: {
          id: `prod_${subdomain}_main`,
          name: "প্রো ওয়্যারলেস স্মার্ট গ্যাজেট",
          unitLabel: "স্ট্যান্ডার্ড এডিশন (১ বছর ওয়ারেন্টি)",
          regularPrice: 3200,
          offerPrice: 2490,
          deliveryInsideDhaka: 80,
          deliveryOutsideDhaka: 130,
        },
        packages: [
          {
            id: "pkg_standard",
            label: "স্ট্যান্ডার্ড প্যাক",
            regularPrice: 3200,
            offerPrice: 2490,
            badge: "জনপ্রিয়",
          },
          {
            id: "pkg_pro_combo",
            label: "প্রো কম্বো (এক্সট্রা ক্যাবল + কেস)",
            regularPrice: 3900,
            offerPrice: 2950,
            badge: "বেস্ট ডিল",
          },
        ],
        deliveryZones: [
          { id: "zone_inside_dhaka", label: "ঢাকার ভেতরে", charge: 80 },
          { id: "zone_sub_dhaka", label: "সাব-ঢাকা", charge: 100 },
          { id: "zone_outside_dhaka", label: "ঢাকার বাইরে", charge: 130 },
        ],
        payment: {
          codEnabled: true,
          onlinePaymentEnabled: true,
          onlinePaymentLabel: "bKash / Nagad",
          onlinePaymentNumber: "01700-000000",
          onlinePaymentInstructions:
            "অগ্রিম পেমেন্ট করতে চাইলে Send Money করে নিচে Transaction ID দিন।",
          requireTransactionId: true,
        },
        sections: [
          {
            id: "sec_hero_1",
            type: "hero",
            props: {
              badge: "অফিসিয়াল ১ বছরের ওয়ারেন্টি",
              headline: `${shopName}-এর প্রিমিয়াম স্মার্ট গ্যাজেট এখন স্পেশাল অফারে`,
              subheadline:
                "ব্যাটারি ব্যাকআপ, ফাস্ট চার্জিং এবং প্রিমিয়াম বিল্ড কোয়ালিটি—সবকিছু এক ডিভাইসে।",
              ctaText: "অফার প্রাইসে অর্ডার করুন",
              imageUrl:
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80",
            },
          },
          {
            id: "sec_feat_1",
            type: "features",
            props: {
              heading: "কেন এই গ্যাজেটটি সেরা?",
              items: [
                {
                  id: "feat_1",
                  title: "দীর্ঘস্থায়ী ব্যাটারি লাইফ",
                  description: "এক চার্জে টানা কয়েক দিন ব্যবহার এবং ফাস্ট চার্জিং সাপোর্ট।",
                },
                {
                  id: "feat_2",
                  title: "অফিসিয়াল রিপ্লেসমেন্ট ওয়ারেন্টি",
                  description:
                    "যেকোনো টেকনিক্যাল সমস্যায় দ্রুত ওয়ারেন্টি সার্ভিস ও সাপোর্ট।",
                },
                {
                  id: "feat_3",
                  title: "সারা দেশে নিরাপদ ডেলিভারি",
                  description: "বাবল র‍্যাপড সিকিউর প্যাকেজিংয়ে হোম ডেলিভারি সুবিধা।",
                },
              ],
            },
          },
          {
            id: "sec_reviews_1",
            type: "reviews",
            props: {
              heading: "ভেরিফায়েড ক্রেতাদের রিভিউ",
              subheading: "ব্যবহারকারীদের বাস্তব ফিডব্যাক",
              reviews: [
                {
                  id: "rev_1",
                  author: "মাহমুদুল হাসান",
                  location: "মিরপুর, ঢাকা",
                  rating: 5,
                  comment:
                    "বিল্ড কোয়ালিটি খুব সলিড। দাম অনুযায়ী সেরা পারফরম্যান্স পেয়েছি।",
                  verified: true,
                },
                {
                  id: "rev_2",
                  author: "আরিফুর রহমান",
                  location: "রাজশাহী",
                  rating: 5,
                  comment: "সিলড বক্স এবং ওয়ারেন্টি কার্ডসহ হাতে পেয়েছি। রিকমেন্ডেড!",
                  verified: true,
                },
              ],
            },
          },
          {
            id: "sec_order_1",
            type: "order_form",
            props: {
              heading: "এখনই অর্ডার বুক করুন",
              subtext: "ক্যাশ অন ডেলিভারি অথবা bKash/Nagad-এ অর্ডার করুন।",
              submitLabel: "অর্ডার কনফার্ম করুন",
              allowOnlinePayment: true,
              fields: [
                ...cloneDefaultOrderFields(),
                {
                  id: "fld_color",
                  name: "color",
                  label: "কালার নির্বাচন করুন",
                  placeholder: "কালার বেছে নিন",
                  type: "select",
                  required: true,
                  options: ["Matte Black", "Silver", "Midnight Navy"],
                  systemRole: "custom",
                },
              ],
            },
          },
          {
            id: "sec_contact_1",
            type: "contact_delivery",
            props: {
              heading: "সাপোর্ট, ওয়ারেন্টি ও ডেলিভারি তথ্য",
              phone: "01711-000000",
              whatsappNumber: "01711-000000",
              facebookUrl: `https://facebook.com/${subdomain}`,
              businessHours: "সকাল ১০টা থেকে রাত ১০টা",
              deliveryTimeline: [
                "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে ডেলিভারি",
                "ঢাকার বাইরে ৪৮ থেকে ৭২ ঘণ্টার মধ্যে কুরিয়ার ডেলিভারি",
                "প্রতিটি অর্ডারের সাথে অফিসিয়াল ওয়ারেন্টি কার্ড",
              ],
              returnPolicyTitle: "ওয়ারেন্টি ও রিপ্লেসমেন্ট নীতিমালা",
              returnPolicy:
                "ডিভাইসে কোনো ম্যানুফ্যাকচারিং ত্রুটি পাওয়া গেলে ৭ দিনের মধ্যে ইনস্ট্যান্ট রিপ্লেসমেন্ট এবং ১ বছরের সার্ভিস ওয়ারেন্টি।",
            },
          },
        ],
      });

    case "general":
      return SiteConfigSchema.parse({
        subdomain,
        shopName,
        businessType: "general",
        seo: {
          title: `স্পেশাল অফার | ${shopName}`,
          description: `${shopName} থেকে সেরা মানের পণ্য ক্যাশ অন ডেলিভারিতে অর্ডার করুন।`,
        },
        theme: {
          primaryColor: "#14532d",
          surfaceColor: "#fafaf9",
        },
        product: {
          id: `prod_${subdomain}_main`,
          name: "প্রিমিয়াম ডেইলি এসেনশিয়াল প্যাক",
          unitLabel: "১ পিস স্ট্যান্ডার্ড প্যাক",
          regularPrice: 1500,
          offerPrice: 1150,
          deliveryInsideDhaka: 80,
          deliveryOutsideDhaka: 130,
        },
        packages: [
          {
            id: "pkg_single",
            label: "১ পিস প্যাক",
            regularPrice: 1500,
            offerPrice: 1150,
            badge: "জনপ্রিয়",
          },
          {
            id: "pkg_combo",
            label: "২ পিস কম্বো প্যাক",
            regularPrice: 3000,
            offerPrice: 2150,
            badge: "ফ্রি ডিসকাউন্ট",
          },
        ],
        deliveryZones: [
          { id: "zone_inside_dhaka", label: "ঢাকার ভেতরে", charge: 80 },
          { id: "zone_sub_dhaka", label: "সাব-ঢাকা", charge: 100 },
          { id: "zone_outside_dhaka", label: "ঢাকার বাইরে", charge: 130 },
        ],
        payment: {
          codEnabled: true,
          onlinePaymentEnabled: false,
          onlinePaymentLabel: "bKash / Nagad Send Money",
          onlinePaymentNumber: "01700-000000",
          onlinePaymentInstructions:
            "উপরের নম্বরে Send Money করে নিচে Transaction ID দিন।",
          requireTransactionId: true,
        },
        sections: [
          {
            id: "sec_hero_1",
            type: "hero",
            props: {
              badge: "স্পেশাল ডিসকাউন্ট অফার",
              headline: `${shopName}-এর সেরা মানের পণ্য এখন হোম ডেলিভারিতে`,
              subheadline:
                "কোনো অগ্রিম পেমেন্ট ছাড়াই অর্ডার করুন। হাতে পেয়ে চেক করে মূল্য পরিশোধ করুন।",
              ctaText: "এখনই অর্ডার করুন",
              imageUrl:
                "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=900&q=80",
            },
          },
          {
            id: "sec_feat_1",
            type: "features",
            props: {
              heading: "পণ্যটির বিশেষ সুবিধাসমূহ",
              items: [
                {
                  id: "feat_1",
                  title: "যাচাইকৃত প্রিমিয়াম মান",
                  description:
                    "প্রতিটি পণ্য ডেলিভারির আগে ভালোভাবে কোয়ালিটি চেক করা হয়।",
                },
                {
                  id: "feat_2",
                  title: "ক্যাশ অন ডেলিভারি",
                  description:
                    "সারা দেশে পণ্য হাতে পেয়ে ডেলিভারি ম্যানকে টাকা দেওয়ার সুবিধা।",
                },
                {
                  id: "feat_3",
                  title: "দ্রুত কাস্টমার সাপোর্ট",
                  description:
                    "যেকোনো প্রয়োজনে ফোন বা হোয়াটসঅ্যাপে সরাসরি সহায়তা পাবেন।",
                },
              ],
            },
          },
          {
            id: "sec_reviews_1",
            type: "reviews",
            props: {
              heading: "ক্রেতাদের অভিজ্ঞতা",
              subheading: "সারা দেশ থেকে প্রাপ্ত ভেরিফায়েড রিভিউ",
              reviews: [
                {
                  id: "rev_1",
                  author: "কামরুল হাসান",
                  location: "বনানী, ঢাকা",
                  rating: 5,
                  comment: "পণ্যটি একদম ছবির মতোই এবং খুব দ্রুত হাতে পেয়েছি।",
                  verified: true,
                },
              ],
            },
          },
          {
            id: "sec_order_1",
            type: "order_form",
            props: {
              heading: "অর্ডার করতে নিচের ফর্মটি পূরণ করুন",
              subtext: "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
              submitLabel: "অর্ডার কনফার্ম করুন",
              allowOnlinePayment: false,
              fields: cloneDefaultOrderFields(),
            },
          },
          {
            id: "sec_contact_1",
            type: "contact_delivery",
            props: {
              heading: "যোগাযোগ ও ডেলিভারি নীতিমালা",
              phone: "01711-000000",
              whatsappNumber: "01711-000000",
              facebookUrl: `https://facebook.com/${subdomain}`,
              businessHours: "প্রতিদিন সকাল ৯টা থেকে রাত ১০টা",
              deliveryTimeline: [
                "ঢাকার ভেতরে ২৪ থেকে ৪৮ ঘণ্টায় হোম ডেলিভারি",
                "ঢাকার বাইরে ৪৮ থেকে ৭২ ঘণ্টায় হোম ডেলিভারি",
              ],
              returnPolicyTitle: "রিটার্ন ও রিপ্লেসমেন্ট নীতিমালা",
              returnPolicy:
                "কোনো ত্রুটি বা অমিল থাকলে ডেলিভারি ম্যানের সামনেই বিনামূল্যে রিটার্ন করতে পারবেন।",
            },
          },
        ],
      });
  }
}
