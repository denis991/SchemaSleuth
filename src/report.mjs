function escapeCell(value) {
  return String(value ?? "—").replaceAll("|", "\\|").replaceAll("\r", " ").replaceAll("\n", " ");
}

export function toMarkdownReport(diff) {
  const lines = [
    "# SchemaSleuth structural diff",
    "",
    `- Engine: ${escapeCell(diff.engine)}`,
    `- Database: ${escapeCell(diff.database)}`,
    `- Changes: ${diff.summary.total} (${diff.summary.high} high, ${diff.summary.medium} medium, ${diff.summary.low} low)`,
    "",
    "| Risk | Change | Object |",
    "|---|---|---|"
  ];
  for (const change of diff.changes) lines.push(`| ${change.risk.toUpperCase()} | ${escapeCell(change.kind)} | ${escapeCell(change.object)} |`);
  if (diff.changes.length === 0) lines.push("| — | No structural changes | — |");
  lines.push("", "> Risk levels are static review hints, not a guarantee of migration safety.", "");
  return lines.join("\n");
}
