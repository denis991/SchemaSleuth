import test from "node:test";
import assert from "node:assert/strict";
import { createSnapshot } from "../src/schema.mjs";
import { diffSnapshots } from "../src/diff.mjs";
import { toMarkdownReport } from "../src/report.mjs";

const before = createSnapshot({ engine: "mysql", database: "app", tables: [{ name: "users", columns: [
  { name: "id", type: "int", primaryKey: true }, { name: "legacy", type: "varchar(20)", nullable: true }
], indexes: [], foreignKeys: [] }] });
const after = createSnapshot({ engine: "mysql", database: "app", tables: [
  { name: "users", columns: [{ name: "id", type: "bigint", primaryKey: true }, { name: "email", type: "varchar(255)", nullable: false }], indexes: [], foreignKeys: [] },
  { name: "events", columns: [], indexes: [], foreignKeys: [] }
] });

test("reports added, removed and modified columns and added tables", () => {
  const diff = diffSnapshots(before, after);
  const kinds = diff.changes.map(change => change.kind);
  assert.ok(kinds.includes("column_removed"));
  assert.ok(kinds.includes("column_added"));
  assert.ok(kinds.includes("column_modified"));
  assert.ok(kinds.includes("table_added"));
  assert.equal(diff.summary.high, 2);
});

test("produces stable change identifiers and sorted risk output", () => {
  const first = diffSnapshots(before, after);
  const second = diffSnapshots(before, after);
  assert.deepEqual(first.changes.map(change => change.id), second.changes.map(change => change.id));
  assert.equal(first.changes[0].risk, "high");
});

test("renders a human-readable report with an explicit risk limitation", () => {
  const report = toMarkdownReport(diffSnapshots(before, after));
  assert.match(report, /SchemaSleuth structural diff/);
  assert.match(report, /not a guarantee of migration safety/);
});
