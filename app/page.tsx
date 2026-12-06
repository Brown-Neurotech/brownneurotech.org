import FieldPhotos from "@/components/sections/FieldPhotos";
import Hero from "@/components/sections/Hero";
import HomeMission from "@/components/sections/HomeMission";
import JoinCta from "@/components/sections/JoinCta";
import SignalPath from "@/components/sections/SignalPath";
import WhatWeDo from "@/components/sections/WhatWeDo";
import Pathway from "@/components/sections/about/Pathway";

export default function Home() {
  return (
    <>
      <Hero />
      <HomeMission />
      <SignalPath />
      <WhatWeDo />
      <FieldPhotos />
      <Pathway eyebrow="05 / Pathway" />
      <JoinCta />
    </>
  );
}
