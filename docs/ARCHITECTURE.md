# Architecture proposal

## Status

This is an initial architecture proposal, not a description of implemented modules. The design may change after a small technical spike, provided the product boundaries and safety requirements remain intact.

## Proposed baseline

- Language: TypeScript.
- Runtime: Node.js for the initial developer-tool implementation.
- Interfaces: begin with a focused CLI or library API; add a web interface only if it materially improves the core workflow.
- Validation: type checking, focused unit tests for new pure logic, and integration tests for external boundaries.
- Distribution: choose package and release conventions after the first working vertical slice.

## Component boundaries

- Introspection adapters: read schema metadata without modifying databases
- Schema model: represent tables, columns, indexes, constraints, and relationships
- Normalizer: produce stable comparable snapshots
- Diff engine: calculate structural changes
- Risk rules: explain likely destructive or compatibility-sensitive operations
- Reporters: render Markdown and JSON output

## Dependency direction

Keep domain logic independent of command-line parsing, filesystem access, network clients, and presentation. Adapters should translate external formats into explicit internal models. Report generation should consume normalized results rather than re-running probes or parsing inputs.

## Cross-cutting requirements

- Validate all untrusted input at system boundaries.
- Use bounded timeouts and resource limits for external or untrusted data.
- Avoid logging secrets, credentials, or unnecessary personal data.
- Make errors typed or otherwise machine-distinguishable.
- Keep output deterministic where possible and include timestamps/context where results are time-dependent.
- Document unsupported cases instead of silently guessing.

## Known technical risks

- Database engines differ in defaults, types, indexes, and constraint semantics; never silently erase those differences.
- A static diff cannot prove runtime safety or estimate every lock/data migration impact.
- Risk findings must explain their evidence and avoid presenting heuristics as certainty.

## Architecture decision process

Record significant decisions in this directory as short Architecture Decision Records (ADRs) when a decision affects public interfaces, supported formats, security boundaries, or compatibility. Each ADR should include context, decision, alternatives, and consequences.
