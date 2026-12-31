import { createHash } from "node:crypto";
import { normalizeSnapshot } from "./schema.mjs";

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
  return value;
}

function fingerprint(value) {
  return createHash("sha256").update(JSON.stringify(stable(value))).digest("hex").slice(0, 16);
}

function pushChange(changes, change) {
  changes.push({ ...change, id: fingerprint(change) });
}

function mapBy(items, key = "name") {
  return new Map(items.map(item => [item[key], item]));
}

function classifyColumnChange(before, after) {
  if (before.type !== after.type || before.autoIncrement !== after.autoIncrement) return "high";
  if (before.nullable && !after.nullable) return "high";
  if (!before.nullable && after.nullable) return "medium";
  if (before.default !== after.default) return "medium";
  if (before.primaryKey !== after.primaryKey) return "high";
  return "low";
}

export function diffSnapshots(beforeInput, afterInput) {
  const before = normalizeSnapshot(beforeInput);
  const after = normalizeSnapshot(afterInput);
  if (before.engine !== after.engine) throw new Error("Cannot compare snapshots from different database engines.");

  const changes = [];
  const beforeTables = mapBy(before.tables);
  const afterTables = mapBy(after.tables);

  for (const [name, table] of beforeTables) {
    if (!afterTables.has(name)) pushChange(changes, { kind: "table_removed", object: name, risk: "high", before: table, after: null });
  }
  for (const [name, table] of afterTables) {
    if (!beforeTables.has(name)) {
      pushChange(changes, { kind: "table_added", object: name, risk: "low", before: null, after: table });
      continue;
    }

    const oldTable = beforeTables.get(name);
    const oldColumns = mapBy(oldTable.columns);
    const newColumns = mapBy(table.columns);

    for (const [columnName, column] of oldColumns) {
      if (!newColumns.has(columnName)) pushChange(changes, { kind: "column_removed", object: `${name}.${columnName}`, risk: "high", before: column, after: null });
    }
    for (const [columnName, column] of newColumns) {
      if (!oldColumns.has(columnName)) {
        pushChange(changes, { kind: "column_added", object: `${name}.${columnName}`, risk: column.nullable || column.default !== null ? "low" : "medium", before: null, after: column });
      } else {
        const previous = oldColumns.get(columnName);
        if (JSON.stringify(stable(previous)) !== JSON.stringify(stable(column))) {
          pushChange(changes, { kind: "column_modified", object: `${name}.${columnName}`, risk: classifyColumnChange(previous, column), before: previous, after: column });
        }
      }
    }

    for (const property of ["indexes", "foreignKeys"]) {
      const oldItems = mapBy(oldTable[property] ?? []);
      const newItems = mapBy(table[property] ?? []);
      for (const [itemName, item] of oldItems) {
        if (!newItems.has(itemName)) {
          pushChange(changes, { kind: property === "indexes" ? "index_removed" : "foreign_key_removed", object: `${name}.${itemName}`, risk: "medium", before: item, after: null });
        } else if (JSON.stringify(stable(item)) !== JSON.stringify(stable(newItems.get(itemName)))) {
          pushChange(changes, { kind: property === "indexes" ? "index_modified" : "foreign_key_modified", object: `${name}.${itemName}`, risk: "medium", before: item, after: newItems.get(itemName) });
        }
      }
      for (const [itemName, item] of newItems) {
        if (!oldItems.has(itemName)) {
          pushChange(changes, { kind: property === "indexes" ? "index_added" : "foreign_key_added", object: `${name}.${itemName}`, risk: "low", before: null, after: item });
        }
      }
    }
  }

  const order = { high: 0, medium: 1, low: 2 };
  changes.sort((a, b) => order[a.risk] - order[b.risk] || a.kind.localeCompare(b.kind) || a.object.localeCompare(b.object));
  return {
    format: "schemasleuth-diff",
    version: 1,
    engine: before.engine,
    database: after.database,
    from: { database: before.database, tableCount: before.tables.length },
    to: { database: after.database, tableCount: after.tables.length },
    summary: {
      total: changes.length,
      high: changes.filter(change => change.risk === "high").length,
      medium: changes.filter(change => change.risk === "medium").length,
      low: changes.filter(change => change.risk === "low").length
    },
    changes
  };
}
