import CasedText from "@/components/ui/CasedText";

type SectionHeadingProps = {
  id: string;
  title: string;
  /** `h1` when the heading opens its page. */
  as?: "h1" | "h2";
  className?: string;
};

/** Heading shared by the panelled sections. */
export default function SectionHeading({
  id,
  title,
  as: Heading = "h2",
  className = "",
}: SectionHeadingProps) {
  return (
    <Heading
      id={id}
      data-ambient-quiet
      className={`leading-[1.15] text-balance font-semibold tracking-[-0.025em] text-ink ${
        Heading === "h1"
          ? "text-[32px] lg:text-[40px]"
          : "text-[28px] lg:text-[32px]"
      } ${className}`}
    >
      <CasedText>{title}</CasedText>
    </Heading>
  );
}

/** Body copy beside or under a section heading. */
export const SECTION_BODY =
  "space-y-3 text-[17px] leading-[1.65] text-ink-soft";
