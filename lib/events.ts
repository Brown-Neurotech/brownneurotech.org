import { cacheLife } from "next/cache";
import path from "node:path";
import { ContentError, getPapers, optionalText, readYaml, record, text, type Paper } from "./papers";

/**
 * The shared event collection in content/events.yaml. Every page that lists events
 * (Events, Reading Group, and later Speaker Series) filters this one list, so an
 * event is never entered twice. Reading group meetings reference papers by id.
 */

export const EVENT_TYPES = {
  "reading-group": "Reading Group",
  workshop: "Workshop",
  "speaker-series": "Speaker Series",
  meeting: "General Meeting",
} as const;

export type EventType = keyof typeof EVENT_TYPES;

export type ClubEvent = {
  id: string;
  type: EventType;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  time?: string;
  location?: string;
  description?: string;
  /** Event details or registration page. */
  url?: string;
  image?: { src: string; alt: string };
  /** Shown as the featured event while upcoming, ahead of the next event by date. */
  featured: boolean;
  required: Paper[];
  optional: Paper[];
};

const FILE = path.join(process.cwd(), "content", "events.yaml");
const WHERE = "content/events.yaml";

function isEventType(value: string): value is EventType {
  return value in EVENT_TYPES;
}

function readings(fields: Record<string, unknown>, key: string, where: string): Paper[] {
  const ids = fields[key] ?? [];
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    throw new ContentError(`${where}: "${key}" must be a list of paper ids`);
  }
  const papers = getPapers();
  return ids.map((id) => {
    const paper = papers.get(id);
    if (!paper) throw new ContentError(`${where}: "${key}" references unknown paper "${id}"`);
    return paper;
  });
}

function image(fields: Record<string, unknown>, where: string): ClubEvent["image"] {
  if (fields.image === undefined) return undefined;
  const value = record(fields.image, `${where} image`);
  const src = text(value, "src", `${where} image`);
  if (!src.startsWith("/")) throw new ContentError(`${where}: image "src" must be a path under /public`);
  return { src, alt: text(value, "alt", `${where} image`) };
}

function toEvent(value: unknown, where: string): ClubEvent {
  const fields = record(value, where);
  const id = text(fields, "id", where);
  const at = `${where} (${id})`;
  const type = text(fields, "type", at);
  if (!isEventType(type)) {
    throw new ContentError(`${at}: "type" must be one of ${Object.keys(EVENT_TYPES).join(", ")}`);
  }
  const date = text(fields, "date", at);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ContentError(`${at}: "date" must be YYYY-MM-DD`);
  if (fields.featured !== undefined && typeof fields.featured !== "boolean") {
    throw new ContentError(`${at}: "featured" must be true or false`);
  }

  return {
    id,
    type,
    title: text(fields, "title", at),
    date,
    time: optionalText(fields, "time", at),
    location: optionalText(fields, "location", at),
    description: optionalText(fields, "description", at),
    url: optionalText(fields, "url", at),
    image: image(fields, at),
    featured: fields.featured === true,
    required: readings(fields, "required", at),
    optional: readings(fields, "optional", at),
  };
}

function loadEvents(): ClubEvent[] {
  const events = record(readYaml(FILE) ?? {}, WHERE).events ?? [];
  if (!Array.isArray(events)) throw new ContentError(`${WHERE}: "events" must be a list`);
  const ids = new Set<string>();
  return events
    .map((event, index) => {
      const parsed = toEvent(event, `${WHERE} #${index + 1}`);
      if (ids.has(parsed.id)) throw new ContentError(`${WHERE}: duplicate event id "${parsed.id}"`);
      ids.add(parsed.id);
      return parsed;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Upcoming events (today or later) oldest first, and past events newest first.
 * Cached and refreshed daily, so events move to past without a redeploy.
 */
export async function getEventSchedule() {
  "use cache";
  cacheLife("days");
  const today = new Date().toISOString().slice(0, 10);
  const events = loadEvents();
  return {
    today,
    upcoming: events.filter((event) => event.date >= today),
    past: events.filter((event) => event.date < today).reverse(),
  };
}
