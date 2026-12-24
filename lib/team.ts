import { readdirSync } from "node:fs";
import path from "node:path";
import {
  ContentError,
  optionalText,
  readYaml,
  record,
  text,
} from "./yaml-content";

export type TeamMember = {
  name: string;
  position: string;
  order: number;
  photo?: string;
};

const TEAM_DIR = path.join(process.cwd(), "content", "team");

function toMember(file: string): TeamMember {
  const where = `content/team/${file}`;
  const fields = record(readYaml(path.join(TEAM_DIR, file)), where);
  if (typeof fields.order !== "number") {
    throw new ContentError(`${where}: "order" must be a number`);
  }

  return {
    name: text(fields, "name", where),
    position: text(fields, "position", where),
    order: fields.order,
    photo: optionalText(fields, "photo", where),
  };
}

export function getTeam(): TeamMember[] {
  return readdirSync(TEAM_DIR)
    .filter((file) => file.endsWith(".yaml"))
    .map(toMember)
    .sort((a, b) => a.order - b.order);
}
