type LogoProps = {
  /** `light` uses the footer navy tile with a white star and wordmark. */
  tone?: "dark" | "light";
  size?: number;
  className?: string;
};

const STAR =
  "M128 5.12C128 40.96 200.45 116.48 256 107.52C142.34 125.7 128 209.92 128 250.88C128 222.72 52.99 140.03 0 148.48C30.21 143.62 128 128 128 5.12Z";

export default function Logo({ tone = "dark", size = 40, className = "" }: LogoProps) {
  const light = tone === "light";
  const tile = light ? "#142333" : "#0E1A21";
  const word = light
    ? "text-[17px] font-medium text-[#F1F5F9]"
    : "text-[17px] font-semibold text-[#0E1A21]";

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 256 256"
        fill="none"
        aria-hidden
        className="shrink-0"
      >
        <path d="M256 0H0V256H256V0Z" fill={tile} />
        <path d={STAR} fill="#FFFFFF" />
      </svg>
      <span className={`leading-[1.1] tracking-[-0.02em] ${word}`}>
        Brown
        <br />
        Neurotech
      </span>
    </span>
  );
}
