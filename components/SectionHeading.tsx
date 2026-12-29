import CasedText from "./CasedText";

export default function SectionHeading({
  id,
  title,
}: {
  id?: string;
  title: string;
}) {
  return (
    <h2 id={id} className="text-section text-balance text-ink">
      <CasedText>{title}</CasedText>
    </h2>
  );
}
