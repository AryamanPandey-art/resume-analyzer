import React, { useState } from "react";
import axios from "axios";
import { CheckCircle2, AlertTriangle, ArrowRight, Sparkles, Layers } from "lucide-react";
import PremiumFileDropzone from "./PremiumFileDropzone";

export default function ExplainableAts() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [jdFile, setJdFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jdLoading, setJdLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleCalculateAts = async () => {
    if (!file) {
      setErrorMessage("Please select a candidate resume PDF.");
      return;
    }
    if (!jobDescription.trim()) {
      setErrorMessage("Please provide a target job description.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    try {
      // 1. Parse the resume first
      const parseForm = new FormData();
      parseForm.append("file", file);
      const parseRes = await axios.post("/api/v2/resume/parse", parseForm, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const parsedResume = parseRes.data;

      // 2. Call explain endpoint with parsed DTO
      const explainRes = await axios.post(
        `/api/v2/resume/explain?jobDescription=${encodeURIComponent(jobDescription.trim())}`,
        parsedResume
      );

      setReport(explainRes.data);
    } catch (error) {
      console.error(error);
      const backendMsg = error.response?.data?.message || error.response?.data || error.message;
      setErrorMessage(typeof backendMsg === "string" ? backendMsg : "Failed to calculate explainable ATS score.");
    } finally {
      setLoading(false);
    }
  };

  const handleJdUpload = async (uploadedFile) => {
    if (!uploadedFile) return;
    setJdFile(uploadedFile);
    setJdLoading(true);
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

  const getPriorityColor = (priority) => {
    if (priority && priority.toLowerCase() === "high") return "#EF4444";
    if (priority && priority.toLowerCase() === "medium") return "#F59E0B";
    return "#3B82F6";
  };

  const isFormValid = !!file && jobDescription.trim().length > 10;

  return (
    <div className="explainable-ats-root" style={{ width: "100%", maxWidth: "1200px", margin: "0 auto" }}>
      <div className="section-title-wrapper" style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "28px", fontWeight: "bold", display: "flex", alignItems: "center", gap: "10px", color: "#F8FAFC" }}>
          <Layers color="#60A5FA" size={28} /> Explainable ATS Audit Engine
        </h2>
        <p className="subtitle-text" style={{ color: "#94A3B8", fontSize: "15px", marginTop: "6px" }}>
          Transparent, rule-based point breakdown measuring candidate alignment against role specifications.
        </p>
      </div>

      {!report ? (
        <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

          {errorMessage && (
            <div style={{ padding: "14px 18px", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "10px", color: "#F87171", fontSize: "14px", display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertTriangle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Cards Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(480px, 1fr))", gap: "24px" }}>

            {/* CARD 1: Candidate Resume */}
            <div className="score-card stagger-enter" style={{ padding: "28px", display: "flex", flexDirection: "column" }}>
              <PremiumFileDropzone
                title="Candidate Resume"
                subtitle="Upload the PDF document you wish to evaluate"
                accept=".pdf"
                multiple={false}
                onUpload={(f) => setFile(f)}
                files={file}
                onRemove={() => setFile(null)}
              />
            </div>

            {/* CARD 2: Target Job Description */}
            <div className="score-card stagger-enter" style={{ padding: "28px", display: "flex", flexDirection: "column" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#F1F5F9", display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                <Sparkles size={20} color="#A78BFA" /> Target Job Description
              </h3>

              <PremiumFileDropzone
                subtitle="Upload JD PDF to auto-extract text"
                accept=".pdf"
                multiple={false}
                onUpload={handleJdUpload}
                files={jdFile}
                onRemove={handleRemoveJdFile}
                isProcessing={jdLoading}
              />

              <div style={{ textAlign: "center", color: "#94A3B8", fontSize: "12px", margin: "8px 0" }}>
                OR PASTE TEXT
              </div>

              <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste role requirements, experience constraints, required tech stack, and qualifications..."
                  style={{
                    flex: 1,
                    minHeight: "120px",
                    backgroundColor: "rgba(30, 41, 59, 0.4)",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    padding: "14px",
                    color: "#F8FAFC",
                    fontSize: "14px",
                    outline: "none",
                    resize: "vertical",
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                    transition: "border-color 0.2s ease"
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#60A5FA"}
                  onBlur={(e) => e.target.style.borderColor = "#334155"}
                />
                <div style={{ textAlign: "right", fontSize: "12px", color: "#64748B", marginTop: "6px" }}>
                  {jobDescription.trim() ? `${jobDescription.trim().split(/\s+/).length} words | ${jobDescription.length} characters` : "0 words"}
                </div>
              </div>
            </div>

          </div>

          {/* Workflow Step Bar & Primary Action */}
          <div className="score-card stagger-enter" style={{ padding: "24px 32px", display: "flex", flexDirection: "column", gap: "20px" }}>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "24px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", opacity: file ? 1 : 0.4, transition: "opacity 0.3s ease" }}>
                <CheckCircle2 size={18} color={file ? "#34D399" : "#64748B"} />
                <span style={{ fontSize: "14px", fontWeight: "600", color: file ? "#F8FAFC" : "#64748B" }}>
                  Resume Selected {file ? "✓" : ""}
                </span>
              </div>

              <ArrowRight size={16} color="#475569" />

              <div style={{ display: "flex", alignItems: "center", gap: "8px", opacity: jobDescription.trim() ? 1 : 0.4, transition: "opacity 0.3s ease" }}>
                <CheckCircle2 size={18} color={jobDescription.trim() ? "#34D399" : "#64748B"} />
                <span style={{ fontSize: "14px", fontWeight: "600", color: jobDescription.trim() ? "#F8FAFC" : "#64748B" }}>
                  Job Description Provided {jobDescription.trim() ? "✓" : ""}
                </span>
              </div>

              <ArrowRight size={16} color="#475569" />

              <div style={{ display: "flex", alignItems: "center", gap: "8px", opacity: isFormValid ? 1 : 0.4, transition: "opacity 0.3s ease" }}>
                <Sparkles size={18} color={isFormValid ? "#60A5FA" : "#64748B"} />
                <span style={{ fontSize: "14px", fontWeight: "600", color: isFormValid ? "#60A5FA" : "#64748B" }}>
                  Ready
                </span>
              </div>
            </div>

            <button
              onClick={handleCalculateAts}
              disabled={!isFormValid || loading}
              className={`main-process-button ${isFormValid && !loading ? "hover-lift" : ""}`}
              style={{
                width: "100%",
                background: isFormValid && !loading ? "linear-gradient(90deg, #3B82F6, #2563EB)" : "rgba(30, 41, 59, 0.8)",
                color: isFormValid && !loading ? "#FFFFFF" : "#64748B",
                opacity: isFormValid && !loading ? 1 : 0.7,
                boxShadow: isFormValid && !loading ? "0 4px 14px rgba(59, 130, 246, 0.3)" : "none",
              }}
            >
              {loading ? "🔄 Auditing Scoring Weights..." : "🔍 Run ATS Scoring Audit"}
            </button>
          </div>

        </div>
      ) : (
        <div className="report-container fade-in-component">
          <button
            onClick={() => setReport(null)}
            className="action-toggle-btn secondary-btn"
            style={{ marginBottom: "20px" }}
          >
            ⬅️ Score Another Candidate
          </button>

          {/* Core Score Banner */}
          <div className="score-summary-banner score-card stagger-enter" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderLeft: "6px solid #3B82F6", padding: "28px" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <h3 style={{ fontSize: "20px", color: "#F8FAFC", margin: 0 }}>
                  ATS Audit Assessment {report.candidateName ? `— ${report.candidateName}` : ""}
                </h3>
                {report.strength && (
                  <span className="badge" style={{
                    backgroundColor: report.finalScore >= 80 ? "rgba(16, 185, 129, 0.2)" : report.finalScore >= 60 ? "rgba(245, 158, 11, 0.2)" : "rgba(239, 68, 68, 0.2)",
                    color: report.finalScore >= 80 ? "#34D399" : report.finalScore >= 60 ? "#FBBF24" : "#F87171",
                    padding: "3px 10px",
                    borderRadius: "12px",
                    fontSize: "12px",
                    fontWeight: "600"
                  }}>
                    {report.strength}
                  </span>
                )}
              </div>
              <p style={{ color: "#94A3B8", fontSize: "14px", margin: 0 }}>
                {report.overallRecruiterSummary || "Computed across all configured scoring criteria"}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ fontSize: "42px", fontWeight: "bold", color: report.finalScore >= 80 ? "#34D399" : report.finalScore >= 60 ? "#60A5FA" : "#F87171" }}>
                {typeof report.finalScore === "number" ? report.finalScore : "N/A"}
              </span>
              <span style={{ fontSize: "18px", color: "#94A3B8" }}> / 100</span>
              {report.estimatedMaxScore && report.estimatedMaxScore > report.finalScore && (
                <div style={{ fontSize: "12px", color: "#34D399", marginTop: "4px" }}>
                  Potential: up to {report.estimatedMaxScore}%
                </div>
              )}
            </div>
          </div>

          {/* Overall Strengths & Weaknesses quick tags */}
          {((report.overallStrengths && report.overallStrengths.length > 0) || (report.overallWeaknesses && report.overallWeaknesses.length > 0)) && (
            <div className="score-card stagger-enter" style={{ marginTop: "20px", padding: "20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {report.overallStrengths && report.overallStrengths.length > 0 && (
                <div>
                  <h4 style={{ color: "#34D399", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>🌟 Key Identified Strengths</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {report.overallStrengths.map((str, i) => (
                      <span key={i} style={{ background: "rgba(52, 211, 153, 0.12)", color: "#34D399", border: "1px solid rgba(52, 211, 153, 0.25)", padding: "4px 10px", borderRadius: "8px", fontSize: "12px" }}>
                        ✓ {str}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {report.overallWeaknesses && report.overallWeaknesses.length > 0 && (
                <div>
                  <h4 style={{ color: "#F87171", fontSize: "13px", fontWeight: "600", marginBottom: "8px" }}>⚠️ Primary ATS Gaps</h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {report.overallWeaknesses.map((wk, i) => (
                      <span key={i} style={{ background: "rgba(239, 68, 68, 0.12)", color: "#F87171", border: "1px solid rgba(239, 68, 68, 0.25)", padding: "4px 10px", borderRadius: "8px", fontSize: "12px" }}>
                        ✕ {wk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Category Breakdown */}
          <div style={{ marginTop: "24px" }}>
            <h3 className="stagger-enter" style={{ marginBottom: "16px", fontSize: "18px", color: "#F1F5F9" }}>📊 Scoring Category Breakdown</h3>
            <div className="category-list" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {Object.entries(report.categories || {}).map(([catName, catDetail], index) => {
                const score = typeof catDetail?.score === "number" ? catDetail.score : 0;
                const maxScore = catDetail?.maxScore || 100;
                const percentage = maxScore > 0 ? Math.min(100, Math.max(0, (score / maxScore) * 100)) : 0;
                const positiveFindings = Array.isArray(catDetail?.positiveFindings) ? catDetail.positiveFindings : [];
                const negativeFindings = Array.isArray(catDetail?.negativeFindings) ? catDetail.negativeFindings : [];

                return (
                  <div key={catName} className="category-detail-card score-card stagger-enter" style={{ padding: "20px", animationDelay: `${(index + 2) * 0.1}s` }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", marginBottom: "10px", color: "#E2E8F0", fontSize: "15px" }}>
                      <span>{catName}</span>
                      <span>{score} / {maxScore} (w: {catDetail?.weight || 0}%)</span>
                    </div>

                    <div style={{ height: "8px", backgroundColor: "rgba(15, 23, 42, 0.8)", borderRadius: "4px", overflow: "hidden", marginBottom: "16px" }}>
                      <div style={{ height: "100%", width: `${percentage}%`, background: percentage >= 80 ? "linear-gradient(90deg, #10B981, #34D399)" : percentage >= 50 ? "linear-gradient(90deg, #3B82F6, #60A5FA)" : "linear-gradient(90deg, #EF4444, #F87171)", borderRadius: "4px", transition: "width 1s cubic-bezier(0.4, 0, 0.2, 1)" }} />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                      <div>
                        <h4 style={{ color: "#34D399", fontSize: "13px", marginBottom: "6px", fontWeight: "600" }}>✅ Strengths (Point Additions)</h4>
                        <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "#CBD5E1", lineHeight: 1.5 }}>
                          {positiveFindings.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                          {positiveFindings.length === 0 && <li style={{ listStyleType: "none", color: "#64748B" }}>No specific strengths highlighted</li>}
                        </ul>
                      </div>
                      <div>
                        <h4 style={{ color: "#F87171", fontSize: "13px", marginBottom: "6px", fontWeight: "600" }}>❌ Penalties (Points Deducted)</h4>
                        <ul style={{ paddingLeft: "18px", margin: 0, fontSize: "13px", color: "#CBD5E1", lineHeight: 1.5 }}>
                          {negativeFindings.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                          {negativeFindings.length === 0 && <li style={{ listStyleType: "none", color: "#64748B" }}>No deductions applied</li>}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actionable Improvement Checklist */}
          {report.topImprovements && report.topImprovements.length > 0 && (
            <div className="suggestions-card score-card stagger-enter" style={{ marginTop: "24px", padding: "24px" }}>
              <h3 style={{ color: "#FBBF24", marginBottom: "16px", fontSize: "18px", marginTop: 0 }}>🔧 Score Optimization Roadmap</h3>
              <div className="roadmap-list" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {report.topImprovements.map((imp, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "12px" }}>
                    <div>
                      <p style={{ fontWeight: "600", fontSize: "14px", color: "#F1F5F9", margin: "0 0 4px 0" }}>{imp.suggestion}</p>
                      <span className="badge" style={{ backgroundColor: getPriorityColor(imp.priority) + "20", color: getPriorityColor(imp.priority), display: "inline-block", padding: "2px 8px", borderRadius: "10px", fontSize: "11px", fontWeight: "600" }}>
                        {imp.priority} Priority
                      </span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "18px", fontWeight: "bold", color: "#34D399" }}>
                        +{imp.estimatedAtsGain}
                      </span>
                      <span style={{ fontSize: "11px", color: "#64748B", display: "block" }}>ATS Gain</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
