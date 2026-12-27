export const SOURCE_REPOSITORY = "https://github.com/heewonseo7/neurotech-jobs";
export const SOURCE_BOARD = "https://heewonseo7.github.io/neurotech-jobs/";
const RAW = "https://raw.githubusercontent.com/heewonseo7/neurotech-jobs/main";
export const FEED_URL = `${RAW}/data/opportunities.json`;

export const CATEGORIES = [
  ["all", "All"],
  ["intern", "Internships"],
  ["entry", "Entry-level"],
  ["experienced", "Experienced"],
  ["academic", "Academic"],
  ["program", "Summer research"],
  ["reu", "NSF REU"],
] as const;

export type Category = (typeof CATEGORIES)[number][0];
export type SortOrder = "latest" | "host";

type Kind = "job" | "program" | "reu";

export type Opportunity = {
  key: string;
  title: string;
  host: string;
  url: string;
  location: string;
  kind: Kind;
  category: Exclude<Category, "all">;
  level: string;
  track: string;
  flags: string[];
  posted: string;
  firstSeen: string;
  deadline: string;
  status: string;
  sourceStatus: string;
  logo: string | null;
  keywordText: string;
  locationText: string;
};

export type OpportunityFeed = {
  updated: string;
  listings: Opportunity[];
};

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function date(value: unknown): string {
  const day = text(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    !Number.isNaN(new Date(`${day}T00:00:00Z`).getTime())
    ? day
    : "";
}

function webUrl(value: unknown): string | null {
  try {
    const url = new URL(text(value));
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function category(kind: Kind, level: string): Opportunity["category"] {
  if (kind !== "job") return kind;
  if (level === "Intern") return "intern";
  if (level === "Entry") return "entry";
  if (level === "Mid" || level === "Senior") return "experienced";
  return "academic";
}

function logoUrl(
  host: string,
  domains: Record<string, unknown>,
  assets: Record<string, unknown>,
) {
  const domain = Object.hasOwn(domains, host) ? text(domains[host]) : "";
  if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(domain)) return null;
  if (domain === "kaon.bio") return `${RAW}/docs/logos/kaon.svg`;
  const asset = Object.hasOwn(assets, domain) ? text(assets[domain]) : "";
  if (
    !asset.startsWith(`${domain}.`) ||
    !/^[a-z0-9._-]+\.(png|ico|jpg|gif|webp)$/i.test(asset)
  )
    return null;
  return `${RAW}/data/logos/${encodeURIComponent(asset)}`;
}

/** The generated feed is the source of truth, not a second jobs database. */
export function parseOpportunityFeed(value: unknown): OpportunityFeed {
  const feed = record(value);
  if (!Array.isArray(feed.listings)) throw new Error("Invalid listings feed");
  const updated = date(feed.updated);
  const domains = record(feed.logo_domains);
  const assets = record(feed.logo_assets);
  const seen = new Set<string>();
  const listings: Opportunity[] = [];

  for (const item of feed.listings) {
    const row = record(item);
    const title = text(row.title);
    const host = text(row.host);
    const url = webUrl(row.url);
    const kind = row.kind;
    if (
      !title ||
      !host ||
      !url ||
      (kind !== "job" && kind !== "program" && kind !== "reu")
    )
      continue;
    const key = JSON.stringify([kind, host, title, url]);
    if (seen.has(key)) continue;
    seen.add(key);
    const level = text(row.level);
    const track = text(row.track);
    const location = text(row.location);
    const status = text(row.status);
    const flags = Array.isArray(row.flags)
      ? row.flags.map(text).filter(Boolean)
      : [];
    listings.push({
      key,
      title,
      host,
      url,
      kind,
      category: category(kind, level),
      level,
      track,
      location,
      flags,
      posted: date(row.posted),
      firstSeen: date(row.first_seen),
      deadline: date(row.deadline),
      status,
      sourceStatus: text(row.source_status),
      logo: logoUrl(host, domains, assets),
      keywordText: [title, host, location, track, level, kind, status, ...flags]
        .join(" ")
        .toLowerCase(),
      locationText: [location, ...flags].join(" ").toLowerCase(),
    });
  }
  if (feed.listings.length && !listings.length)
    throw new Error("No valid listings");
  return { updated, listings };
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: string) {
  return value ? dateFormat.format(new Date(`${value}T00:00:00Z`)) : "";
}

function deadlinePassed(row: Opportunity, updated: string) {
  return (
    row.kind === "program" &&
    (row.status === "Deadline passed" ||
      Boolean(row.deadline && updated && row.deadline < updated))
  );
}

function dateGroup(row: Opportunity, updated: string) {
  if (row.kind === "job") return 0;
  if (row.kind === "reu") return 3;
  if (deadlinePassed(row, updated) || row.status === "New cycle unverified")
    return 4;
  return row.deadline ? 1 : 2;
}

export function sortOpportunities(feed: OpportunityFeed, sort: SortOrder) {
  const byHost = (a: Opportunity, b: Opportunity) =>
    a.host.localeCompare(b.host) || a.title.localeCompare(b.title);

  return feed.listings.slice().sort((a, b) => {
    if (sort === "host") return byHost(a, b);
    const group = dateGroup(a, feed.updated) - dateGroup(b, feed.updated);
    if (group) return group;
    if (a.kind === "job" && b.kind === "job")
      return (
        (b.posted || b.firstSeen).localeCompare(a.posted || a.firstSeen) ||
        byHost(a, b)
      );
    return (
      (a.deadline || "9999").localeCompare(b.deadline || "9999") || byHost(a, b)
    );
  });
}

export function typeLabel(row: Opportunity) {
  if (row.kind === "program") return "Summer research";
  if (row.kind === "reu") return "NSF REU";
  if (row.level === "Intern") return "Internship";
  if (row.level === "Entry") return "Entry-level";
  if (row.level === "Mid") return "Mid-level";
  return row.level || "Job";
}

export function dateDetails(row: Opportunity, updated: string) {
  if (row.kind === "job")
    return {
      value: formatDate(row.posted) || "Not specified",
      detail: ["error", "empty_pending"].includes(row.sourceStatus)
        ? "Source check pending"
        : "",
    };
  if (row.kind === "reu")
    return { value: "Check program site", detail: "Funding record" };
  if (deadlinePassed(row, updated))
    return {
      value: formatDate(row.deadline) || "Deadline passed",
      detail: "Past deadline; check site",
    };
  if (!row.deadline)
    return {
      value: "Check program site",
      detail: row.status === "Check website" ? "" : row.status,
    };
  return {
    value: formatDate(row.deadline),
    detail: row.status === "Deadline listed" ? "" : row.status,
  };
}
