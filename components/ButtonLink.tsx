import Link from "next/link";
import ArrowIcon from "./ArrowIcon";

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
      className={`group/button inline-flex h-12 w-fit items-center gap-3 rounded-sm bg-cobalt px-6 text-[15px] font-medium text-white transition-colors hover:bg-ink ${className}`}
    >
      {children}
      <ArrowIcon className="transition-transform duration-300 ease-glide group-hover/button:translate-x-1" />
    </Link>
  );
}
