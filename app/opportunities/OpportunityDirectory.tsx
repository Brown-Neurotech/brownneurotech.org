"use client";

import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { handleTabListKeys } from "@/lib/tabs";
import CasedText from "@/components/CasedText";
import FilterSelect from "./FilterSelect";
import {
  CATEGORIES,
  FEED_URL,
  SOURCE_BOARD,
  SOURCE_REPOSITORY,
  dateDetails,
  formatDate,
  parseOpportunityFeed,
  sortOpportunities,
  typeLabel,
  type Category,
  type Opportunity,
  type OpportunityFeed,
  type SortOrder,
} from "./opportunities";

const PAGE_SIZE = 30;
const SORT_OPTIONS = [
  {
    value: "latest",
    label: "Newest / nearest deadline",
    short: "Date / deadline",
  },
  { value: "host", label: "Organization A–Z" },
] as const;
const INPUT =
  "min-h-11 w-full min-w-0 rounded-md border border-ink-faint/65 bg-white px-3 py-2 text-base normal-case text-ink placeholder:lowercase placeholder:text-ink-faint hover:border-cobalt focus:border-cobalt focus:outline-2 focus:outline-offset-1 focus:outline-cobalt sm:text-sm";
const LABEL = "mb-1.5 block text-sm font-medium text-ink-soft";
const LINK =
  "font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt";
const COLUMNS =
  "grid min-w-0 gap-x-5 gap-y-3 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1.15fr)_minmax(0,1.1fr)_minmax(0,0.9fr)]";
const PAGE_BUTTON =
  "min-h-11 rounded-md border border-rule bg-white px-4 py-2 text-sm font-medium text-ink hover:border-cobalt hover:text-cobalt disabled:cursor-default disabled:bg-mist disabled:text-ink-faint";

type FeedState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; feed: OpportunityFeed };

function OrganizationLogo({ row }: { row: Opportunity }) {
  const [failed, setFailed] = useState(false);
  const words = row.host.match(/[\p{L}\p{N}]+/gu) ?? ["?"];
  const initials = words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-md border border-rule bg-white text-xs font-semibold text-ink-faint"
    >
      {initials}
      {row.logo && !failed && (
        <Image
          src={row.logo}
          alt=""
          width={32}
          height={32}
          unoptimized
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0.5 size-9 bg-white object-contain p-0.5"
        />
      )}
    </span>
  );
}

