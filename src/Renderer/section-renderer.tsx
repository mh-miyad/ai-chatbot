import type { PageSection, SiteConfig } from "@/lib/site-schema";
import { ContactDeliverySection } from "./sections/contact-delivery-section";
import { FeaturesSection } from "./sections/features-section";
import { HeroSection } from "./sections/hero-section";
import { OrderFormSection } from "./sections/order-form-section";
import { ReviewsSection } from "./sections/reviews-section";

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
                packages={site.packages}
              />
            );
          case "features":
            return <FeaturesSection key={section.id} props={section.props} />;
          case "reviews":
            return <ReviewsSection key={section.id} props={section.props} />;
          case "order_form":
            return (
              <OrderFormSection
                key={section.id}
                props={section.props}
                product={site.product}
                packages={site.packages}
                deliveryZones={site.deliveryZones}
                payment={site.payment}
                subdomain={site.subdomain}
                utmSource={utmSource}
              />
            );
          case "contact_delivery":
            return (
              <ContactDeliverySection key={section.id} props={section.props} />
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
