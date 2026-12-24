import type { Paper } from "@/lib/papers";

/** "Fetz, E. E.", "Farwell, L. A., & Donchin, E.", or "Hochberg, L. R., et al." */
function authorList(authors: string[]) {
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${authors[0]}, & ${authors[1]}`;
  return `${authors[0]}, et al.`;
}

/** Volume, issue, and pages or article number: "442(7099), 164–171". */
function locator(paper: Paper) {
  const volume = paper.issue ? `${paper.volume}(${paper.issue})` : paper.volume;
  const place = paper.pages?.replace("-", "–") ?? paper.article;
  return `${volume}, ${place}`;
}

function Citation({ paper }: { paper: Paper }) {
  const endsWithMark = /[.?!]$/.test(paper.title);
  return (
    <li className="normal-case">
      {authorList(paper.authors)} ({paper.year}).{" "}
      <a
        href={paper.openAccessUrl ?? paper.url}
        target="_blank"
        rel="noreferrer"
        className="text-cobalt underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
      >
        {paper.title}
      </a>
      {endsWithMark ? " " : ". "}
      <i>{paper.journal}</i>, {locator(paper)}.
    </li>
  );
}

/** Bulleted academic citations with hanging indents. */
export default function CitationList({ papers }: { papers: Paper[] }) {
  return (
    <ul className="list-disc space-y-3 pl-5 text-base leading-[1.6] text-ink-soft marker:text-ink-faint">
      {papers.map((paper) => (
        <Citation key={paper.id} paper={paper} />
      ))}
    </ul>
  );
}
