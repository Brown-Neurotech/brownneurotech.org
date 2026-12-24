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
      className={`inline-block w-fit text-[15px] font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 transition-colors duration-200 hover:decoration-cobalt focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt motion-reduce:transition-none ${className}`}
    >
      {children}
    </Link>
  );
}
