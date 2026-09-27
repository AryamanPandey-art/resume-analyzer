/** Maps an ATS score to a letter grade and display color. */
export function calculateAtsGrade(score) {
  const targetScore = score || 0;
  if (targetScore >= 90) return { grade: "A+", color: "var(--color-success)" };
  if (targetScore >= 80) return { grade: "A", color: "var(--color-success)" };
  if (targetScore >= 70) return { grade: "B", color: "var(--color-primary)" };
  if (targetScore >= 60) return { grade: "C", color: "var(--color-warning)" };
  return { grade: "D", color: "var(--color-error)" };
}
