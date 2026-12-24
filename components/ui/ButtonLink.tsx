import Link from "next/link";
import ArrowIcon from "./ArrowIcon";

type Variant = "solid" | "outline" | "inverse" | "text";

type ButtonLinkProps = {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
};

const BASE =
  "group/button inline-flex items-center gap-3 text-[15px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none";

const VARIANTS: Record<Variant, string> = {
  solid: "h-12 bg-cobalt px-6 text-white hover:bg-ink",
  outline:
    "h-12 border border-ink/25 px-6 text-ink hover:border-cobalt hover:text-cobalt",
  inverse:
    "h-12 bg-white px-6 text-navy hover:bg-[#C7DFF7] focus-visible:outline-white",
  text: "border-b border-cobalt/40 pb-1 text-cobalt hover:border-cobalt",
};

const ARROW =
  "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/button:translate-x-1 motion-reduce:transition-none";

/** Link styled as a button. External URLs open in a new tab. */
export default function ButtonLink({
  href,
  children,
  variant = "solid",
  className = "",
}: ButtonLinkProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`;
  const content = (
    <>
      {children}
      <ArrowIcon className={ARROW} />
    </>
  );

  if (href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {content}
    </Link>
  );
}
