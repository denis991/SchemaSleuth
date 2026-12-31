import { SchemaSleuthError } from "./errors.mjs";

export const SCHEMA_FORMAT = "schemasleuth-schema";
export const SCHEMA_VERSION = 1;

function requiredString(value, field) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new SchemaSleuthError(`${field} must be a non-empty string.`, "INVALID_SCHEMA");
  }
  return value.trim();
}

export function normalizeSnapshot(input) {
  if (!input || input.format !== SCHEMA_FORMAT || input.version !== SCHEMA_VERSION) {
    throw new SchemaSleuthError("Unsupported schema snapshot format or version.", "UNSUPPORTED_FORMAT");
  }
  const engine = requiredString(input.engine, "engine").toLowerCase();
  const database = requiredString(input.database, "database");
  if (!Array.isArray(input.tables)) throw new SchemaSleuthError("tables must be an array.", "INVALID_SCHEMA");

  const tables = input.tables.map(table => {
    const name = requiredString(table.name, "table.name");
    if (!Array.isArray(table.columns)) throw new SchemaSleuthError(`columns for ${name} must be an array.`, "INVALID_SCHEMA");
    const columns = table.columns.map(column => ({
      name: requiredString(column.name, "column.name"),
      type: requiredString(column.type, "column.type").toLowerCase(),
      nullable: Boolean(column.nullable),
      default: column.default === undefined ? null : column.default,
      ordinalPosition: Number.isInteger(Number(column.ordinalPosition)) ? Number(column.ordinalPosition) : 0,
      primaryKey: Boolean(column.primaryKey),
      autoIncrement: Boolean(column.autoIncrement)
    })).sort((a, b) => a.ordinalPosition - b.ordinalPosition || a.name.localeCompare(b.name));

    const indexes = (table.indexes ?? []).map(index => ({
      name: requiredString(index.name, "index.name"),
      unique: Boolean(index.unique),
      columns: [...(index.columns ?? [])].map(value => requiredString(value, "index column"))
    })).sort((a, b) => a.name.localeCompare(b.name));

    const foreignKeys = (table.foreignKeys ?? []).map(key => ({
      name: requiredString(key.name, "foreignKey.name"),
      columns: [...(key.columns ?? [])],
      references: {
        table: requiredString(key.references?.table, "foreignKey.references.table"),
        columns: [...(key.references?.columns ?? [])]
      }
    })).sort((a, b) => a.name.localeCompare(b.name));

    return { name, columns, indexes, foreignKeys };
  }).sort((a, b) => a.name.localeCompare(b.name));

  const names = new Set();
  for (const table of tables) {
    if (names.has(table.name)) throw new SchemaSleuthError(`Duplicate table: ${table.name}`, "DUPLICATE_TABLE");
    names.add(table.name);
    const columnNames = new Set();
    for (const column of table.columns) {
      if (columnNames.has(column.name)) throw new SchemaSleuthError(`Duplicate column ${table.name}.${column.name}`, "DUPLICATE_COLUMN");
      columnNames.add(column.name);
    }
  }

  return { format: SCHEMA_FORMAT, version: SCHEMA_VERSION, engine, database, tables };
}

export function createSnapshot({ engine, database, tables }) {
  return normalizeSnapshot({ format: SCHEMA_FORMAT, version: SCHEMA_VERSION, engine, database, tables });
}
