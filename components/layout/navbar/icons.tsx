type IconProps = {
  size?: number;
  className?: string;
};

function Icon({ size = 14, className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      {children}
    </svg>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

export function ArrowDownRight(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7 7 10 10" />
      <path d="M17 7v10H7" />
    </Icon>
  );
}
