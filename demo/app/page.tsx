import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/marketing/hero";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { ModelShowcase } from "@/components/marketing/model-showcase";
import { PricingCompare } from "@/components/marketing/pricing-compare";
import { IndustryCards } from "@/components/marketing/industry-cards";
import { ComplianceTrust } from "@/components/marketing/compliance-trust";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <FeatureGrid />
        <ModelShowcase />
        <PricingCompare />
        <IndustryCards />
        <ComplianceTrust />
      </main>
      <Footer />
    </>
  );
}
