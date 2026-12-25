import Link from "next/link";

type ButtonLinkProps = {
  href: string;
  className?: string;
  children: React.ReactNode;
};

export default function ButtonLink({
  href,
  className = "",
  children,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      className={`inline-flex h-12 w-fit items-center rounded-md bg-cobalt px-6 text-[15px] font-medium text-white transition-colors hover:bg-cobalt-mid ${className}`}
    >
      {children}
    </Link>
  );
}
