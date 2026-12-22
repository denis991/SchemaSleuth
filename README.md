<div align="center">
  <img src="docs/images/schemasleuth-mark.svg" width="96" height="96" alt="SchemaSleuth mark">

  # SchemaSleuth

  **Know what a schema change means before it reaches production.**

  Compare database snapshots, understand structural differences, and review migration risks with evidence.

  [English](README.md) · Translations planned: Русский · Español · 한국어 · 日本語 · 中文

  [![Project brief](https://img.shields.io/badge/Explore-Product%20brief-9b8cff?style=for-the-badge&labelColor=131619)](docs/PRODUCT.md)
  [![MIT License](https://img.shields.io/badge/License-MIT-4e49ff?style=for-the-badge&labelColor=131619)](LICENSE)
  ![Status](https://img.shields.io/badge/Stage-Design%20phase-687782?style=for-the-badge&labelColor=131619)

  ![Database tooling](https://img.shields.io/badge/Database-Schema%20analysis-9b8cff)
  ![Structural diff](https://img.shields.io/badge/Structural-Diff-9b8cff)
  ![Evidence based](https://img.shields.io/badge/Risk%20review-Evidence%20based-9b8cff)
</div>

![SchemaSleuth planned workflow](docs/images/schemasleuth-workflow.svg)

<p align="center"><sub>Product workflow concept — not a screenshot of a running application.</sub></p>

## What you get

| Inspect | Compare | Review |
| --- | --- | --- |
| Read schema metadata through a database-specific adapter. | See added, removed, and modified objects in a stable diff. | Understand why a change may be destructive or compatibility-sensitive. |

A SQL diff shows what changed in a script. SchemaSleuth is designed to explain what changed in the database structure and what an engineer should review before deployment.

- **Schema snapshots** provide a repeatable representation of supported database objects.
- **Normalization** makes snapshots comparable without erasing engine-specific semantics.
- **Structural diffs** identify changes to tables, columns, indexes, constraints, and relationships.
- **Risk rules** flag changes that may remove data or break compatibility.
- **Evidence-backed reports** connect each finding to the schema facts that triggered it.

## How it works

1. **Inspect** a database through a read-only metadata adapter.
2. **Normalize** the metadata into a stable internal schema model.
3. **Compare** two snapshots and identify structural changes.
4. **Assess** the changes using explicit, explainable rules.
5. **Review** the evidence, likely impact, and limitations in the report.

The comparison engine should operate on normalized schema models. Database-specific introspection belongs in adapters, not in the diff logic.

## Quick start

SchemaSleuth is in the design phase. The repository contains product and architecture documentation, but no database adapter, executable package, or runnable test command.

To explore the project:

```bash
git clone https://github.com/denis991/SchemaSleuth.git
cd SchemaSleuth
```

| Command | What it does |
| --- | --- |
| `git clone` | Downloads the project documentation and repository structure. |
| `cd SchemaSleuth` | Opens the repository locally. |

No database engine or connection format is advertised as supported yet. The first implementation milestone will establish a read-only schema snapshot adapter and a deterministic structural diff.

## Risk analysis: evidence, not guarantees

A schema diff cannot prove that a migration is safe. It cannot fully predict runtime locks, table size, data distribution, application behavior, or every database-specific conversion.

SchemaSleuth must distinguish observed structural changes from risk heuristics. Every warning should explain its evidence and should not be presented as a guarantee that a migration will fail—or that it is safe.

## Develop

The proposed architecture separates database access from comparison and reporting:

| Component | Responsibility |
| --- | --- |
| Database adapters | Read schema metadata without modifying the database. |
| Schema model | Represent tables, columns, indexes, constraints, and relationships. |
| Normalizer | Produce stable snapshots while preserving engine-specific meaning. |
| Diff engine | Calculate added, removed, and modified objects. |
| Risk rules | Explain potentially destructive or incompatible changes. |
| Reporters | Render consistent Markdown and JSON output. |

Current repository layout:

```text
SchemaSleuth/
├── README.md
├── LICENSE
├── docs/
│   ├── images/
│   │   ├── schemasleuth-mark.svg
│   │   └── schemasleuth-workflow.svg
│   ├── README.md
│   ├── PRODUCT.md
│   ├── ARCHITECTURE.md
│   └── DEVELOPMENT.md
└── src/
    └── .gitkeep
```

Implementation modules will be added when their responsibilities and the first supported database engine are confirmed.

## Project boundaries

SchemaSleuth is a schema analysis and review tool. It does not execute migrations, replace database-specific query planners, or provide an automatic guarantee of deployment safety. Initial database-engine support is still to be selected.

## Documentation

- [Product brief and MVP](docs/PRODUCT.md)
- [Project roadmap](docs/ROADMAP.md)
- [Architecture proposal](docs/ARCHITECTURE.md)
- [Development guide](docs/DEVELOPMENT.md)
- [Documentation index](docs/README.md)

## Contributing

When reporting a problem or proposing a change, include the database engine, the schema objects involved, and a minimal reproducible example. Changes to normalization or risk rules should explain how they preserve engine-specific behavior and why the finding is justified.

## License

SchemaSleuth is released under the [MIT License](LICENSE).
