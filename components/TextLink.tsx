import Link from "next/link";

type TextLinkProps = {
  href: string;
  className?: string;
  children: React.ReactNode;
};

/** The underlined cobalt link that closes a panel or passage, such as "Learn more". */
export default function TextLink({
  href,
  className = "",
  children,
}: TextLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-block w-fit text-[15px] font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors hover:decoration-cobalt ${className}`}
    >
      {children}
    </Link>
  );
}
