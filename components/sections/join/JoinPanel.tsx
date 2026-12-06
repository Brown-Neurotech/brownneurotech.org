import PageContainer from "@/components/layout/PageContainer";
import Reveal from "@/components/motion/Reveal";
import ButtonLink from "@/components/ui/ButtonLink";
import FigureLabel from "@/components/ui/FigureLabel";
import SectionHeader from "@/components/ui/SectionHeader";
import { JOIN_PENDING } from "@/lib/content";
import { CONNECT, SITE } from "@/lib/site";

function SignupAction() {
  if (SITE.signupUrl) {
    return <ButtonLink href={SITE.signupUrl}>Fill in the interest form</ButtonLink>;
  }

  return (
    <div className="border border-rule bg-mist p-8">
      <FigureLabel className="text-cobalt">Status</FigureLabel>
      <p className="mt-4 font-display text-4xl tracking-[-0.05em] text-ink">
        {JOIN_PENDING.title}
      </p>
      <p className="mt-3 text-base leading-relaxed text-ink-soft">
        {JOIN_PENDING.body} {SITE.launch}.
      </p>
    </div>
  );
}

function ConnectLinks() {
  const links = CONNECT.filter((link) => link.href);
  if (links.length === 0) return null;

  return (
    <div>
      <FigureLabel>Find us</FigureLabel>
      <ul className="mt-4 border-t border-rule">
        {links.map((link) => (
          <li key={link.label} className="border-b border-rule py-4">
            <ButtonLink href={link.href} variant="text">
              {link.label}
            </ButtonLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function JoinPanel({ eyebrow = "01 / Sign up" }: { eyebrow?: string }) {
  return (
    <PageContainer as="section" id="signup" className="py-20 lg:py-28">
      <SectionHeader
        eyebrow={eyebrow}
        title="Get on the list"
        lede="Tell us you are interested and we will let you know when the first workshop is scheduled."
      />
      <Reveal
        stagger={0.08}
        className="mt-14 grid gap-x-12 gap-y-12 lg:grid-cols-12"
      >
        <div className="lg:col-span-5 lg:col-start-4">
          <SignupAction />
        </div>
        <div className="lg:col-span-3 lg:col-start-10">
          <ConnectLinks />
        </div>
      </Reveal>
    </PageContainer>
  );
}
