/** Normalizes skill/keyword arrays into clean string values. */
export function extractItemsAsCleanStrings(targetData) {
  if (!targetData) return [];
  const normalizedArray = Array.isArray(targetData) ? targetData : [targetData];
  return normalizedArray
    .map((item) => {
      if (!item) return "";
      return typeof item === "object" ? JSON.stringify(item) : String(item);
    })
    .filter((str) => str.trim() !== "");
}

/** Generates category-aware recruiter-style advice for a missing skill. */
export function generatePersonalizedSuggestion(skillName) {
  if (!skillName) return "";
  const cleanSkill = typeof skillName === "object" ? JSON.stringify(skillName) : String(skillName);
  const lowerSkill = cleanSkill.toLowerCase();

  if (lowerSkill.includes("aws") || lowerSkill.includes("cloud") || lowerSkill.includes("azure") || lowerSkill.includes("gcp") || lowerSkill.includes("devops")) {
    return `${cleanSkill} appears in the job requirements but is currently missing from your resume. Consider explicitly adding cloud deployment context, infrastructure setup, or DevOps automation highlights where ${cleanSkill} environments were managed.`;
  }
  if (lowerSkill.includes("docker") || lowerSkill.includes("kubernetes") || lowerSkill.includes("container")) {
    return `${cleanSkill} appears in the job description but is missing from your resume. Consider adding any containerization, architecture deployment, or continuous delivery pipelines where ${cleanSkill} was leveraged.`;
  }
  if (lowerSkill.includes("hibernate") || lowerSkill.includes("jpa") || lowerSkill.includes("orm") || lowerSkill.includes("sql") || lowerSkill.includes("database")) {
    return `${cleanSkill} is targeted by hiring managers for this position but was not found. We recommend adding details regarding database design, data persistence layers, or query optimizations where ${cleanSkill} schemas were built.`;
  }
  if (lowerSkill.includes("junit") || lowerSkill.includes("testing") || lowerSkill.includes("jest") || lowerSkill.includes("mocha") || lowerSkill.includes("selenium")) {
    return `${cleanSkill} is marked as a prerequisite skill. To improve formatting compatibility, list explicit test suite metrics, test coverage percentages, or validation suites utilizing ${cleanSkill} under your projects framework.`;
  }
  if (lowerSkill.includes("react") || lowerSkill.includes("angular") || lowerSkill.includes("vue") || lowerSkill.includes("javascript") || lowerSkill.includes("typescript")) {
    return `${cleanSkill} is explicitly stated in the job parameters. Ensure you document client-facing interfaces, component engineering, or state-management trees utilizing ${cleanSkill} inside your active core experience notes.`;
  }

  const clean = cleanSkill.trim();
  const idx = clean.length;
  const fallbacks = [
    `Integrate ${clean} organically within your professional skills inventory grid and link it to engineering experience accomplishments.`,
    `Feature ${clean} explicitly inside your technical project highlight descriptions to demonstrate practical application.`,
    `Reference ${clean} within your professional experience timeline to illustrate how you utilized it to achieve measurable business results.`,
    `Add ${clean} to your credentials, educational highlights, or dedicated framework section to verify competency.`
  ];
  return fallbacks[idx % fallbacks.length];
}
