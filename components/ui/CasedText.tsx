/**
 * The site is set in lowercase (see the root layout). These words keep their
 * capitals: proper nouns listed here, any word with two or more capitals
 * (acronyms such as BCI, EEG, OpenBCI), and abbreviations like Q&A.
 */
const PROPER_NOUNS = [
  "Brown",
  "Neurotech",
  "University",
  "Providence",
  "Rhode Island",
  "Carney",
  "BrainGate",
  "Boston",
  "Precision Neuroscience",
];

const KEEP_CASE = new RegExp(
  `(\\b(?:${PROPER_NOUNS.join("|")})\\b|\\b\\w*[A-Z]\\w*[A-Z]\\w*\\b|\\b[A-Z]&[A-Z]s?\\b)`,
);

/** Renders `children` with proper nouns and acronyms exempt from the site-wide lowercase. */
export default function CasedText({ children }: { children: string }) {
  return (
    <>
      {children.split(KEEP_CASE).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="normal-case">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
