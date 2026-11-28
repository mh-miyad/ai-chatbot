import type { PageSection, SiteConfig } from "@/lib/site-schema";
import { FeaturesSection } from "./sections/features-section";
import { HeroSection } from "./sections/hero-section";
import { OrderFormSection } from "./sections/order-form-section";

interface SectionRendererProps {
  sections: PageSection[];
  site: SiteConfig;
  utmSource?: string;
}

export function SectionRenderer({
  sections,
  site,
  utmSource,
}: SectionRendererProps) {
  return (
    <main>
      {sections.map((section) => {
        switch (section.type) {
          case "hero":
            return (
              <HeroSection
                key={section.id}
                props={section.props}
                product={site.product}
              />
            );
          case "features":
            return <FeaturesSection key={section.id} props={section.props} />;
          case "order_form":
            return (
              <OrderFormSection
                key={section.id}
                props={section.props}
                product={site.product}
                subdomain={site.subdomain}
                utmSource={utmSource}
              />
            );
          default: {
            const _exhaustive: never = section;
            return _exhaustive;
          }
        }
      })}
    </main>
  );
}
