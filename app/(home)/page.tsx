import PageContainer from "@/components/PageContainer";
import Hero from "./Hero";
import HomeMission from "./HomeMission";
import SignalPath from "./signal-path/SignalPath";
import WhatWeDo from "./WhatWeDo";

export default function HomePage() {
  return (
    // Starts behind the transparent navbar. The 3D scene places its lights relative to this element.
    <div data-ambient-root className="-mt-16">
      <Hero />
      <PageContainer className="flex flex-col gap-module pt-stage pb-stage">
        <HomeMission />
        <WhatWeDo />
        <SignalPath />
      </PageContainer>
    </div>
  );
}
