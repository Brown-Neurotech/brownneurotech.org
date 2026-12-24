import { readFileSync } from "node:fs";
import { parse } from "yaml";

/** Shared reading and validation for the YAML files in content/. Errors fail the build. */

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

export function optionalText(
  fields: Fields,
  key: string,
  where: string,
): string | undefined {
  return fields[key] === undefined ? undefined : text(fields, key, where);
}
