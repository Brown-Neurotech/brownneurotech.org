import Image from "next/image";
import Link from "next/link";
import {
  DiscordIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/ui/icons";
import { CONNECT, CRAFTED_BY, SITE } from "@/lib/site";
import PageContainer from "./PageContainer";
import NeuralBackground from "@/components/ui/NeuralBackground";
import CopyrightYears from "./footer/CopyrightYears";
import CasedText from "@/components/ui/CasedText";

const ICONS: Record<string, typeof MailIcon> = {
  Email: MailIcon,
  Instagram: InstagramIcon,
  LinkedIn: LinkedInIcon,
  Discord: DiscordIcon,
  GitHub: GitHubIcon,
};

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function Footer() {
  const channels = CONNECT.filter((link) => link.href && ICONS[link.label]);

  return (
    <footer className="relative isolate overflow-hidden bg-navy">
      <NeuralBackground variant="footer" />
      <PageContainer className="relative flex flex-col items-center gap-4 pt-16 pb-8 text-center">
        <Link href="/" aria-label={`${SITE.name} home`} className={FOCUS}>
          <Image src="/logo-white.svg" alt="" width={142} height={40} />
        </Link>

        {channels.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {channels.map((link) => {
              const Glyph = ICONS[link.label];
              const external = !link.href.startsWith("mailto:");
              return (
                <li key={link.label}>
                  <a
                    href={link.href}
                    aria-label={link.label}
                    {...(external && { target: "_blank", rel: "noreferrer" })}
                    className={`flex size-10 items-center justify-center rounded-md text-white/70 transition-colors duration-200 hover:bg-white/10 hover:text-white motion-reduce:transition-none ${FOCUS}`}
                  >
                    <Glyph size={20} />
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-2 space-y-1.5">
          <p className="flex flex-wrap justify-center gap-x-2 text-caption text-white/80">
            <span>
              © <CopyrightYears since={SITE.foundedYear} />{" "}
              <span className="normal-case">{SITE.name}</span>
            </span>
            <span aria-hidden>·</span>
            <span>
              Crafted by{" "}
              <span className="normal-case">{CRAFTED_BY.join(", ")}</span> with
              ❤️
            </span>
          </p>
          <p className="mx-auto max-w-xl text-[13px] leading-relaxed text-white/60">
            <CasedText>
              {
                "A student organization at Brown University. Views expressed here are our own and do not represent the University. Photographs are credited where shown."
              }
            </CasedText>
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
