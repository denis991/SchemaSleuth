# Project roadmap — SchemaSleuth

**Repository:** [denis991/SchemaSleuth](https://github.com/denis991/SchemaSleuth)  
**Current stage:** Documentation-first design. No database adapter or diff engine is committed.

## Product goal

Explain database schema changes before deployment by comparing normalized snapshots and reporting structural differences with evidence-backed risk guidance.

## Roadmap

### P0 — Select the first database and runtime

- Choose one initial database engine based on an achievable read-only adapter and a realistic fixture strategy.
- Record supported engine and server versions.
- Follow the shared toolchain decision without forcing unrelated dependencies from other projects.

**Exit criteria:** one engine and its initial supported schema surface are explicit; no migration execution capability is implied.

### P1 — Build the schema model and snapshot adapter

- Read schema metadata without modifying the database.
- Represent supported schemas, tables, columns, indexes, constraints, and relationships.
- Preserve engine-specific types, defaults, collation, generated expressions, and unsupported attributes where they matter.
- Normalize ordering and defaults to produce stable snapshots.

**Exit criteria:** repeat inspection of the same schema yields an equivalent snapshot; adapter failures are actionable.

### P1 — Implement deterministic structural comparison

- Compare two normalized snapshots.
- Identify added, removed, and modified objects.
- Preserve stable ordering and object identity.
- Report unsupported differences rather than silently dropping them.

**Exit criteria:** fixtures cover additive, destructive, and modified changes; identical inputs produce byte-stable output.

### P1 — Add risk rules with evidence

- Classify potentially destructive and compatibility-sensitive changes.
- Explain the exact schema observation that triggered each finding.
- Separate hard facts from heuristics and state where human review is required.
- Do not claim to predict every table lock, data conversion, or application compatibility issue.

**Exit criteria:** every risk finding links to concrete diff evidence and includes a confidence/limitation statement.

### P2 — Reports and additional engines

- Export stable JSON and human-readable Markdown.
- Document format compatibility and schema model versioning.
- Add a second database adapter only after the first adapter and diff semantics are stable.
- Add CI and release artifacts after the CLI/library interface exists.

## Non-goals

- No migration execution engine.
- No database administration GUI.
- No automatic guarantee that a migration is safe.
- No replacement for database-specific planners or production migration rehearsal.

## Next execution milestone

Implement the first read-only schema snapshot adapter and a deterministic structural diff for one selected database engine.
