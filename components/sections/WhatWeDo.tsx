import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import { WHAT_WE_DO } from "@/lib/content";

export default function WhatWeDo() {
  return (
    <section id="programs" className="bg-cobalt text-white">
      <PageContainer className="py-16 md:py-20 lg:py-24">
        <Reveal y={10}>
          <h2 className="text-section">{WHAT_WE_DO.heading}</h2>
          <ol className="mt-8 grid md:mt-10 md:grid-cols-3">
            {WHAT_WE_DO.items.map((item, index) => (
              <li
                key={item.title}
                className="border-white/25 py-6 first:pt-0 last:pb-0 not-first:border-t md:py-0 md:pr-8 md:not-first:border-t-0 md:not-first:border-l md:not-first:pl-8"
              >
                <h3 className="flex items-baseline gap-3 text-subheading">
                  <span className="text-caption font-normal text-white/70 tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item.title}
                </h3>
                <p className="mt-4 text-body text-white/90">{item.body}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </PageContainer>
    </section>
  );
}
