import AmbientPage from "@/components/AmbientPage";
import PageContainer from "@/components/PageContainer";
import Hero from "./Hero";
import HomeMission from "./HomeMission";
import SignalPath from "./signal-path/SignalPath";
import WhatWeDo from "./WhatWeDo";

export default function HomePage() {
  return (
    <AmbientPage>
      <Hero />
      <PageContainer className="flex flex-col gap-module pt-stage pb-stage">
        <HomeMission />
        <WhatWeDo />
        <SignalPath />
      </PageContainer>
    </AmbientPage>
  );
}
