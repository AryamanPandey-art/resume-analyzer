import React, { useState } from "react";
import axios from "axios";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";
import PremiumFileDropzone from "./PremiumFileDropzone";

const RECOMMENDATION_THEMES = {
  "Strong Hire": { color: "#10B981", bg: "#10B98115", desc: "Outstanding candidate with complete technology match." },
  "Hire": { color: "#3B82F6", bg: "#3B82F615", desc: "Strong candidate matching core parameters with minor gaps." },
  "Consider": { color: "#F59E0B", bg: "#F59E0B15", desc: "Candidate matches basic constraints, but requires technical screening." },
  "Needs Improvement": { color: "#EF4444", bg: "#EF444415", desc: "Candidate lacks core requirements or exhibits poor resume layout." },
  "Reject": { color: "#6B7280", bg: "#6B728015", desc: "Incompatible application with critical framework gaps." }
};

export default function RecruiterInsightsView() {
  const [file, setFile] = useState(null);
  const [jdFile, setJdFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [jdLoading, setJdLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleJdUpload = async (uploadedFile) => {
    if (!uploadedFile) return;
    setJdFile(uploadedFile);
    setJdLoading(true);
    setErrorMessage("");
    try {
      const formData = new FormData();
      formData.append("file", uploadedFile);
      const res = await axios.post("/api/resume/upload-job", formData);
      const extractedText = res.data?.jobDescription || res.data;
      if (!extractedText || extractedText.trim().length < 20) {
        setErrorMessage("Could not extract enough text from the JD PDF.");
      } else {
        setJobDescription(extractedText);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to extract text from JD PDF.");
    } finally {
      setJdLoading(false);
    }
  };

  const handleRemoveJdFile = () => {
    setJdFile(null);
    setJobDescription("");
  };

  const handleFetchInsights = async () => {
    if (!file) {
      alert("Please select a candidate resume PDF first.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription);
      }

      const response = await axios.post("/api/v2/resume/recruiter-insights", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setInsights(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to compile recruiter insights.");
    } finally {
      setLoading(false);
    }
  };

  const renderRadarChart = () => {
    if (!insights?.interviewReadiness) return null;
    const ir = insights.interviewReadiness;
    const data = [
      { subject: "Technical", score: ir.technicalReadiness },
      { subject: "DSA", score: ir.dsaReadiness },
      { subject: "Backend", score: ir.backendReadiness },
      { subject: "Frontend", score: ir.frontendReadiness },
      { subject: "System Design", score: ir.systemDesignReadiness },
      { subject: "Communication", score: ir.communicationReadiness }
    ];

    return (
      <ResponsiveContainer width="100%" height={250}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#2D3748" />
          <PolarAngleAxis dataKey="subject" stroke="#A0AEC0" style={{ fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4A5568" style={{ fontSize: 9 }} />
          <Radar name="Readiness" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.4} />
          <Tooltip contentStyle={{ backgroundColor: "#1A202C", borderColor: "#4A5568", color: "#FFF" }} />
        </RadarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="recruiter-insights-root">
      <div className="section-title-wrapper">
        <h2>🧠 Recruiter Talent Intelligence</h2>
        <p className="subtitle-text">LLM-reasoned recruiter feedback calibrated by deterministic ATS guardrails</p>
      </div>

      {!insights ? (
        <div className="card score-card stagger-enter" style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>

          {errorMessage && (
            <div style={{ padding: "14px 18px", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "10px", color: "#F87171", fontSize: "14px", display: "flex", alignItems: "center", gap: "10px" }}>
              <span>{errorMessage}</span>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
            <div>
              <PremiumFileDropzone
                title="Candidate Resume"
                subtitle="Upload candidate PDF to analyze"
                accept=".pdf"
                multiple={false}
                onUpload={(f) => setFile(f)}
                files={file}
                onRemove={() => setFile(null)}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <PremiumFileDropzone
                title="Target Job Description"
                subtitle="Upload JD PDF to extract text"
                accept=".pdf"
                multiple={false}
                onUpload={handleJdUpload}
                files={jdFile}
                onRemove={handleRemoveJdFile}
                isProcessing={jdLoading}
              />
              <div style={{ textAlign: "center", color: "#94A3B8", fontSize: "12px", margin: "8px 0" }}>OR PASTE TEXT</div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste requirements, stack directives, and certifications here..."
                className="text-area-input"
                rows={4}
                style={{
                  width: "100%",
                  backgroundColor: "rgba(30, 41, 59, 0.4)",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                  padding: "14px",
                  color: "#F8FAFC",
                  fontSize: "14px",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "inherit",
                  boxSizing: "border-box"
                }}
              />
            </div>
          </div>

          <button
            onClick={handleFetchInsights}
            disabled={loading || !file}
            className={`main-process-button ${file && !loading ? "hover-lift" : ""}`}
            style={{
              width: "100%",
              marginTop: "8px",
              padding: "16px",
              background: file && !loading ? "linear-gradient(90deg, #3B82F6, #2563EB)" : "rgba(30, 41, 59, 0.8)",
              opacity: file && !loading ? 1 : 0.7,
              border: "none",
              color: file && !loading ? "#fff" : "#64748B",
              boxShadow: file && !loading ? "0 4px 14px rgba(59, 130, 246, 0.3)" : "none",
            }}
          >
            {loading ? "🔄 Compiling Recruiter Evaluation..." : "🧠 Analyze Recruiter Intelligence"}
          </button>
        </div>
      ) : (
        <div className="insights-container fade-in-component" style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "20px" }}>

          {/* Main Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <button onClick={() => setInsights(null)} className="action-toggle-btn secondary-btn" style={{ width: "fit-content" }}>
              ⬅️ Evaluate New Candidate
            </button>

            {/* Recruiter Exec Summary */}
            <div className="card">
              <h3 style={{ color: "var(--color-primary)", marginBottom: "10px" }}>📝 Executive Recruiter Summary</h3>
              <p style={{ lineHeight: "1.6", color: "#CBD5E1", fontSize: "14px" }}>{insights.executiveRecruiterSummary}</p>
            </div>

            {/* Technical Skills Assessment */}
            <div className="card">
              <h3 style={{ color: "#10B981", marginBottom: "10px" }}>💻 Technical Skills Assessment</h3>
              <p style={{ lineHeight: "1.6", color: "#CBD5E1", fontSize: "14px" }}>{insights.technicalSkillsAssessment}</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "14px" }}>
                <div>
                  <h4 style={{ color: "#34D399", fontSize: "12px", marginBottom: "4px" }}>✅ Candidate Strengths</h4>
                  <ul style={{ paddingLeft: "16px", margin: 0, fontSize: "12px", color: "#A0AEC0" }}>
                    {insights.candidateStrengths.map((str, i) => (
                      <li key={i}>{str}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 style={{ color: "#F87171", fontSize: "12px", marginBottom: "4px" }}>❌ Candidate Weaknesses</h4>
                  <ul style={{ paddingLeft: "16px", margin: 0, fontSize: "12px", color: "#A0AEC0" }}>
                    {insights.candidateWeaknesses.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Simulated ATS Improvement */}
            <div className="card">
              <h3 style={{ color: "#FBBF24", marginBottom: "10px" }}>🔮 Simulated ATS Performance Impact</h3>
              <p style={{ fontSize: "12px", color: "#A0AEC0", marginBottom: "12px" }}>
                Deterministic score progression when target competencies and structural gaps are resolved:
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {insights.atsImprovementSimulator && Object.entries(insights.atsImprovementSimulator).map(([key, val]) => {
                  const currentAts = insights.atsImprovementSimulator["Current ATS"] || val;
                  const isBaseline = key === "Current ATS";
                  const gain = Math.round((val - currentAts) * 10) / 10;

                  return (
                    <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: isBaseline ? "rgba(59, 130, 246, 0.12)" : "rgba(30, 41, 59, 0.6)", border: isBaseline ? "1px solid rgba(59, 130, 246, 0.3)" : "1px solid rgba(255, 255, 255, 0.05)", padding: "10px 14px", borderRadius: "8px", fontSize: "13px" }}>
                      <span style={{ color: isBaseline ? "#60A5FA" : "#E2E8F0", fontWeight: isBaseline ? "600" : "normal" }}>{key}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontWeight: "bold", color: isBaseline ? "#60A5FA" : "#34D399", fontSize: "14px" }}>{val}%</span>
                        {!isBaseline && gain > 0 && (
                          <span style={{ fontSize: "11px", background: "rgba(52, 211, 153, 0.15)", color: "#34D399", padding: "2px 6px", borderRadius: "10px", fontWeight: "600" }}>
                            +{gain}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeframe Roadmap */}
            <div className="card">
              <h3 style={{ color: "#8B5CF6", marginBottom: "12px" }}>📅 Priority Career Roadmap</h3>

              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {insights.careerRoadmap.next2Weeks?.length > 0 && (
                  <div>
                    <h4 style={{ color: "#E2E8F0", fontSize: "13px", marginBottom: "6px" }}>🔥 Short-term Goals (Next 2 Weeks)</h4>
                    {insights.careerRoadmap.next2Weeks.map((item, idx) => (
                      <div key={idx} style={{ background: "rgba(139, 92, 246, 0.1)", borderLeft: "4px solid #8B5CF6", padding: "8px 12px", borderRadius: "0 4px 4px 0", fontSize: "13px", marginBottom: "6px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold" }}>
                          <span>{item.suggestion}</span>
                          <span style={{ color: "#10B981" }}>+{item.estimatedAtsGain} ATS</span>
                        </div>
                        <p style={{ margin: "4px 0 0 0", fontSize: "11px", color: "#9CA3AF" }}>
                          Impact: {item.expectedCareerImpact} ({item.difficulty} difficulty)
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {/* Fallback description if roadmap is empty */}
                {(!insights.careerRoadmap.next2Weeks || insights.careerRoadmap.next2Weeks.length === 0) && (
                  <p style={{ color: "#4A5568", fontSize: "12px" }}>Candidate profile does not require short-term technical adjustments.</p>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Hiring Decision card */}
            <div className="card" style={{ textAlign: "center", background: RECOMMENDATION_THEMES[insights.hiringRecommendation.verdict]?.bg || "#1F2937" }}>
              <h3 style={{ fontSize: "12px", textTransform: "uppercase", color: "#A0AEC0", marginBottom: "6px" }}>Hiring Verdict</h3>
              <span style={{ fontSize: "24px", fontWeight: "bold", color: RECOMMENDATION_THEMES[insights.hiringRecommendation.verdict]?.color || "#FFF" }}>
                {insights.hiringRecommendation.verdict}
              </span>
              <p style={{ fontSize: "12px", color: "#CBD5E1", marginTop: "12px", lineHeight: "1.4" }}>
                {insights.hiringRecommendation.reasoning}
              </p>
            </div>

            {/* Quality badge card */}
            <div className="card" style={{ textAlign: "center" }}>
              <h3 style={{ fontSize: "12px", textTransform: "uppercase", color: "#A0AEC0", marginBottom: "4px" }}>Resume Quality</h3>
              <span style={{ fontSize: "20px", fontWeight: "bold", color: "#3B82F6" }}>
                {insights.overallResumeQuality}
              </span>
            </div>

            {/* Readiness Radar */}
            <div className="card">
              <h3 style={{ marginBottom: "12px" }}>🎯 Domain Readiness</h3>
              {renderRadarChart()}
              <div style={{ textAlign: "center", marginTop: "10px" }}>
                <span style={{ fontSize: "28px", fontWeight: "bold", color: "#FFF" }}>
                  {insights.interviewReadiness.overallInterviewReadinessScore}%
                </span>
                <span style={{ fontSize: "12px", color: "#A0AEC0", display: "block" }}>Overall Readiness</span>
              </div>
            </div>

            {/* Missing Sections Checklist */}
            <div className="card">
              <h3 style={{ color: "#EC4899", marginBottom: "10px" }}>📁 Suggested Sections</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {insights.suggestedResumeSections.map((sec, i) => (
                  <span key={i} className="badge" style={{ background: "#EC489915", color: "#EC4899", fontSize: "11px" }}>
                    + {sec}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
