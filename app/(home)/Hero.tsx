import Link from "next/link";
import PageContainer from "@/components/PageContainer";
import Cortex from "./Cortex";
import "./hero.css";

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="spectrum">
      <PageContainer className="spectrum-layout">
        <div className="spectrum-copy">
          <h1 id="hero-heading">
            <span>
              Learn neurotech<b>.</b>
            </span>{" "}
            <span>
              Explore the brain<b>.</b>
            </span>{" "}
            <span>
              Build new interfaces<b>.</b>
            </span>
          </h1>
          <p>
            Record your own brain signals and build{" "}
            <span className="whitespace-nowrap">brain–computer</span> interfaces
            with other <span className="normal-case">Brown&nbsp;students</span>.
            No experience needed.
          </p>
          <Link href="/join">Get involved</Link>
        </div>
        <Cortex />
      </PageContainer>
    </section>
  );
}
