import AmbientPage from "@/components/layout/AmbientPage";
import PageContainer from "@/components/layout/PageContainer";
import Hero from "@/components/sections/Hero";
import HomeMission from "@/components/sections/HomeMission";
import SignalPath from "@/components/sections/SignalPath";
import WhatWeDo from "@/components/sections/WhatWeDo";

export default function Home() {
  return (
    <>
      <AmbientPage>
        <Hero />
        <PageContainer className="flex flex-col gap-module pt-stage pb-stage">
          <HomeMission />
          <WhatWeDo />
          <SignalPath />
        </PageContainer>
      </AmbientPage>
    </>
  );
}
