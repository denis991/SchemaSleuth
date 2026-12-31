import test from "node:test";
import assert from "node:assert/strict";
import { snapshotMysql, MYSQL_SCHEMA_QUERIES } from "../src/mysql-adapter.mjs";

test("collects a MySQL schema using SELECT-only metadata queries", async () => {
  const query = async sql => {
    assert.match(sql, /^SELECT /);
    if (sql === MYSQL_SCHEMA_QUERIES.tables) return [{ tableName: "users" }];
    if (sql === MYSQL_SCHEMA_QUERIES.columns) return [
      { tableName: "users", columnName: "id", columnType: "int", isNullable: "NO", columnDefault: null, ordinalPosition: 1, columnKey: "PRI", extra: "auto_increment" },
      { tableName: "users", columnName: "email", columnType: "varchar(255)", isNullable: "YES", columnDefault: null, ordinalPosition: 2, columnKey: "", extra: "" }
    ];
    if (sql === MYSQL_SCHEMA_QUERIES.indexes) return [{ tableName: "users", indexName: "PRIMARY", nonUnique: 0, sequence: 1, columnName: "id" }];
    if (sql === MYSQL_SCHEMA_QUERIES.foreignKeys) return [];
    throw new Error("Unexpected query");
  };
  const snapshot = await snapshotMysql({ database: "app", query });
  assert.equal(snapshot.engine, "mysql");
  assert.equal(snapshot.tables[0].columns[0].autoIncrement, true);
  assert.equal(snapshot.tables[0].indexes[0].unique, true);
});
