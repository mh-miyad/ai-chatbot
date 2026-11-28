import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import {
  cloneDefaultOrderFields,
  type SiteConfig,
  type SiteConfigInput,
  SiteConfigSchema,
} from "./site-schema";

const MOCK_SITES: Record<string, SiteConfig> = {
  mango: SiteConfigSchema.parse({
    subdomain: "mango",
    shopName: "রাজশাহী আমঘর",
    businessType: "food",
    seo: {
      title: "রাজশাহীর খাঁটি ফরমালিনমুক্ত আম্রপালি | রাজশাহী আমঘর",
      description: "সরাসরি বাগান থেকে গাছপাকা আম্রপালি আম হোম ডেলিভারি।",
    },
    theme: {
      primaryColor: "#c2410c",
      surfaceColor: "#fafaf9",
    },
    product: {
      id: "prod_amropali_5kg",
      name: "রাজশাহীর বাছাইকৃত আম্রপালি",
      unitLabel: "৫ কেজি ক্যারেট",
      regularPrice: 1250,
      offerPrice: 990,
      deliveryInsideDhaka: 80,
      deliveryOutsideDhaka: 130,
    },
    packages: [
      {
        id: "pkg_3kg",
        label: "৩ কেজি ক্যারেট",
        regularPrice: 800,
        offerPrice: 650,
      },
      {
        id: "pkg_5kg",
        label: "৫ কেজি ক্যারেট",
        regularPrice: 1250,
        offerPrice: 990,
        badge: "জনপ্রিয়",
      },
      {
        id: "pkg_10kg",
        label: "১০ কেজি ক্যারেট",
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
    sections: [
      {
        id: "sec_hero_1",
        type: "hero",
        props: {
          badge: "১০০% ফরমালিন ও কেমিক্যাল মুক্ত",
          headline: "সরাসরি রাজশাহীর বাগান থেকে গাছপাকা আম্রপালি",
          subheadline:
            "কোনো অগ্রিম টাকা ছাড়াই অর্ডার করুন। আম হাতে পেয়ে, চেক করে তারপর ডেলিভারি ম্যানকে টাকা দিন।",
          ctaText: "এখনই অর্ডার করুন",
          imageUrl:
            "https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=80",
        },
      },
      {
        id: "sec_feat_1",
        type: "features",
        props: {
          heading: "কেন আমাদের আম সবার থেকে আলাদা?",
          items: [
            {
              id: "feat_1",
              title: "বাগান থেকে সরাসরি কুরিয়ার",
              description:
                "আড়তের কোনো পুরনো আম নয়—অর্ডার কনফার্ম হলেই গাছ থেকে পেড়ে প্যাকিং করা হয়।",
            },
            {
              id: "feat_2",
              title: "সম্পূর্ণ ক্যাশ অন ডেলিভারি",
              description:
                "এক টাকাও অগ্রিম লাগবে না। প্রোডাক্ট হাতে পেয়ে নিশ্চিত হয়ে পেমেন্ট করবেন।",
            },
            {
              id: "feat_3",
              title: "নষ্ট আমে ইনস্ট্যান্ট রিপ্লেসমেন্ট",
              description:
                "পরিবহনে কোনো আম নষ্ট হলে ছবি দিলেই পরবর্তী চালানে ফ্রি রিপ্লেসমেন্ট পাবেন।",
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
    ],
  }),

  fashion: SiteConfigSchema.parse({
    subdomain: "fashion",
    shopName: "মিরর ফ্যাশন হাউস",
    businessType: "fashion",
    seo: {
      title: "প্রিমিয়াম কটন থ্রি-পিস কালেকশন | মিরর ফ্যাশন হাউস",
      description: "অরিজিনাল সুতি কাপড় ও এক্সক্লুসিভ এমব্রয়ডারি থ্রি-পিস।",
    },
    theme: {
      primaryColor: "#881337",
      surfaceColor: "#fafaf9",
    },
    product: {
      id: "prod_cotton_3pc",
      name: "প্রিমিয়াম এমব্রয়ডারি কটন থ্রি-পিস",
      unitLabel: "১ সেট (কামিজ + সালোয়ার + ওড়না)",
      regularPrice: 2200,
      offerPrice: 1650,
      deliveryInsideDhaka: 70,
      deliveryOutsideDhaka: 120,
    },
    sections: [
      {
        id: "sec_hero_2",
        type: "hero",
        props: {
          badge: "লিমিটেড স্টক কালেকশন",
          headline: "গরমে আরামদায়ক ১০০% পিওর কটন থ্রি-পিস",
          subheadline:
            "রং ওঠার কোনো ভয় নেই। ডেলিভারি ম্যানের সামনে কাপড় চেক করে নেওয়ার সুযোগ থাকছে।",
          ctaText: "অর্ডার করতে ক্লিক করুন",
          imageUrl:
            "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=900&q=80",
        },
      },
      {
        id: "sec_feat_2",
        type: "features",
        props: {
          heading: "কাপড়ের কোয়ালিটি ডিটেইলস",
          items: [
            {
              id: "feat_1",
              title: "১০০% কালার গ্যারান্টি",
              description: "ধোয়ার পর রং উঠলে বা কাপড় সংকুচিত হলে সম্পূর্ণ টাকা ফেরত।",
            },
            {
              id: "feat_2",
              title: "বড় ওড়না ও ফ্রি সাইজ কাপড়",
              description:
                "আড়াই গজ নামাজি ওড়না এবং যেকোনো বডি সাইজের জন্য পর্যাপ্ত কাপড়।",
            },
            {
              id: "feat_3",
              title: "চেক করে নেওয়ার সুবিধা",
              description:
                "ছবির সাথে মিল না থাকলে ডেলিভারি চার্জ ছাড়াই রিটার্ন করতে পারবেন।",
            },
          ],
        },
      },
      {
        id: "sec_order_2",
        type: "order_form",
        props: {
          heading: "ক্যাশ অন ডেলিভারিতে অর্ডার করুন",
          subtext: "স্টক সীমিত, দ্রুত আপনার অর্ডারটি বুক করুন।",
          submitLabel: "অর্ডার সম্পন্ন করুন",
          allowOnlinePayment: true,
          fields: cloneDefaultOrderFields(),
        },
      },
    ],
  }),
};

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "sites.json");

async function readStore(): Promise<Record<string, SiteConfigInput>> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Record<string, SiteConfigInput>;
  } catch {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(MOCK_SITES, null, 2), "utf8");
    return { ...MOCK_SITES };
  }
}

export async function getSiteByDomain(
  rawDomain: string,
): Promise<SiteConfig | null> {
  "use cache";
  const key = decodeURIComponent(rawDomain).trim().toLowerCase();
  cacheTag(`site-${key}`);
  cacheLife("hours");

  const store = await readStore();
  const record = store[key];
  if (!record) return null;

  return SiteConfigSchema.parse(record);
}

export async function listSiteDomains(): Promise<string[]> {
  "use cache";
  cacheTag("sites-list");
  cacheLife("hours");

  const store = await readStore();
  return Object.keys(store);
}

export async function siteDomainExists(rawDomain: string): Promise<boolean> {
  const key = rawDomain.trim().toLowerCase();
  const store = await readStore();
  return Object.hasOwn(store, key);
}

export async function saveSiteConfig(
  input: SiteConfigInput,
): Promise<SiteConfig> {
  const validated = SiteConfigSchema.parse(input);
  const key = validated.subdomain.trim().toLowerCase();

  const store = await readStore();
  const normalized: SiteConfig = { ...validated, subdomain: key };
  store[key] = normalized;

  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
  return normalized;
}
