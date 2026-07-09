"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui";

import { landingContent } from "../config/content";
import { GlassCard } from "./glass-card";
import { SectionContainer, SectionHeader } from "./section-header";

const { faq } = landingContent;

export function FaqSection() {
  return (
    <SectionContainer id="faq" className="bg-white/[0.01]">
      <SectionHeader eyebrow={faq.eyebrow} title={faq.title} />

      <GlassCard className="mx-auto mt-16 max-w-3xl px-2 sm:px-6">
        <Accordion type="single" collapsible className="w-full">
          {faq.items.map((item, i) => (
            <AccordionItem key={item.question} value={`item-${i}`}>
              <AccordionTrigger className="px-4 text-left text-sm font-medium hover:no-underline sm:text-base">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="px-4 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </GlassCard>
    </SectionContainer>
  );
}
