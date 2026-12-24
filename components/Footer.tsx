import Image from "next/image";
import Link from "next/link";
import CasedText from "./CasedText";
import CopyrightYears from "./CopyrightYears";
import MotionToggle from "./MotionToggle";
import NeuralBackground from "./NeuralBackground";
import PageContainer from "./PageContainer";

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-navy">
      <NeuralBackground variant="footer" />
      <PageContainer className="relative flex flex-col items-center gap-4 pt-16 pb-8 text-center">
        <Link href="/" className="focus-visible:outline-white">
          <Image
            src="/logo-white.svg"
            alt="Brown Neurotech home"
            width={142}
            height={40}
          />
        </Link>

        <div className="mt-2 space-y-1.5">
          <p className="flex flex-wrap justify-center gap-x-2 text-caption text-white/80">
            <span>
              © <CopyrightYears since={2026} />{" "}
              <span className="normal-case">Brown Neurotech</span>
            </span>
            <span aria-hidden>·</span>
            <span>
              Crafted by{" "}
              <span className="normal-case">
                Heewon Seo, Youwei Zhen, Aida Abkenova
              </span>{" "}
              with ❤️
            </span>
          </p>
          <p className="mx-auto max-w-xl text-[13px] leading-relaxed text-white/60">
            <CasedText>
              A student organization at Brown University. Views expressed here
              are our own and do not represent the University. Photographs are
              credited where shown.
            </CasedText>
          </p>
        </div>

        <MotionToggle className="text-caption text-white/80 hover:text-white focus-visible:outline-white" />
      </PageContainer>
    </footer>
  );
}
