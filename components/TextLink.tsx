import Link from "next/link";

export default function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      {...(href.startsWith("https://") && {
        target: "_blank",
        rel: "noreferrer",
      })}
      className="inline-block w-fit font-semibold text-cobalt underline decoration-cobalt/35 underline-offset-4 transition-colors hover:decoration-cobalt"
    >
      {children}
    </Link>
  );
}
