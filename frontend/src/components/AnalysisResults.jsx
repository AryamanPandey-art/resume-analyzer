import React, { memo } from "react";
import FormattingAnalysis from "./FormattingAnalysis";

const AnalysisResults = memo(({
  result,
  generatingPdf,
  handleDownloadAtsReportPdf,
  getBarColor,
  getStrengthColor,
  calculateAtsGrade,
  extractItemsAsCleanStrings
}) => {
  if (!result) return null;

  return (
    <>
      {/* Executive Download Action Panel Container */}
      <div className="center-action-wrapper" style={{ marginBottom: "28px" }}>
        <button
          onClick={handleDownloadAtsReportPdf}
          disabled={generatingPdf}
          className="main-process-button"
          style={{
            background: "linear-gradient(135deg, #23C4A8 0%, #0F766E 100%)",
            border: "none",
            padding: "14px 28px",
            fontSize: "1.05rem",
            letterSpacing: "0.03em"
          }}
        >
          {generatingPdf ? "Compiling Recruiter Document..." : "📄 Download ATS Audit Report"}
        </button>
      </div>

      <div className="hero-metrics-grid">
        <div className="score-card hero-metric-box">
          <h2>ATS Score</h2>
          <h1 className="metric-giant-text">{result.atsScore}%</h1>
          <div className="progress-container">
            <div
              className="progress-fill-node progress-fill-animated"
              style={{
                width: `${result.atsScore}%`,
                background: getBarColor(result.atsScore)
              }}
            />
          </div>
        </div>

        <div className="score-card hero-metric-box">
          <h2>Match Score</h2>
          <h1 className="metric-giant-text">{result.matchScore}%</h1>
          <div className="progress-container">
            <div
              className="progress-fill-node progress-fill-animated"
              style={{
                width: `${result.matchScore}%`,
                background: getBarColor(result.matchScore)
              }}
            />
          </div>
        </div>

        {/* UPGRADE FEATURE: ATS Dashboard Grade Component */}
        <div className="score-card hero-metric-box">
          <h2>ATS Grade</h2>
          <h1
            className="metric-giant-text layout-strength"
            style={{ color: calculateAtsGrade(result.atsScore).color }}
          >
            {calculateAtsGrade(result.atsScore).grade}
          </h1>
          <span style={{ fontSize: "0.85rem", opacity: 0.75 }}>Calculated Class Rank</span>
        </div>

        <div className="score-card hero-metric-box">
          <h2>Resume Strength</h2>
          <h1
            className="metric-giant-text layout-strength"
            style={{
              color: getStrengthColor(result.strength)
            }}
          >
            {result.strength}
          </h1>
        </div>
      </div>

      {/* UPGRADE FEATURE: Dynamic Match Score Explanation Panel Component */}
      <div className="score-card breakdown-section-card" style={{ marginBottom: "24px" }}>
        <h2>Why Your Match Score Is {result.matchScore || 0}%</h2>
        <div className="match-explanation-grid">
          <div>
            <h4 style={{ color: "var(--color-success)", marginBottom: "8px" }}>Matched Skills:</h4>
            <div className="flex-pool-badges">
              {extractItemsAsCleanStrings(result.skills).map((skill, index) => (
                <div key={index} className="pill-badge tech-success" style={{ margin: "3px" }}>
                  ✓ {skill}
                </div>
              ))}
              {extractItemsAsCleanStrings(result.skills).length === 0 && <span style={{ opacity: 0.6 }}>No core competencies matched.</span>}
            </div>
          </div>
          <div>
            <h4 style={{ color: "var(--color-error)", marginBottom: "8px" }}>Missing Skills:</h4>
            <div className="flex-pool-badges">
              {extractItemsAsCleanStrings(result.missingSkills).map((skill, index) => (
                <div key={index} className="pill-badge tech-danger" style={{ margin: "3px" }}>
                  ✗ {skill}
                </div>
              ))}
              {extractItemsAsCleanStrings(result.missingSkills).length === 0 && <span style={{ opacity: 0.6 }}>Zero critical core skill gaps.</span>}
            </div>
          </div>
        </div>
        <div style={{ borderTop: "1px solid #334155", marginTop: "16px", paddingTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "600", fontSize: "0.95rem" }}>Estimated Potential Improvement Factor:</span>
          <span style={{ color: "var(--color-success)", fontWeight: "bold", fontSize: "1.1rem" }}>
            +{extractItemsAsCleanStrings(result.missingSkills).length * (extractItemsAsCleanStrings(result.missingSkills).length > 0 ? Math.round(25 / extractItemsAsCleanStrings(result.missingSkills).length) : 0)}% if missing skills are addressed
          </span>
        </div>
      </div>

      <div className="score-card breakdown-section-card">
        <h2>ATS Breakdown</h2>
        <div className="breakdown-list-wrapper">
          {[
            { label: "Skills Match", score: result.skillsScore },
            { label: "Projects", score: result.projectsScore },
            { label: "Resume Sections", score: result.sectionsScore },
            { label: "Keywords", score: result.keywordsScore }
          ].map((item, index) => (
            <div key={index} className="breakdown-list-row">
              <div className="breakdown-meta-labels">
                <span>{item.label}</span>
                <span className="metric-bold-percentage">{item.score}%</span>
              </div>
              <div className="progress-container compact-track">
                <div
                  className="progress-fill-node progress-fill-animated"
                  style={{
                    width: `${item.score}%`,
                    background: getBarColor(item.score)
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* UPGRADE FEATURE: Detailed Formatting Analysis */}
      {result.formattingAnalysis && (
        <FormattingAnalysis formatting={result.formattingAnalysis} />
      )}
    </>
  );
});

export default AnalysisResults;
