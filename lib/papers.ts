import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

/**
 * Shared paper collection in content/papers/, one YAML file per research category,
 * named by the category id. Read at build time; any malformed entry fails the build.
 *
 * Paper fields: id, title, authors (in order, as "Surname, I. I."; long author lists
 * may stop after the first few, since citations show the first author with et al.),
 * year, journal, volume, issue?, pages or article, doi, url? (defaults to the DOI),
 * openAccessUrl? (preferred for the link), foundational.
 */

export const PAPER_CATEGORIES = [
  { id: "foundations", title: "Foundations and Reviews" },
  { id: "decoding", title: "Neural Decoding and Machine Learning" },
  { id: "motor", title: "Motor Brain-Computer Interfaces" },
  { id: "speech", title: "Speech and Communication" },
  { id: "hardware", title: "Neural Interfaces and Hardware" },
  { id: "sensory", title: "Sensory Feedback and Bidirectional BCIs" },
  { id: "noninvasive", title: "Noninvasive Brain-Computer Interfaces" },
] as const;

export type PaperCategoryId = (typeof PAPER_CATEGORIES)[number]["id"];

export type Paper = {
  id: string;
  category: PaperCategoryId;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  volume: string;
  issue?: string;
  /** Page range, or an article number for journals without pages. */
  pages?: string;
  article?: string;
  doi: string;
  url: string;
  openAccessUrl?: string;
  foundational: boolean;
};

const PAPERS_DIR = path.join(process.cwd(), "content", "papers");

export class ContentError extends Error {}

type Fields = Record<string, unknown>;

export function readYaml(file: string): unknown {
  return parse(readFileSync(file, "utf8"));
}

export function record(value: unknown, where: string): Fields {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ContentError(`${where}: expected a mapping of fields`);
  }
  return value as Fields;
}

export function text(fields: Fields, key: string, where: string): string {
  const value = fields[key];
  if (typeof value === "number") return String(value);
  if (typeof value === "string" && value.trim()) return value.trim();
  throw new ContentError(`${where}: "${key}" is required`);
}

export function optionalText(fields: Fields, key: string, where: string): string | undefined {
  return fields[key] === undefined ? undefined : text(fields, key, where);
}

function isCategory(id: string): id is PaperCategoryId {
  return PAPER_CATEGORIES.some((category) => category.id === id);
}

function toPaper(value: unknown, category: PaperCategoryId, where: string): Paper {
  const fields = record(value, where);
  const id = text(fields, "id", where);
  const at = `${where} (${id})`;

  const authors = fields.authors;
  if (!Array.isArray(authors) || authors.length === 0 || !authors.every((a) => typeof a === "string")) {
    throw new ContentError(`${at}: "authors" must be a non-empty list of names`);
  }
  const year = fields.year;
  if (typeof year !== "number" || !Number.isInteger(year)) {
    throw new ContentError(`${at}: "year" must be a whole number`);
  }
  const doi = text(fields, "doi", at);
  if (!doi.startsWith("10.")) throw new ContentError(`${at}: "doi" must start with "10."`);
  const pages = optionalText(fields, "pages", at);
  const article = optionalText(fields, "article", at);
  if (!pages && !article) throw new ContentError(`${at}: give "pages" or "article"`);
  if (typeof fields.foundational !== "boolean") {
    throw new ContentError(`${at}: "foundational" must be true or false`);
  }

  return {
    id,
    category,
    title: text(fields, "title", at),
    authors,
    year,
    journal: text(fields, "journal", at),
    volume: text(fields, "volume", at),
    issue: optionalText(fields, "issue", at),
    pages,
    article,
    doi,
    url: optionalText(fields, "url", at) ?? `https://doi.org/${doi}`,
    openAccessUrl: optionalText(fields, "openAccessUrl", at),
    foundational: fields.foundational,
  };
}

function loadPapers() {
  const papers = new Map<string, Paper>();
  for (const file of readdirSync(PAPERS_DIR).filter((name) => name.endsWith(".yaml"))) {
    const category = path.basename(file, ".yaml");
    const where = `content/papers/${file}`;
    if (!isCategory(category)) throw new ContentError(`${where}: unknown category "${category}"`);

    const entries = readYaml(path.join(PAPERS_DIR, file));
    if (!Array.isArray(entries)) throw new ContentError(`${where}: expected a list of papers`);
    entries.forEach((entry, index) => {
      const paper = toPaper(entry, category, `${where} #${index + 1}`);
      if (papers.has(paper.id)) throw new ContentError(`${where}: duplicate paper id "${paper.id}"`);
      papers.set(paper.id, paper);
    });
  }
  return papers;
}

let cache: Map<string, Paper> | null = null;

export function getPapers() {
  cache ??= loadPapers();
  return cache;
}

/** Foundational papers grouped by category, each sorted oldest first. */
export function getFoundationalReading() {
  const papers = [...getPapers().values()].filter((paper) => paper.foundational);
  return PAPER_CATEGORIES.map((category) => ({
    ...category,
    papers: papers
      .filter((paper) => paper.category === category.id)
      .sort((a, b) => a.year - b.year),
  })).filter((category) => category.papers.length > 0);
}
