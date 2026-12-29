"use client";

import Image from "next/image";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import CasedText from "@/components/CasedText";
import DirectoryTabs from "@/components/DirectoryTabs";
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
const tabs = [
  { id: "student", label: "For students" },
  { id: "all", label: "All listings" },
] as const;
const studentCategories: Category[] = ["intern", "entry", "program", "reu"];
const SORT_OPTIONS = [
  {
    value: "latest",
    label: "Newest / nearest deadline",
    short: "Date / deadline",
  },
  { value: "host", label: "Organization A–Z" },
] as const;
const LINK =
  "font-medium text-cobalt underline decoration-cobalt/40 underline-offset-4 hover:decoration-cobalt";
const COLUMNS =
  "grid min-w-0 gap-x-4 @min-[540px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_7.25rem] @min-[742px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.12fr)_minmax(7.25rem,0.8fr)]";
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
      className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-rule bg-mist text-sm font-semibold text-cobalt-mid"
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
          className={`absolute inset-0 size-full object-contain p-1 ${row.host === "Neurable" ? "bg-navy" : "bg-white"}`}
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
  const { label, value, detail } = dateDetails(row, updated);
  const flags = row.flags
    .map((flag) => flag.replaceAll("_", " "))
    .filter((flag) => !row.location.toLowerCase().includes(flag.toLowerCase()));
  return (
    <article
      className={`${COLUMNS} group relative grid-cols-[1fr_auto] items-start gap-y-2 border-b border-rule py-5 text-[15px] text-ink-soft normal-case transition-colors hover:bg-mist/70 has-[:focus-visible]:bg-mist sm:px-3`}
    >
      <div className="col-span-full flex min-w-0 items-start gap-3 @min-[540px]:col-span-1">
        <OrganizationLogo row={row} />
        <div className="min-w-0">
          <h2 className="text-[17px] leading-snug font-semibold tracking-[-0.018em] wrap-break-word text-ink transition-colors group-hover:text-cobalt">
            <a
              href={row.url}
              target="_blank"
              rel="noreferrer"
              className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-cobalt"
            >
              {row.title}
            </a>
          </h2>
          <p className="mt-0.5 wrap-break-word">{row.host}</p>
        </div>
      </div>
      <div className="col-span-full min-w-0 wrap-break-word text-sm @min-[540px]:col-span-1 @min-[540px]:@max-[742px]:row-start-2 @min-[540px]:@max-[742px]:pl-[3.25rem] @min-[742px]:text-[15px]">
        <span className="sr-only">Location </span>
        {row.location || "See listing"}
        {flags.length > 0 && (
          <span className="text-sm text-ink-faint @min-[742px]:mt-1 @min-[742px]:block">
            {" "}
            {flags.join(", ")}
          </span>
        )}
      </div>
      <div className="min-w-0 wrap-break-word">
        <span className="font-medium text-ink">{typeLabel(row)}</span>
        {row.track && (
          <p className="mt-0.5 text-sm text-ink-faint">{row.track}</p>
        )}
      </div>
      <div className="min-w-0 max-w-36 text-right wrap-break-word tabular-nums @min-[540px]:max-w-none @min-[540px]:text-left">
        <p
          className={`text-sm font-medium ${label === "Deadline" ? "text-cobalt" : "text-ink-faint"}`}
        >
          {label}
        </p>
        <p className="mt-0.5 text-ink">{value}</p>
        {detail && <p className="mt-1 text-sm text-ink-faint">{detail}</p>}
      </div>
    </article>
  );
});

