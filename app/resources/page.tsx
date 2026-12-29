import type { Metadata } from "next";
import CitationList from "@/components/CitationList";
import PageContainer from "@/components/PageContainer";
import PageHeader from "@/components/PageHeader";
import { getFoundationalReading } from "@/lib/papers";
import { ContentError, readYaml, record, text } from "@/lib/yaml-content";
import ResourceTabs from "./ResourceTabs";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Foundational BCI papers, tutorials, and public datasets selected by Brown Neurotech.",
};

function loadTools() {
  const file = "content/resources.yaml";
  const data = readYaml(file);
  if (!Array.isArray(data))
    throw new ContentError(`${file}: expected a list of resources`);
  return data.map((item, index) => {
    const at = `${file} #${index + 1}`;
    const fields = record(item, at);
    const href = text(fields, "url", at);
    if (!URL.canParse(href) || new URL(href).protocol !== "https:")
      throw new ContentError(`${at}: expected an HTTPS link`);
    return {
      name: text(fields, "name", at),
      kind: text(fields, "kind", at),
      href,
      body: text(fields, "description", at),
    };
  });
}

function Papers() {
  const topics = getFoundationalReading();
  const links = (
    <ul className="mt-2">
      {topics.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            className="block py-2 text-[15px] font-medium text-ink-soft transition-colors hover:text-cobalt hover:underline hover:underline-offset-4"
          >
            {title}
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="grid items-start gap-7 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="Paper topics" className="lg:sticky lg:top-sticky">
        <details className="group rounded-lg bg-mist px-4 lg:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
            Browse topics
            <span
              aria-hidden="true"
              className="mr-1 size-2 -translate-y-0.5 rotate-45 border-r border-b border-current group-open:translate-y-0.5 group-open:rotate-[225deg]"
            />
          </summary>
          <div className="border-t border-rule pb-3">{links}</div>
        </details>
        <div className="hidden lg:block">
          <h2 className="text-lg font-semibold tracking-tight">Topics</h2>
          {links}
        </div>
      </nav>
      <div className="max-w-[49rem] divide-y divide-rule">
        {topics.map(({ id, title, papers }) => (
          <section
            key={id}
            aria-labelledby={id}
            className="py-8 first:pt-0 last:pb-0"
          >
            <h2 id={id} className="mb-4 text-subheading text-ink">
              {title}
            </h2>
            <CitationList papers={papers} />
          </section>
        ))}
      </div>
    </div>
  );
}

function Tools() {
  return (
    <ul className="divide-y divide-rule normal-case">
      {loadTools().map(({ href, name, kind, body }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="group grid items-baseline gap-2 py-6 hover:bg-mist/70 md:grid-cols-[8rem_12rem_1fr] md:gap-6"
          >
            <span className="text-sm font-medium text-ink-faint lowercase">
              {kind}
            </span>
            <h2 className="text-lg font-semibold tracking-tight text-cobalt underline decoration-cobalt/30 underline-offset-4 group-hover:decoration-cobalt">
              {name}
            </h2>
            <p className="max-w-[60ch] text-base leading-relaxed text-ink-soft">
              {body}
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ResourcesPage() {
  return (
    <>
      <PageHeader title="Resources" />
      <PageContainer className="pt-6 pb-stage md:pt-8">
        <ResourceTabs papers={<Papers />} tools={<Tools />} />
      </PageContainer>
    </>
  );
}
