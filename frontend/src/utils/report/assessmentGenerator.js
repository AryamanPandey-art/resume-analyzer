export function generateAssessment({
    result,
    targetAtsScore,
    targetMatchScore,
    targetStrength,
    parsedSkillsFound,
    parsedSkillsMissing,
  }) {
    const assessment = [];
    assessment.push("AI RECRUITER ASSESSMENT");
assessment.push("");

assessment.push("Overall Evaluation:");
assessment.push("");

if (targetAtsScore >= 85) {
  assessment.push(
    "This resume demonstrates excellent internship readiness with strong ATS compatibility, relevant projects, and a competitive technical skill set."
  );
} else if (targetAtsScore >= 70) {
  assessment.push(
    "This resume demonstrates good internship readiness with relevant technical experience and solid ATS optimization. A few targeted improvements could significantly increase interview chances."
  );
} else {
  assessment.push(
    "This resume has a good foundation but requires additional optimization before it becomes highly competitive for ATS screening."
  );
}

assessment.push("");
assessment.push("Key Strengths:");

if (parsedSkillsFound.length > 0) {
  parsedSkillsFound.slice(0, 4).forEach(skill => {
    assessment.push(`- ${skill}`);
  });
} else {
  assessment.push("- Technical skills detected");
}

assessment.push("");
assessment.push("Recommended Improvements:");

if (parsedSkillsMissing.length > 0) {
  parsedSkillsMissing.slice(0, 4).forEach(skill => {
    assessment.push(`- Add ${skill} experience`);
  });
} else {
  assessment.push("- Continue expanding project portfolio");
}

assessment.push("");
assessment.push("Interview Recommendation:");

if (targetAtsScore >= 80) {
  assessment.push("Recommended for Technical Interviews.");
} else if (targetAtsScore >= 65) {
  assessment.push("Recommended after implementing the suggested improvements.");
} else {
  assessment.push("Needs additional resume optimization before applying.");
}



    return assessment;
  }