const OpportunityRow = memo(function OpportunityRow({
  row,
  updated,
}: {
  row: Opportunity;
  updated: string;
}) {
  const { value, detail } = dateDetails(row, updated);
  const flags = row.flags
    .map((flag) => flag.replaceAll("_", " "))
    .filter((flag) => !row.location.toLowerCase().includes(flag.toLowerCase()));
  return (
    <article
      className={`${COLUMNS} grid-cols-2 items-start border-b border-rule px-4 py-4 last:border-b-0 hover:bg-mist/65 sm:px-5 normal-case`}
    >
      <div className="col-span-2 flex min-w-0 items-start gap-3 lg:col-span-1">
        <OrganizationLogo row={row} />
        <div className="min-w-0">
          <h2 className="text-[15px] leading-snug font-semibold wrap-break-word text-ink">
            <a
              href={row.url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-cobalt hover:underline hover:underline-offset-4"
            >
              {row.title}
            </a>
          </h2>
          <p className="mt-1 text-sm wrap-break-word text-ink-faint">
            {row.host}
          </p>
        </div>
      </div>
      <div className="min-w-0 text-sm wrap-break-word">
        <p className="lg:hidden mb-0.5 text-xs font-medium text-ink-faint">
          Location
        </p>
        {row.location || "See listing"}
        {flags.length > 0 && (
          <p className="mt-1 text-xs text-ink-faint">{flags.join(", ")}</p>
        )}
      </div>
      <div className="min-w-0 text-sm wrap-break-word">
        <p className="lg:hidden mb-0.5 text-xs font-medium text-ink-faint">
          Type / discipline
        </p>
        {typeLabel(row)}
        {row.track && (
          <p className="mt-1 text-xs text-ink-faint">{row.track}</p>
        )}
      </div>
      <div className="col-span-2 min-w-0 text-sm wrap-break-word tabular-nums lg:col-span-1">
        <p className="lg:hidden mb-0.5 text-xs font-medium text-ink-faint">
          Posted / deadline
        </p>
        {value}
        {detail && <p className="mt-1 text-xs text-ink-faint">{detail}</p>}
      </div>
    </article>
  );
});

function words(value: string) {
  return value.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function Listings({ feed }: { feed: OpportunityFeed }) {
  const [category, setCategory] = useState<Category>("all");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [sort, setSort] = useState<SortOrder>("latest");
  const [page, setPage] = useState(1);
  const resultStart = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    const count = new Map<Category, number>([["all", feed.listings.length]]);
    for (const row of feed.listings)
      count.set(row.category, (count.get(row.category) ?? 0) + 1);
    return count;
  }, [feed]);
  const disciplines = useMemo(
    () => [
      { value: "", label: "All disciplines" },
      ...Array.from(
        new Set(feed.listings.map((row) => row.track).filter(Boolean)),
      )
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: value })),
    ],
    [feed],
  );
  const sorted = useMemo(() => sortOpportunities(feed, sort), [feed, sort]);
  const results = useMemo(() => {
    const keywords = words(keyword);
    const locations = words(location);
    return sorted.filter(
      (row) =>
        (category === "all" || row.category === category) &&
        (!discipline || row.track === discipline) &&
        keywords.every((word) => row.keywordText.includes(word)) &&
        locations.every((word) => row.locationText.includes(word)),
    );
  }, [category, keyword, location, discipline, sorted]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const offset = (currentPage - 1) * PAGE_SIZE;
  const filtered =
    category !== "all" ||
    keyword.trim() ||
    location.trim() ||
    discipline ||
    sort !== "latest";

  function reset() {
    setCategory("all");
    setKeyword("");
    setLocation("");
    setDiscipline("");
    setSort("latest");
    setPage(1);
  }

  function changePage(next: number) {
    setPage(next);
    resultStart.current?.focus({ preventScroll: true });
    resultStart.current?.scrollIntoView({ block: "start" });
  }

  return (
    <section aria-label="Neurotechnology opportunities">
      <div
        role="tablist"
        aria-label="Opportunity type"
        onKeyDown={handleTabListKeys}
        className="flex gap-6 overflow-x-auto border-b border-rule pb-px"
      >
        {CATEGORIES.filter(([id]) => id === "all" || counts.get(id)).map(
          ([id, label]) => {
            const selected = id === category;
            return (
              <button
                key={id}
                id={`opportunity-tab-${id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="opportunity-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setCategory(id);
                  setPage(1);
                }}
                className={`flex shrink-0 items-baseline gap-1.5 border-b-2 px-0.5 pb-2.5 text-sm whitespace-nowrap font-semibold focus-visible:outline-offset-[-2px] ${selected ? "border-cobalt text-cobalt" : "border-transparent text-ink-soft hover:text-ink"}`}
              >
                <CasedText>{label}</CasedText>{" "}
                <span className="text-xs font-medium tabular-nums text-ink-faint">
                  {counts.get(id) ?? 0}
                </span>
              </button>
            );
          },
        )}
      </div>
      <div
        id="opportunity-panel"
        role="tabpanel"
        aria-labelledby={`opportunity-tab-${category}`}
        className="mt-4"
      >
        <div
          role="search"
          aria-label="Filter opportunities"
          className="grid grid-cols-1 gap-3 rounded-xl border border-rule bg-mist p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-4"
        >
          <div className="min-w-0">
            <label htmlFor="opportunity-keyword" className={LABEL}>
              Keyword
            </label>
            <input
              id="opportunity-keyword"
              type="search"
              className={INPUT}
              placeholder="Title, company or topic"
              autoComplete="off"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="opportunity-location" className={LABEL}>
              Location
            </label>
            <input
              id="opportunity-location"
              type="search"
              className={INPUT}
              placeholder="City, country or remote"
              autoComplete="off"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <FilterSelect
            label="Discipline"
            value={discipline}
            options={disciplines}
            onChange={(value) => {
              setDiscipline(value);
              setPage(1);
            }}
          />
          <FilterSelect<SortOrder>
            label="Sort by"
            value={sort}
            options={SORT_OPTIONS}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          />
        </div>

        <div
          ref={resultStart}
          tabIndex={-1}
          className="flex scroll-mt-20 flex-wrap items-baseline justify-between gap-2 py-4 text-sm outline-none"
        >
          <div className="flex flex-wrap items-baseline gap-4">
            <p role="status" className="font-semibold text-ink">
              {results.length} {results.length === 1 ? "listing" : "listings"}
            </p>
            {filtered && (
              <button type="button" onClick={reset} className={LINK}>
                Clear filters
              </button>
            )}
          </div>
          {feed.updated && (
            <p className="text-ink-faint normal-case">
              Updated {formatDate(feed.updated)}
            </p>
          )}
        </div>
        <div className="overflow-visible rounded-xl border border-rule bg-white">
          <div
            aria-hidden="true"
            className={`${COLUMNS} hidden rounded-t-xl border-b border-rule bg-mist px-5 py-3 text-xs font-semibold text-ink-soft lg:grid`}
          >
            <span className="pl-13">Role / organization</span>
            <span>Location</span>
            <span>Type / discipline</span>
            <span>Posted / deadline</span>
          </div>
          {results.length ? (
            <div aria-label="Listings" role="region">
              {results.slice(offset, offset + PAGE_SIZE).map((row) => (
                <OpportunityRow
                  key={row.key}
                  row={row}
                  updated={feed.updated}
                />
              ))}
            </div>
          ) : (
            <p className="px-5 py-12 text-center text-sm text-ink-faint">
              No matching listings.
            </p>
          )}
        </div>
        {pages > 1 && (
          <nav
            aria-label="Listing pages"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-faint"
          >
            <p>
              {offset + 1}–{Math.min(offset + PAGE_SIZE, results.length)} of{" "}
              {results.length}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className={PAGE_BUTTON}
                disabled={currentPage === 1}
                onClick={() => changePage(currentPage - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={PAGE_BUTTON}
                disabled={currentPage === pages}
                onClick={() => changePage(currentPage + 1)}
              >
                Next
              </button>
            </div>
          </nav>
        )}
      </div>
    </section>
  );
}

export default function OpportunityDirectory() {
  const [state, setState] = useState<FeedState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    fetch(FEED_URL, {
      signal: controller.signal,
      cache: "no-cache",
      credentials: "omit",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Listing feed unavailable");
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        const feed = parseOpportunityFeed(data);
        if (!disposed) setState({ status: "ready", feed });
      })
      .catch(() => {
        if (!disposed) setState({ status: "error" });
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [attempt]);

  return (
    <>
      {state.status === "ready" ? (
        <Listings feed={state.feed} />
      ) : (
        <div className="rounded-xl border border-rule bg-white px-5 py-12 text-center text-sm text-ink-soft normal-case">
          {state.status === "loading" ? (
            <p role="status">Loading opportunities…</p>
          ) : (
            <>
              <p role="status">
                Could not load the listings. Please try again or visit the
                original board.
              </p>
              <button
                type="button"
                className={`mt-4 ${PAGE_BUTTON}`}
                onClick={() => {
                  setState({ status: "loading" });
                  setAttempt((value) => value + 1);
                }}
              >
                Try again
              </button>
            </>
          )}
        </div>
      )}
      <div className="mt-5 flex flex-wrap justify-between gap-x-5 gap-y-2 text-xs leading-relaxed text-ink-faint normal-case">
        <p className="max-w-2xl">
          Verify openings and deadlines on the official listing. NSF REU records
          indicate funding, not application deadlines.
        </p>
        <p>
          Data from{" "}
          <a className={LINK} href={SOURCE_BOARD}>
            Neurotech Jobs
          </a>
          {" · "}
          <a className={LINK} href={SOURCE_REPOSITORY}>
            GitHub
          </a>
        </p>
      </div>
      <noscript>
        <p className="mt-4 text-sm normal-case">
          Browse the{" "}
          <a className={LINK} href={SOURCE_BOARD}>
            original job board
          </a>{" "}
          or{" "}
          <a className={LINK} href={SOURCE_REPOSITORY}>
            GitHub listings
          </a>{" "}
          if JavaScript is disabled.
        </p>
      </noscript>
    </>
  );
}
