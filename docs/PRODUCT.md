# Product brief

## Summary

SchemaSleuth is a database schema analysis tool for comparing schema versions, explaining structural changes, and identifying migration risks before deployment.

## Problem

Schema changes can break deployed application versions, lock large tables, drop data, or create incompatible states during rolling deployments. A raw SQL diff rarely explains the operational risk.

## Intended users

- Backend engineers
- Database and platform engineers
- Teams using migration-based delivery

## MVP scope

The first usable release should deliver the following coherent workflow:

- Import schema snapshots from supported database engines
- Normalize schema objects into a comparable internal model
- Report added, removed, and modified objects
- Classify potentially destructive or incompatible changes
- Generate machine-readable and human-readable reports

## Explicit non-goals

- A database administration GUI
- A migration execution engine
- An automatic guarantee that a migration is safe
- A replacement for database-specific query planners

## Product principles

1. **Useful before impressive:** prioritize a complete, reliable workflow over a large feature list.
2. **Evidence-backed output:** show what was inspected and why a finding was produced.
3. **Safe defaults:** avoid destructive actions, unnecessary data collection, and surprising network behavior.
4. **Clear limitations:** distinguish verified results, heuristics, and items requiring human review.
5. **Reproducible behavior:** make the same inputs produce comparable outputs where practical.

## MVP acceptance criteria

- A new contributor can install and run the project using documented commands.
- The core workflow is demonstrated by at least one realistic example.
- Inputs are validated and errors are actionable.
- Output formats and compatibility limitations are documented.
- Automated checks cover new core behavior and critical edge cases.
- README claims match functionality that exists in the default branch.

## Release boundary

The MVP is not complete merely because the CLI or interface starts. It must complete the primary user workflow, report failures clearly, and include reproducible validation.

## Open decisions

- Confirm the first supported runtime and minimum version.
- Select libraries only after comparing maintenance, license, security, and capability.
- Define the first supported input/output contract.
- Establish compatibility guarantees before publishing a stable release.
