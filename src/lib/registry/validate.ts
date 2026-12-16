import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import type { RegistryServer } from "./convert.ts";

const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../../schema/mcp-registry-server.schema.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validateServer = ajv.compile(schema);

export function registrySchemaErrors(entry: RegistryServer): string[] {
  if (validateServer(entry.server)) return [];
  return (validateServer.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`);
}
