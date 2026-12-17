import type { Metadata } from "next";

import { Playground } from "@/components/analyze/Playground";

export const metadata: Metadata = {
  title: "Analyze Hinglish Text",
  description:
    "Type, speak or upload Hinglish text and get its sentiment with the words behind the decision.",
}; 

export default function AnalyzePage() {
  return (
    <section className="pt-24 pb-6 sm:pt-28">
      <div className="container-site">
        <Playground />
      </div>
    </section>
  );
}
