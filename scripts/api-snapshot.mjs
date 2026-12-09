// Writes openspec/api/swagger.snapshot.json from the API's Swagger JSON: one entry per operation with its
// request-body fields and query names. Swagger has no response schemas, so responses are not in it.
// Usage: pnpm api:snapshot [url]   (default http://localhost:3000/api/docs-json, or $API_DOCS_URL)
import { writeFileSync } from "node:fs";

const url = process.argv[2] ?? process.env.API_DOCS_URL ?? "http://localhost:3000/api/docs-json";
const doc = await (await fetch(url)).json();
const schema = (ref) => doc.components.schemas[ref.split("/").pop()];

const operations = {};
for (const [path, methods] of Object.entries(doc.paths)) {
  for (const [method, op] of Object.entries(methods)) {
    const body = op.requestBody?.content?.["application/json"]?.schema;
    const dto = body?.$ref ? schema(body.$ref) : undefined;
    operations[`${method.toUpperCase()} ${path.replace(/^\/api/, "").replace(/\{(\w+)\}/g, ":$1")}`] = {
      body: dto ? Object.keys(dto.properties ?? {}).sort() : [],
      required: dto?.required ? [...dto.required].sort() : [],
      query: (op.parameters ?? []).filter((p) => p.in === "query").map((p) => p.name).sort(),
      status: Number(Object.keys(op.responses)[0]),
    };
  }
}
const sorted = Object.fromEntries(Object.entries(operations).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync("openspec/api/swagger.snapshot.json", JSON.stringify({ title: doc.info.title, version: doc.info.version, operations: sorted }, null, 2) + "\n");
console.log(`Wrote ${Object.keys(sorted).length} operations from ${url}`);
