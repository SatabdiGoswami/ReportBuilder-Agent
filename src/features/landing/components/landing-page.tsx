"use client";

import { AiAgentsSection } from "./ai-agents-section";
import { CtaSection } from "./cta-section";
import { FaqSection } from "./faq-section";
import { FeaturesSection } from "./features-section";
import { FloatingGradients } from "./floating-gradients";
import { FooterSection } from "./footer-section";
import { HeroSection } from "./hero-section";
import { HowItWorksSection } from "./how-it-works-section";
import { LandingNavbar } from "./landing-navbar";
import { PricingSection } from "./pricing-section";
import { ProblemSection } from "./problem-section";

export function LandingPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <FloatingGradients />
      <LandingNavbar />
      <main>
        <HeroSection />
        <ProblemSection />
        <FeaturesSection />
        <HowItWorksSection />
        <AiAgentsSection />
        <PricingSection />
        <FaqSection />
        <CtaSection />
      </main>
      <FooterSection />
    </div>
  );
}
