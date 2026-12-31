import { createSnapshot } from "./schema.mjs";
import { SchemaSleuthError } from "./errors.mjs";

const QUERIES = {
  tables: "SELECT TABLE_NAME AS tableName FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME",
  columns: "SELECT TABLE_NAME AS tableName, COLUMN_NAME AS columnName, COLUMN_TYPE AS columnType, IS_NULLABLE AS isNullable, COLUMN_DEFAULT AS columnDefault, ORDINAL_POSITION AS ordinalPosition, COLUMN_KEY AS columnKey, EXTRA AS extra FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, ORDINAL_POSITION",
  indexes: "SELECT TABLE_NAME AS tableName, INDEX_NAME AS indexName, NON_UNIQUE AS nonUnique, SEQ_IN_INDEX AS sequence, COLUMN_NAME AS columnName FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX",
  foreignKeys: "SELECT TABLE_NAME AS tableName, CONSTRAINT_NAME AS constraintName, COLUMN_NAME AS columnName, REFERENCED_TABLE_NAME AS referencedTable, REFERENCED_COLUMN_NAME AS referencedColumn, ORDINAL_POSITION AS sequence FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY TABLE_NAME, CONSTRAINT_NAME, ORDINAL_POSITION"
};

async function rowsFrom(query, sql, database) {
  const result = await query(sql, [database]);
  const rows = Array.isArray(result) && Array.isArray(result[0]) ? result[0] : result;
  if (!Array.isArray(rows)) throw new SchemaSleuthError("Database query adapter must return an array of rows.", "INVALID_QUERY_RESULT");
  return rows;
}

function groupBy(rows, keyOf) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
}

/**
 * Collect a read-only MySQL/MariaDB schema snapshot.
 * query is an async mysql2-compatible query function. This adapter executes SELECT only.
 */
export async function snapshotMysql({ database, query }) {
  if (typeof query !== "function") throw new SchemaSleuthError("Provide a read-only query function.", "QUERY_REQUIRED");
  if (typeof database !== "string" || !database.trim()) throw new SchemaSleuthError("Database name is required.", "DATABASE_REQUIRED");

  const [tableRows, columnRows, indexRows, foreignKeyRows] = await Promise.all([
    rowsFrom(query, QUERIES.tables, database),
    rowsFrom(query, QUERIES.columns, database),
    rowsFrom(query, QUERIES.indexes, database),
    rowsFrom(query, QUERIES.foreignKeys, database)
  ]);

  const tables = [...groupBy(tableRows, row => row.tableName).entries()].map(([tableName]) => {
    const columns = columnRows.filter(row => row.tableName === tableName).map(row => ({
      name: row.columnName,
      type: row.columnType,
      nullable: String(row.isNullable).toUpperCase() === "YES",
      default: row.columnDefault ?? null,
      ordinalPosition: Number(row.ordinalPosition),
      primaryKey: String(row.columnKey).toUpperCase() === "PRI",
      autoIncrement: String(row.extra ?? "").toLowerCase().includes("auto_increment")
    }));

    const indexes = [...groupBy(indexRows.filter(row => row.tableName === tableName), row => row.indexName).entries()]
      .map(([name, rows]) => ({
        name,
        unique: Number(rows[0]?.nonUnique) === 0,
        columns: rows.sort((a, b) => Number(a.sequence) - Number(b.sequence)).map(row => row.columnName)
      }));

    const foreignKeys = [...groupBy(foreignKeyRows.filter(row => row.tableName === tableName), row => row.constraintName).entries()]
      .map(([name, rows]) => {
        const ordered = rows.sort((a, b) => Number(a.sequence) - Number(b.sequence));
        return {
          name,
          columns: ordered.map(row => row.columnName),
          references: {
            table: ordered[0].referencedTable,
            columns: ordered.map(row => row.referencedColumn)
          }
        };
      });

    return { name: tableName, columns, indexes, foreignKeys };
  });

  return createSnapshot({ engine: "mysql", database: database.trim(), tables });
}

export { QUERIES as MYSQL_SCHEMA_QUERIES };
