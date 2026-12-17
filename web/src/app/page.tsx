import { Bento } from "@/components/home/Bento";
import { Cta } from "@/components/home/Cta";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Pipeline } from "@/components/home/Pipeline";
import { Problem } from "@/components/home/Problem";
import { Results } from "@/components/home/Results";
import { TechStrip } from "@/components/home/TechStrip";
import { UseCases } from "@/components/home/UseCases";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TechStrip />
      <Problem />
      <Bento />
      <Pipeline />
      <Results />
      <UseCases />
      <Faq />
      <Cta />
    </>
  );
}
