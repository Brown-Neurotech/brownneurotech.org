type PageContainerProps<T extends React.ElementType> = {
  as?: T;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className">;

// The single source of page width and horizontal padding. Nest content inside it
// rather than adding another container, so the gutter is never applied twice.
export default function PageContainer<T extends React.ElementType = "div">({
  as,
  className = "",
  ...props
}: PageContainerProps<T>) {
  const Component: React.ElementType = as ?? "div";
  return (
    <Component
      className={`mx-auto w-full max-w-page px-gutter ${className}`}
      {...props}
    />
  );
}