function Listings({ feed }: { feed: OpportunityFeed }) {
  const [scope, setScope] = useState<(typeof tabs)[number]["id"]>(() =>
    feed.listings.some((row) => studentCategories.includes(row.category))
      ? "student"
      : "all",
  );
  const [categories, setCategories] = useState<Category[]>([]);
  const [discipline, setDiscipline] = useState("");
  const [sort, setSort] = useState<SortOrder>("latest");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const resultStart = useRef<HTMLDivElement>(null);

  const listings = useMemo(
    () =>
      scope === "all"
        ? feed.listings
        : feed.listings.filter((row) =>
            studentCategories.includes(row.category),
          ),
    [scope, feed],
  );
  const counts = useMemo(() => {
    const count = new Map<Category, number>();
    for (const row of listings)
      count.set(row.category, (count.get(row.category) ?? 0) + 1);
    return count;
  }, [listings]);
  const disciplines = useMemo(
    () => [
      { value: "", label: "All disciplines" },
      ...Array.from(new Set(listings.map((row) => row.track).filter(Boolean)))
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value, label: value })),
    ],
    [listings],
  );
  const sorted = useMemo(
    () => sortOpportunities({ updated: feed.updated, listings }, sort),
    [feed.updated, listings, sort],
  );
  const results = useMemo(
    () =>
      sorted.filter(
        (row) =>
          (!categories.length || categories.includes(row.category)) &&
          (!discipline || row.track === discipline),
      ),
    [categories, discipline, sorted],
  );
  const count = `${results.length} ${results.length === 1 ? "listing" : "listings"}`;
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const offset = (currentPage - 1) * PAGE_SIZE;
  const filterCount =
    categories.length + Number(Boolean(discipline)) + Number(sort !== "latest");

  function resetPage() {
    setPage(1);
    const start = resultStart.current;
    if (
      start &&
      start.getBoundingClientRect().top <
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
    ) {
      start.scrollIntoView({ block: "start" });
    }
  }

  function reset() {
    setCategories([]);
    setDiscipline("");
    setSort("latest");
    resetPage();
  }

  function changePage(next: number) {
    setPage(next);
    resultStart.current?.focus({ preventScroll: true });
    resultStart.current?.scrollIntoView({ block: "start" });
  }

  return (
    <DirectoryTabs
      label="Opportunities"
      tabs={tabs}
      value={scope}
      onChange={(value) => {
        setScope(value);
        reset();
      }}
      note={
        <div className="hidden items-baseline gap-3 pb-2 text-sm sm:flex">
          <p role="status" className="font-semibold text-ink">
            {count}
          </p>
          {feed.updated && (
            <p className="border-l border-rule pl-3 text-ink-faint normal-case">
              Updated {formatDate(feed.updated)}
            </p>
          )}
        </div>
      }
    >
      <section
        aria-label="Neurotechnology opportunities"
        className="grid gap-5 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-10"
      >
        <aside
          aria-label="Filters"
          className="relative z-10 min-w-0 rounded-lg bg-mist lg:sticky lg:bg-transparent lg:top-sticky lg:self-start [@media(max-height:600px)]:static"
        >
          <div className="flex items-center justify-between gap-3 px-4 lg:min-h-11 lg:border-b lg:border-rule lg:px-0 lg:pb-2">
            <h2 className="hidden text-base font-semibold lg:block">Filters</h2>
            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              aria-controls="opportunity-filters"
              className="flex min-h-12 flex-1 items-center gap-2 text-left text-base font-semibold lg:hidden"
              onClick={() => setMobileFiltersOpen((open) => !open)}
            >
              Filters{filterCount > 0 && ` (${filterCount})`}
              <span
                aria-hidden="true"
                className={`size-2 border-r border-b border-current ${mobileFiltersOpen ? "rotate-[225deg]" : "-translate-y-0.5 rotate-45"}`}
              />
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={!filterCount}
              className={`${LINK} min-h-8 text-sm disabled:text-ink-faint disabled:no-underline`}
            >
              Clear filters
            </button>
          </div>
          <div
            id="opportunity-filters"
            className={`${mobileFiltersOpen ? "block" : "hidden"} space-y-5 px-4 pb-4 lg:block lg:px-0 lg:pt-4`}
          >
            <fieldset className="min-w-0">
              <legend className="mb-1.5 text-[15px] font-semibold text-ink">
                Type
              </legend>
              {CATEGORIES.filter(([id]) => counts.get(id)).map(
                ([id, label]) => (
                  <label
                    key={id}
                    className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md text-[15px] hover:text-cobalt"
                  >
                    <input
                      type="checkbox"
                      checked={categories.includes(id)}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setCategories((current) =>
                          checked
                            ? [...current, id]
                            : current.filter((item) => item !== id),
                        );
                        resetPage();
                      }}
                      className="size-4 shrink-0 cursor-pointer accent-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                    />
                    <span className="min-w-0 flex-1">
                      <CasedText>{label}</CasedText>
                    </span>
                    <span className="text-sm tabular-nums text-ink-faint">
                      {counts.get(id)}
                    </span>
                  </label>
                ),
              )}
            </fieldset>
            <div className="space-y-4 border-t border-rule pt-4">
              <FilterSelect
                label="Discipline"
                value={discipline}
                options={disciplines}
                onChange={(value) => {
                  setDiscipline(value);
                  resetPage();
                }}
              />
              <FilterSelect<SortOrder>
                label="Sort by"
                value={sort}
                options={SORT_OPTIONS}
                onChange={(value) => {
                  setSort(value);
                  resetPage();
                }}
              />
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          <div
            ref={resultStart}
            tabIndex={-1}
            className="@container outline-none"
          >
            <div
              aria-hidden="true"
              className={`${COLUMNS} hidden min-h-11 items-center border-b border-rule px-3 pb-2 text-[15px] font-semibold text-ink @min-[540px]:grid`}
            >
              <span className="pl-[3.25rem]">Role / organization</span>
              <span className="hidden @min-[742px]:inline">Location</span>
              <span>Type</span>
              <span>Date</span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-b border-rule pb-2 sm:hidden">
              <p role="status" className="font-semibold">
                {count}
              </p>
              {feed.updated && (
                <p className="text-xs text-ink-faint normal-case">
                  Updated {formatDate(feed.updated)}
                </p>
              )}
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
    </DirectoryTabs>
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
        <div className="border-y border-rule bg-white px-5 py-12 text-center text-sm text-ink-soft normal-case">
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
          Confirm deadlines on each listing. NSF REU records show funding. Check
          the host’s site for openings.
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
