<div align="center">
  <img src="docs/images/schemasleuth-mark.svg" width="96" height="96" alt="SchemaSleuth mark">

  # SchemaSleuth

  **See what changed in a database schema before a migration ships.**

  Read-only schema snapshots, deterministic structural diffs, and evidence-backed risk hints.

  [Product brief](docs/PRODUCT.md) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md)
</div>

## Implemented in the first MVP

- Versioned and validated JSON schema snapshot format.
- Read-only MySQL/MariaDB metadata adapter using INFORMATION_SCHEMA SELECT queries.
- Normalization of tables, columns, indexes, and foreign keys.
- Stable ordering and deterministic change identifiers.
- Detection of added/removed tables, columns, indexes and foreign keys, plus modified column/index/constraint definitions.
- Risk hints for potentially destructive changes.
- JSON and Markdown structural diff reports.
- CLI comparison of two exported snapshots.
- Unit tests using Node's built-in test runner.

SchemaSleuth does not execute DDL, migrations, or database writes. Risk labels are review hints and do not guarantee runtime or migration safety.

## Quick start

Requirements: Node.js 22 or newer. The first core uses no runtime dependencies.

```bash
git clone https://github.com/denis991/SchemaSleuth.git
cd SchemaSleuth
npm test
npm run check
```

Compare two schema snapshot files:

```bash
node src/cli.mjs diff before.json after.json --format md
node src/cli.mjs diff before.json after.json --format json --out report.json
```

## Snapshot library API

The MySQL adapter accepts a query function compatible with a mysql2 promise connection. It issues metadata SELECT statements only:

```js
import mysql from "mysql2/promise";
import { snapshotMysql } from "./src/mysql-adapter.mjs";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
try {
  const snapshot = await snapshotMysql({
    database: "app",
    query: (sql, params) => connection.query(sql, params)
  });
  console.log(JSON.stringify(snapshot, null, 2));
} finally {
  await connection.end();
}
```

The example shows the adapter contract; the MySQL driver is intentionally not bundled as a dependency.

## Risk interpretation

- **High:** table/column removal, type changes, tightening nullability, or primary-key changes.
- **Medium:** nullable/default changes and index/foreign-key removal or modification.
- **Low:** additive structural changes that the static model considers non-destructive.

These are deliberately conservative heuristics. The tool does not evaluate table size, locks, query plans, data distribution, application compatibility, or deployment ordering.

## Limitations

- MySQL/MariaDB metadata is the first adapter; other engines are not implemented.
- Generated columns, engine-specific options, triggers, stored procedures, partitions, and collation semantics are not fully represented yet.
- Static structural diffs cannot prove a migration is safe.
- No database write operation is exposed by the adapter.

## Development

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for runtime, tests, and adapter boundaries.

## License

MIT. See [LICENSE](LICENSE).
