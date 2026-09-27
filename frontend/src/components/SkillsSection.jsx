import React from "react";

const SkillsSection = ({
  result,
  generatePersonalizedSuggestion
}) => {
  if (!result) return null;

  return (
    <>
      {/* Side-by-Side Flex Panels Framework */}
      <div className="forced-split-container">

        {/* Left Column: Resume Side */}
        <div className="forced-split-column">
          <h3 className="column-split-header">
            Your Resume Insights
          </h3>

          <div className="score-card layout-display-card">
            <h2>Detected Sections</h2>
            <div className="vertical-stack-badges">
              {(result.detectedSections || []).map((section, index) => (
                <div key={index} className="detected-section-row">
                  ✅ {section}
                </div>
              ))}
            </div>
          </div>

          <div className="score-card layout-display-card">
            <h2>Skills Found</h2>
            <div className="flex-pool-badges">
              {(result.skills || []).map((skill, index) => (
                <div key={index} className="pill-badge tech-success">
                  {skill}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Job Description Requirements Side */}
        <div className="forced-split-column">
          <h3 className="column-split-header">
            Job Requirements & Gaps
          </h3>

          <div className="score-card layout-display-card">
            <h2>Missing Skills</h2>
            <div className="flex-pool-badges">
              {Array.isArray(result.missingSkills) ? (
                result.missingSkills.map((skill, index) => (
                  <div key={index} className="pill-badge tech-danger">
                    ❌ {typeof skill === "object" ? JSON.stringify(skill) : skill}
                  </div>
                ))
              ) : result.missingSkills ? (
                <div className="pill-badge tech-danger">
                  ❌ {typeof result.missingSkills === "object" ? JSON.stringify(result.missingSkills) : result.missingSkills}
                </div>
              ) : null}
            </div>
          </div>

          <div className="score-card layout-display-card">
            <h2>Recommended Keywords To Add</h2>
            <div className="flex-pool-badges">
              {result.recommendedKeywords && result.recommendedKeywords.length > 0 ? (
                result.recommendedKeywords.map((keyword, index) => (
                  <div key={index} className="pill-badge tech-warning">
                    + {typeof keyword === "object" ? JSON.stringify(keyword) : keyword}
                  </div>
                ))
              ) : result.missingSkills && Array.isArray(result.missingSkills) && result.missingSkills.length > 0 ? (
                result.missingSkills.map((skill, index) => (
                  <div key={index} className="pill-badge tech-warning">
                    + {typeof skill === "object" ? JSON.stringify(skill) : skill}
                  </div>
                ))
              ) : (
                <p className="clean-empty-state">No keyword recommendations available</p>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* UPGRADE FEATURE: Refactored Recruiter-Style Personalized Action Roadmap */}
      <div className="score-card suggestions-section-card" style={{ marginTop: "24px" }}>
        <h2>Resume Improvement Roadmap</h2>
        {!result.missingSkills || (Array.isArray(result.missingSkills) && result.missingSkills.length === 0) ? (
          <p className="clean-empty-state">
            Excellent resume match. No major skill gaps detected.
          </p>
        ) : (
          <ul className="clean-bullet-list">
            {(Array.isArray(result.missingSkills) ? result.missingSkills : [result.missingSkills]).map((skill, index) => {
              if (!skill) return null;
              const itemMessage = generatePersonalizedSuggestion(skill);
              return (
                <li key={index} className="suggestion-item" style={{ lineHeight: "1.5", marginBottom: "10px" }}>
                  {itemMessage}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
};

export default SkillsSection;
