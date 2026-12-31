# Development guide

## Runtime

SchemaSleuth uses native Node.js ES modules and built-in APIs. Node.js 22 or newer is required. The initial core has no runtime dependency. A database driver is supplied by the consuming application and injected through the adapter's query function.

## Validate the project

```bash
node --version
npm test
npm run check
```

## CLI

Compare two versioned JSON snapshots:

```bash
node src/cli.mjs diff before.json after.json
node src/cli.mjs diff before.json after.json --format md
node src/cli.mjs diff before.json after.json --format json --out report.json
```

## MySQL/MariaDB adapter

Import `snapshotMysql` from `src/mysql-adapter.mjs` and provide:

- a database/schema name;
- an async query function accepting SQL and positional parameters;
- an array of rows or the two-element mysql2 result tuple.

The adapter queries INFORMATION_SCHEMA for base tables, columns, indexes, and foreign-key metadata. Every statement is SELECT-only. The adapter does not execute DDL, migrations, or other write statements. The consuming application owns the connection and credentials.

## Tests

`npm test` runs deterministic unit tests for snapshot normalization, duplicate rejection, metadata row mapping, structural changes, risk ordering, stable change IDs, and Markdown reporting.

## Risk boundaries

Risk labels are static heuristics and must not be presented as a migration-safety guarantee. The MVP does not model data volume, locks, query plans, application version compatibility, or deployment sequencing.
