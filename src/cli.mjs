#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { diffSnapshots } from "./diff.mjs";
import { toMarkdownReport } from "./report.mjs";

function usage() {
  console.log(`SchemaSleuth — read-only schema snapshot comparison

Usage:
  schemasleuth diff <before.json> <after.json> [--format json|md] [--out report]

The CLI compares normalized schema snapshots. Database adapters are exposed
as a read-only library API; no command executes DDL or migration statements.
`);
}

async function main(args) {
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) return usage();
  if (args[0] !== "diff" || args.length < 3) throw new Error("Use: schemasleuth diff <before.json> <after.json>");

  const before = JSON.parse(await readFile(args[1], "utf8"));
  const after = JSON.parse(await readFile(args[2], "utf8"));
  const formatIndex = args.indexOf("--format");
  const format = formatIndex >= 0 ? args[formatIndex + 1] : "json";
  if (!["json", "md"].includes(format)) throw new Error("--format must be json or md");
  const outIndex = args.indexOf("--out");
  const diff = diffSnapshots(before, after);
  const output = format === "md" ? toMarkdownReport(diff) : JSON.stringify(diff, null, 2) + "\n";
  if (outIndex >= 0) {
    if (!args[outIndex + 1]) throw new Error("--out needs a file path");
    await writeFile(args[outIndex + 1], output, { encoding: "utf8", mode: 0o600 });
  } else process.stdout.write(output);
}

main(process.argv.slice(2)).catch(error => {
  console.error(`SchemaSleuth: ${error.message}`);
  process.exitCode = 1;
});
