import { existsSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { loadEvents } from "../lib/events";
import { getPapers } from "../lib/papers";
import { getTeam } from "../lib/team";

const missing = (images: (string | undefined)[]) =>
  images.filter(
    (image) => image && !existsSync(path.join(process.cwd(), "public", image)),
  );

test("team files are valid and their photos exist", () => {
  const team = getTeam();
  expect(team.length).toBeGreaterThan(0);
  expect(missing(team.map((member) => member.photo))).toEqual([]);
});

test("events are valid and their images exist", () => {
  const events = loadEvents(new Date());
  expect(missing(events.flatMap((event) => [event.logo, event.cover]))).toEqual(
    [],
  );
});

test("papers are valid", () => {
  expect(getPapers().size).toBeGreaterThan(0);
});
