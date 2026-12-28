import PageContainer from "@/components/PageContainer";
import Hero from "./Hero";
import HomeMission from "./HomeMission";
import SignalPath from "./signal-path/SignalPath";
import WhatWeDo from "./WhatWeDo";

export default function HomePage() {
  return (
    <div className="-mt-[74px] md:-mt-[84px]">
      <Hero />
      <PageContainer className="flex flex-col gap-module pt-stage pb-stage">
        <HomeMission />
        <WhatWeDo />
        <SignalPath />
      </PageContainer>
    </div>
  );
}
