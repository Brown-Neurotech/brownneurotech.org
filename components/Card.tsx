/** The panel surface without padding, for compact items such as profile cards. */
export const SURFACE =
  "rounded-xl border border-line bg-white/50 backdrop-blur-sm";

type CardProps = {
  className?: string;
  children: React.ReactNode;
};

export function Card({ className = "", children }: CardProps) {
  return <div className={`${SURFACE} p-panel ${className}`}>{children}</div>;
}
