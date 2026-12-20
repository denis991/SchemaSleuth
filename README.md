<div align="center">

# SchemaSleuth

**See the impact of a schema change before it reaches production.**

A database schema analysis tool that compares snapshots, explains structural differences, and highlights migration risks with evidence.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Project status](https://img.shields.io/badge/status-documentation--first-lightgrey)

English · Russian (planned) · Spanish (planned) · Korean (planned) · Japanese (planned) · Chinese (planned)

</div>

---

## Why SchemaSleuth?

A migration can look harmless in a SQL diff and still break an older application version, remove data, or create an expensive table operation. A list of changed statements does not explain the operational consequences.

SchemaSleuth is designed to compare database schema snapshots and turn structural changes into findings that engineers can review before deployment.

## What it is designed to do

| Capability | What it is for |
|---|---|
| Schema snapshots | Read metadata from supported database engines |
| Normalized schema model | Represent objects consistently without erasing engine-specific meaning |
| Structural diff | Identify added, removed, and modified schema objects |
| Migration-risk rules | Flag potentially destructive or compatibility-sensitive changes |
| Evidence-backed findings | Explain which schema facts triggered each warning |
| Reports | Produce human-readable and machine-readable output |

The first release is intended to focus on a reliable read-and-compare workflow. SchemaSleuth is not a database administration interface or a migration execution engine.

## How the analysis should work

1. **Inspect** a database schema through a read-only adapter.
2. **Normalize** the supported metadata into a stable internal model.
3. **Compare** two snapshots and identify structural changes.
4. **Assess** each change using explicit rules.
5. **Report** the evidence, likely impact, and limitations.

The tool should distinguish a confirmed structural difference from a risk heuristic. It must not present a heuristic as proof that a migration will fail—or that it is safe.

## Architecture boundaries

| Component | Responsibility |
|---|---|
| Database adapters | Read schema metadata without changing the database |
| Schema model | Represent tables, columns, indexes, constraints, and relationships |
| Normalizer | Produce stable snapshots while preserving engine semantics |
| Diff engine | Calculate added, removed, and modified objects |
| Risk rules | Explain potentially destructive or incompatible changes |
| Reporters | Render consistent Markdown and JSON output |

Database-specific introspection belongs in adapters. The comparison core should operate on normalized schema models and remain independent of any particular CLI or report format.

## What SchemaSleuth will not claim

A static schema comparison cannot prove that a migration is safe. It cannot fully predict runtime locks, data distribution, application behavior, or every engine-specific conversion. Findings should explain what was observed and what still requires review.

SchemaSleuth will not execute migrations or replace database-specific query planning and operational testing.

## Project status

<badge color="warning">Documentation-first</badge>

The repository currently contains planning documentation and a source placeholder. It does not yet include a database adapter, executable command, package manifest, or automated tests.

The first implementation milestone is a read-only schema snapshot adapter followed by a deterministic structural diff. No setup commands are published until the toolchain and runnable entry point exist.

## Repository layout

```text
SchemaSleuth/
├── README.md
├── LICENSE
├── docs/
│   ├── README.md
│   ├── PRODUCT.md
│   ├── ARCHITECTURE.md
│   └── DEVELOPMENT.md
└── src/
    └── .gitkeep
```

The proposed module boundaries are documented in [the architecture proposal](docs/ARCHITECTURE.md). Add source directories only when the corresponding adapter or domain module is implemented.

## Documentation

- [Documentation index](docs/README.md)
- [Product brief and MVP](docs/PRODUCT.md)
- [Architecture proposal](docs/ARCHITECTURE.md)
- [Development workflow](docs/DEVELOPMENT.md)

## Contributing

When opening an issue or proposing a change, include the database engine and schema behavior involved. Contributions should preserve read-only inspection, deterministic comparisons, and clear evidence for every risk finding.

## License

SchemaSleuth is released under the [MIT License](LICENSE).
