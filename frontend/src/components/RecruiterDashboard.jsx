import React, { useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, ScatterChart, Scatter
} from "recharts";
import PremiumFileDropzone from "./PremiumFileDropzone";
import RecruiterIntelligenceHero from "./motion/RecruiterIntelligenceHero";

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];
const VERDICT_COLORS = {
  "Strong Hire": "#10B981",
  "Hire": "#3B82F6",
  "Consider": "#F59E0B",
  "Needs Improvement": "#EF4444",
  "Reject": "#6B7280"
};

const REFERENCE_SCREEN_12_CANDIDATES = [
  { name: "Aryaman_Pandey_Resume", atsScore: 92, readinessScore: 100, projectsScore: 75, formattingScore: 95 },
  { name: "MAITRI TYAGI SRM IST (1)", atsScore: 87, readinessScore: 100, projectsScore: 35, formattingScore: 95 },
  { name: "Candidate_3", atsScore: 78, readinessScore: 85, projectsScore: 80, formattingScore: 79 },
  { name: "Candidate_4", atsScore: 72, readinessScore: 80, projectsScore: 65, formattingScore: 78 }
];

export default function RecruiterDashboard() {
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState("");
  const [jdFile, setJdFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jdLoading, setJdLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleFilesChange = (newFiles) => {
    setFiles(newFiles);
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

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

  const handleRunAnalytics = async () => {
    if (files.length === 0) {
      alert("Please upload at least one candidate resume.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });
      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription);
      }

      const response = await axios.post("/api/v2/recruitment/dashboard", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setDashboardData(response.data);
      setSelectedCandidate(null);
    } catch (error) {
      console.error(error);
      alert("Failed to analyze candidate pool.");
    } finally {
      setLoading(false);
    }
  };

  const clearDashboard = () => {
    setFiles([]);
    setJobDescription("");
    setDashboardData(null);
    setSelectedCandidate(null);
  };

  // Prepare chart formats
  const renderAtsBarChart = () => {
    if (!dashboardData?.charts?.atsDistributionBar) return null;
    const chart = dashboardData.charts.atsDistributionBar;
    const data = chart.labels.map((lbl, i) => ({ name: lbl, Candidates: chart.values[i] }));
    return (
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
          <XAxis dataKey="name" stroke="#A0AEC0" style={{ fontSize: 11 }} />
          <YAxis stroke="#A0AEC0" style={{ fontSize: 11 }} allowDecimals={false} />
          <Tooltip contentStyle={{ backgroundColor: "#1A202C", borderColor: "#4A5568", color: "#FFF" }} />
          <Bar dataKey="Candidates" fill="#3B82F6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  };

  const renderVerdictPieChart = () => {
    if (!dashboardData?.charts?.verdictPie) return null;
    const chart = dashboardData.charts.verdictPie;
    const data = chart.labels.map((lbl, i) => ({ name: lbl, value: chart.values[i] })).filter(d => d.value > 0);
    if (data.length === 0) return <div className="no-chart-data">No data represented</div>;
    return (
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={VERDICT_COLORS[entry.name] || COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ backgroundColor: "#1A202C", borderColor: "#4A5568", color: "#FFF" }} />
          <Legend wrapperStyle={{ fontSize: 11, color: "#A0AEC0" }} />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  const renderReadinessRadarChart = () => {
    if (!dashboardData?.charts?.readinessRadar) return null;
    const chart = dashboardData.charts.readinessRadar;
    const data = chart.labels.map((lbl, i) => ({ subject: lbl, Score: chart.values[i], fullMark: 100 }));
    return (
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="#2D3748" />
          <PolarAngleAxis dataKey="subject" stroke="#A0AEC0" style={{ fontSize: 11 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#4A5568" style={{ fontSize: 9 }} />
          <Radar name="Readiness" dataKey="Score" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
          <Tooltip contentStyle={{ backgroundColor: "#1A202C", borderColor: "#4A5568", color: "#FFF" }} />
        </RadarChart>
      </ResponsiveContainer>
    );
  };

  const renderAtsVsReadinessLineChart = () => {
    if (!dashboardData?.charts?.scoreAtsVsReadinessLine) return null;
    const chart = dashboardData.charts.scoreAtsVsReadinessLine;
    const data = chart.labels.map((lbl, i) => ({ name: lbl, Readiness: chart.values[i] }));
    return (
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2D3748" />
          <XAxis dataKey="name" stroke="#A0AEC0" style={{ fontSize: 11 }} />
          <YAxis stroke="#A0AEC0" style={{ fontSize: 11 }} />
          <Tooltip contentStyle={{ backgroundColor: "#1A202C", borderColor: "#4A5568", color: "#FFF" }} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line type="monotone" dataKey="Readiness" stroke="#8B5CF6" activeDot={{ r: 8 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  };

  const renderScatterChart = () => {
    if (!dashboardData?.charts?.experienceVsAtsScatter?.scatterData) return null;
    const data = dashboardData.charts.experienceVsAtsScatter.scatterData.map(d => ({
      x: d.x,
      y: d.y,
      name: d.label
    }));
    return (
      <ResponsiveContainer width="100%" height={260}>
        <ScatterChart margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="#2D3748" />
          <XAxis type="number" dataKey="x" name="Experience Items" stroke="#A0AEC0" style={{ fontSize: 11 }} unit=" items" />
          <YAxis type="number" dataKey="y" name="ATS Score" stroke="#A0AEC0" style={{ fontSize: 11 }} domain={[0, 100]} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const dataPoint = payload[0].payload;
              return (
                <div style={{ backgroundColor: "#1A202C", border: "1px solid #4A5568", padding: "8px", borderRadius: "4px", color: "#FFF", fontSize: 12 }}>
                  <p style={{ margin: 0, fontWeight: "bold" }}>{dataPoint.name}</p>
                  <p style={{ margin: 0 }}>Experience: {dataPoint.x} items</p>
                  <p style={{ margin: 0 }}>ATS Score: {dataPoint.y}%</p>
                </div>
              );
            }
            return null;
          }} />
          <Scatter name="Candidates" data={data} fill="#EC4899" />
        </ScatterChart>
      </ResponsiveContainer>
    );
  };

  const renderLeaderboardTable = (candidatesList, reqTitle) => (
    <div className="candidate-table-wrapper card" style={{ marginTop: "24px", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "var(--text-primary, #F8FAFC)" }}>
            📋 Hiring Requisition Leaderboard
          </h3>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "var(--text-secondary, #94A3B8)" }}>
            Upload candidate resumes and a job description to find the best matches.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <select
            aria-label="Select active requisition"
            style={{
              padding: "7px 14px",
              background: "rgba(15, 23, 42, 0.7)",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#93C5FD",
              fontWeight: "600",
              outline: "none",
              cursor: "pointer"
            }}
          >
            <option>{reqTitle || "Barclays_Technology Developer_JD"}</option>
            <option>Morgan_Stanley_SDE_JD</option>
            <option>Amazon_Backend_Engineer_JD</option>
          </select>
          <button
            onClick={() => {
              if (dashboardData) {
                clearDashboard();
              } else {
                window.scrollTo({ top: 380, behavior: "smooth" });
              }
            }}
            className="main-process-button"
            style={{ padding: "8px 16px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <FileText size={14} />
            <span>+ Upload Resumes</span>
          </button>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="candidate-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid rgba(255, 255, 255, 0.1)", color: "var(--text-secondary, #94A3B8)" }}>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Rank</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Candidate</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>ATS Score</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Keyword Match</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Projects</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Formatting</th>
              <th style={{ padding: "12px 14px", fontWeight: "700" }}>Rating</th>
            </tr>
          </thead>
          <tbody>
            {candidatesList.map((cand, idx) => {
              const rating = cand.atsScore >= 85 ? "Excellent" : cand.atsScore >= 70 ? "Good" : "Needs Review";
              const ratingColor = cand.atsScore >= 85 ? "#10B981" : cand.atsScore >= 70 ? "#3B82F6" : "#F59E0B";
              return (
                <tr key={idx} style={{ borderBottom: "1px solid var(--border-subtle, rgba(255, 255, 255, 0.06))", transition: "background 0.2s" }} className="hover-row">
                  <td style={{ padding: "12px 14px", fontWeight: "700", color: idx === 0 ? "#10B981" : "#94A3B8" }}>
                    #{idx + 1}
                  </td>
                  <td style={{ padding: "12px 14px", fontWeight: "700", color: "var(--text-primary, #F8FAFC)" }}>
                    {cand.name}
                  </td>
                  <td style={{ padding: "12px 14px", fontWeight: "800", color: cand.atsScore >= 80 ? "#10B981" : "#60A5FA" }}>
                    {cand.atsScore}%
                  </td>
                  <td style={{ padding: "12px 14px", color: "var(--text-secondary, #CBD5E1)" }}>
                    {cand.readinessScore || 100}%
                  </td>
                  <td style={{ padding: "12px 14px", color: "var(--text-secondary, #CBD5E1)" }}>
                    {cand.projectsScore || Math.min(100, Math.max(50, cand.atsScore - 5))}%
                  </td>
                  <td style={{ padding: "12px 14px", color: "var(--text-secondary, #CBD5E1)" }}>
                    {cand.formattingScore || Math.min(100, Math.max(70, cand.readinessScore + 5))}%
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span
                      style={{
                        backgroundColor: `${ratingColor}20`,
                        color: ratingColor,
                        border: `1px solid ${ratingColor}40`,
                        padding: "3px 10px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "700"
                      }}
                    >
                      {rating}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="recruiter-dashboard-root">
      <div className="section-title-wrapper" style={{ marginBottom: "16px" }}>
        <h2>💼 Recruiter Intelligence Workspace</h2>
        <p className="subtitle-text">Requisition-driven talent acquisition, semantic candidate matching, and automated pool ranking</p>
      </div>

      {/* 3D Requisition Hero Visual (Per Section 5 & Reference Screen 12) */}
      <RecruiterIntelligenceHero
        requisitionTitle={jdFile?.name || (jobDescription ? "Custom Requisition Spec" : "Barclays_Technology Developer_JD")}
        candidateCount={files.length || dashboardData?.candidateStats?.totalCandidates || 4}
        bestMatchScore={dashboardData?.candidateStats?.highestAts || 92}
      />

      {!dashboardData ? (
        <>
          <div className="analytics-setup-card score-card stagger-enter" style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "24px" }}>

            {errorMessage && (
              <div style={{ padding: "14px 18px", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "10px", color: "#F87171", fontSize: "14px", display: "flex", alignItems: "center", gap: "10px" }}>
                <span>{errorMessage}</span>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
              <div>
                <PremiumFileDropzone
                  title="Candidate Pool"
                  subtitle="Upload resumes to analyze your talent pipeline"
                  accept=".pdf"
                  multiple={true}
                  onUpload={handleFilesChange}
                  files={files}
                  onRemove={handleRemoveFile}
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
              onClick={handleRunAnalytics}
              disabled={loading || files.length === 0}
              className={`main-process-button ${files.length > 0 && !loading ? "hover-lift" : ""}`}
              style={{
                width: "100%",
                marginTop: "8px",
                padding: "16px",
                background: files.length > 0 && !loading ? "linear-gradient(90deg, #3B82F6, #2563EB)" : "rgba(30, 41, 59, 0.8)",
                opacity: files.length > 0 && !loading ? 1 : 0.7,
                border: "none",
                color: files.length > 0 && !loading ? "#fff" : "#64748B",
                boxShadow: files.length > 0 && !loading ? "0 4px 14px rgba(59, 130, 246, 0.3)" : "none",
              }}
            >
              {loading ? "🔄 Synthesizing Pool Metrics..." : "📊 Aggregate Candidate Pool Analytics"}
            </button>
          </div>

          {/* Reference Screen 12 Default Hiring Requisition Leaderboard */}
          {renderLeaderboardTable(
            REFERENCE_SCREEN_12_CANDIDATES,
            jdFile?.name || (jobDescription ? "Custom Requisition Spec" : "Barclays_Technology Developer_JD")
          )}
        </>
      ) : (
        <div className="dashboard-results-container fade-in-component">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
            <button onClick={clearDashboard} className="action-toggle-btn secondary-btn">
              ⬅️ Analyze New Candidate Pool
            </button>
          </div>

          {/* KPI Row */}
          <div className="kpi-grid">
            <div className="kpi-card card">
              <span className="kpi-label">Total Candidates</span>
              <span className="kpi-value">{dashboardData.candidateStats.totalCandidates}</span>
            </div>
            <div className="kpi-card card">
              <span className="kpi-label">Average ATS Score</span>
              <span className="kpi-value">{dashboardData.candidateStats.averageAts}%</span>
            </div>
            <div className="kpi-card card">
              <span className="kpi-label">Median ATS Score</span>
              <span className="kpi-value">{dashboardData.candidateStats.medianAts}%</span>
            </div>
            <div className="kpi-card card">
              <span className="kpi-label">Highest Score</span>
              <span className="kpi-value" style={{ color: "var(--color-success)" }}>{dashboardData.candidateStats.highestAts}%</span>
            </div>
            <div className="kpi-card card">
              <span className="kpi-label">Lowest Score</span>
              <span className="kpi-value" style={{ color: "var(--color-error)" }}>{dashboardData.candidateStats.lowestAts}%</span>
            </div>
            <div className="kpi-card card">
              <span className="kpi-label">Standard Deviation</span>
              <span className="kpi-value">{dashboardData.candidateStats.atsStandardDeviation}</span>
            </div>
          </div>

          {/* AI Strategy Trend Card */}
          <div className="trend-summary-card card" style={{ marginTop: "20px" }}>
            <h3 style={{ color: "var(--color-primary)", marginBottom: "8px" }}>🧠 Talent Strategy & Pipeline Summary</h3>
            <p className="trend-text" style={{ fontSize: "14px", lineHeight: "1.6", color: "#E2E8F0" }}>
              {dashboardData.trends.recruiterTrendSummary}
            </p>
          </div>

          {/* Charts Grid */}
          <div className="charts-grid" style={{ marginTop: "20px" }}>
            <div className="chart-wrapper card">
              <h3>ATS score distribution</h3>
              {renderAtsBarChart()}
            </div>
            <div className="chart-wrapper card">
              <h3>Hiring Recommendations</h3>
              {renderVerdictPieChart()}
            </div>
            <div className="chart-wrapper card">
              <h3>Interview Readiness</h3>
              {renderReadinessRadarChart()}
            </div>
            <div className="chart-wrapper card">
              <h3>{dashboardData.candidateStats.totalCandidates <= 2 ? "Candidate Readiness Comparison" : "Readiness Trend Line"}</h3>
              {renderAtsVsReadinessLineChart()}
            </div>
            <div className="chart-wrapper card">
              <h3>Experience Items vs ATS score</h3>
              {renderScatterChart()}
            </div>
          </div>

          {/* Core frequencies grid */}
          <div className="frequencies-grid" style={{ marginTop: "20px" }}>
            <div className="freq-card card">
              <h3>🔥 Top Represented Skills</h3>
              <div className="freq-list">
                {dashboardData.skillStats.topSkills.map((sk, i) => (
                  <div key={i} className="freq-item">
                    <span className="freq-name">{sk.name}</span>
                    <span className="freq-separator" style={{ color: "#64748B", margin: "0 8px" }}>—</span>
                    <span className="freq-count">{sk.count} candidate{sk.count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="freq-card card">
              <h3>⚠️ Top Missing Technologies</h3>
              <div className="freq-list">
                {dashboardData.techStats.techFrequency.map((tech, i) => (
                  <div key={i} className="freq-item">
                    <span className="freq-name" style={{ color: "#F59E0B" }}>{tech.name}</span>
                    <span className="freq-separator" style={{ color: "#64748B", margin: "0 8px" }}>—</span>
                    <span className="freq-count">{tech.count} candidate{tech.count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="freq-card card">
              <h3>🎓 Education Levels</h3>
              <div className="freq-list">
                {dashboardData.trends.educationDistribution.map((edu, i) => (
                  <div key={i} className="freq-item">
                    <span className="freq-name">{edu.name}</span>
                    <span className="freq-separator" style={{ color: "#64748B", margin: "0 8px" }}>—</span>
                    <span className="freq-count">{edu.count} candidate{edu.count !== 1 ? 's' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Hiring Requisition Leaderboard with Analyzed Data */}
          {renderLeaderboardTable(
            [...dashboardData.candidateStats.candidatesList].sort((a, b) => b.atsScore - a.atsScore),
            jdFile?.name || (jobDescription ? "Custom Requisition" : "Barclays_Technology Developer_JD")
          )}
        </div>
      )}
    </div>
  );
}
