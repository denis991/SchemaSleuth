import test from "node:test";
import assert from "node:assert/strict";
import { createSnapshot, normalizeSnapshot } from "../src/schema.mjs";

test("normalizes table and column order deterministically", () => {
  const snapshot = createSnapshot({
    engine: "MYSQL", database: "app",
    tables: [{ name: "users", columns: [
      { name: "email", type: "VARCHAR(255)", ordinalPosition: 2 },
      { name: "id", type: "INT", ordinalPosition: 1, primaryKey: true }
    ], indexes: [{ name: "idx_email", columns: ["email"] }],
    foreignKeys: [{ name: "fk_team", columns: ["team_id"], references: { table: "teams", columns: ["id"] } }] }]
  });
  assert.equal(snapshot.engine, "mysql");
  assert.deepEqual(snapshot.tables[0].columns.map(column => column.name), ["id", "email"]);
});

test("rejects duplicate tables and columns", () => {
  assert.throws(() => normalizeSnapshot({ format: "schemasleuth-schema", version: 1, engine: "mysql", database: "app", tables: [{ name: "users", columns: [] }, { name: "users", columns: [] }] }), /Duplicate table/);
  assert.throws(() => createSnapshot({ engine: "mysql", database: "app", tables: [{ name: "users", columns: [{ name: "id", type: "int" }, { name: "id", type: "int" }] }] }), /Duplicate column/);
});
