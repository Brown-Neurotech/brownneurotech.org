import { getPapers } from "@/lib/papers";
import Hero from "./Hero";
import Demo from "./Demo";
import WhatWeDo from "./WhatWeDo";

export default function HomePage() {
  const study = getPapers().get("willett-2023");
  return (
    <div className="-mt-header">
      <Hero />
      <Demo study={study?.openAccessUrl ?? study?.url} />
      <WhatWeDo />
    </div>
  );
}
