import { cacheLife } from "next/cache";
import path from "node:path";
import { getPapers, type Paper } from "./papers";
import {
  ContentError,
  optionalText,
  readYaml,
  record,
  text,
} from "./yaml-content";

/**
 * The shared event collection in content/events.yaml. Every page that lists events
 * (Events, Reading Group, and later Speaker Series) filters this one list, so an
 * event is never entered twice. Reading group meetings reference papers by id.
 */

const EVENT_TYPES = {
  "reading-group": "Reading Group",
  workshop: "Workshop",
  "speaker-series": "Speaker Series",
  meeting: "General Meeting",
  hackathon: "Hackathon",
} as const;

type EventType = keyof typeof EVENT_TYPES;

/** Time zone for events that don't name one: the club's, in Providence. */
const DEFAULT_TIMEZONE = "America/New_York";

type EventStatus = "upcoming" | "ongoing" | "past";

export type ClubEvent = {
  id: string;
  type: EventType;
  title: string;
  /** First day, YYYY-MM-DD, in the event's time zone. */
  date: string;
  /** Last day of a multi-day event, YYYY-MM-DD; same as `date` when omitted. */
  endDate: string;
  /** IANA time zone the dates are in, e.g. "America/New_York". */
  timezone: string;
  /** Upcoming, ongoing (between its first and last day), or past, as of today in its time zone. */
  status: EventStatus;
  time?: string;
  location?: string;
  /** Who runs it, when that isn't Brown Neurotech. */
  organizer?: string;
  description?: string;
  /** Event details or registration page. */
  url?: string;
  image?: { src: string; alt: string };
  /** Highlighted where a page features one event; the events list itself is plain chronology. */
  featured: boolean;
  required: Paper[];
  optional: Paper[];
};

const FILE = path.join(process.cwd(), "content", "events.yaml");
const WHERE = "content/events.yaml";

function isEventType(value: string): value is EventType {
  return value in EVENT_TYPES;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** Today's date, YYYY-MM-DD, in a time zone. */
function todayIn(timezone: string, now: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
}

function statusOf(
  date: string,
  endDate: string,
  timezone: string,
  now: Date,
): EventStatus {
  const today = todayIn(timezone, now);
  if (endDate < today) return "past";
  return date <= today ? "ongoing" : "upcoming";
}

function readings(
  fields: Record<string, unknown>,
  key: string,
  where: string,
): Paper[] {
  const ids = fields[key] ?? [];
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    throw new ContentError(`${where}: "${key}" must be a list of paper ids`);
  }
  const papers = getPapers();
  return ids.map((id) => {
    const paper = papers.get(id);
    if (!paper)
      throw new ContentError(
        `${where}: "${key}" references unknown paper "${id}"`,
      );
    return paper;
  });
}

function image(
  fields: Record<string, unknown>,
  where: string,
): ClubEvent["image"] {
  if (fields.image === undefined) return undefined;
  const value = record(fields.image, `${where} image`);
  const src = text(value, "src", `${where} image`);
  if (!src.startsWith("/"))
    throw new ContentError(
      `${where}: image "src" must be a path under /public`,
    );
  return { src, alt: text(value, "alt", `${where} image`) };
}

function toEvent(value: unknown, where: string, now: Date): ClubEvent {
  const fields = record(value, where);
  const id = text(fields, "id", where);
  const at = `${where} (${id})`;
  const type = text(fields, "type", at);
  if (!isEventType(type)) {
    throw new ContentError(
      `${at}: "type" must be one of ${Object.keys(EVENT_TYPES).join(", ")}`,
    );
  }
  const date = text(fields, "date", at);
  if (!DATE.test(date))
    throw new ContentError(`${at}: "date" must be YYYY-MM-DD`);
  const endDate = optionalText(fields, "endDate", at) ?? date;
  if (!DATE.test(endDate) || endDate < date) {
    throw new ContentError(
      `${at}: "endDate" must be YYYY-MM-DD, on or after "date"`,
    );
  }
  const timezone = optionalText(fields, "timezone", at) ?? DEFAULT_TIMEZONE;
  if (!isTimeZone(timezone))
    throw new ContentError(`${at}: "timezone" must be an IANA time zone`);
  if (fields.featured !== undefined && typeof fields.featured !== "boolean") {
    throw new ContentError(`${at}: "featured" must be true or false`);
  }

  return {
    id,
    type,
    title: text(fields, "title", at),
    date,
    endDate,
    timezone,
    status: statusOf(date, endDate, timezone, now),
    time: optionalText(fields, "time", at),
    location: optionalText(fields, "location", at),
    organizer: optionalText(fields, "organizer", at),
    description: optionalText(fields, "description", at),
    url: optionalText(fields, "url", at),
    image: image(fields, at),
    featured: fields.featured === true,
    required: readings(fields, "required", at),
    optional: readings(fields, "optional", at),
  };
}

export function loadEvents(now: Date): ClubEvent[] {
  const events = record(readYaml(FILE) ?? {}, WHERE).events ?? [];
  if (!Array.isArray(events))
    throw new ContentError(`${WHERE}: "events" must be a list`);
  const ids = new Set<string>();
  return events
    .map((event, index) => {
      const parsed = toEvent(event, `${WHERE} #${index + 1}`, now);
      if (ids.has(parsed.id))
        throw new ContentError(`${WHERE}: duplicate event id "${parsed.id}"`);
      ids.add(parsed.id);
      return parsed;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Upcoming events, including ones under way, oldest first; past events, most
 * recently ended first. Each is judged in its own time zone. Cached and
 * refreshed daily, so events move to past without a redeploy.
 */
export async function getEventSchedule() {
  "use cache";
  cacheLife("days");
  const now = new Date();
  const events = loadEvents(now);
  return {
    today: todayIn(DEFAULT_TIMEZONE, now),
    upcoming: events.filter((event) => event.status !== "past"),
    past: events
      .filter((event) => event.status === "past")
      .sort((a, b) => b.endDate.localeCompare(a.endDate)),
  };
}
