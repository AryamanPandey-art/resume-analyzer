import React, { useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, ScatterChart, Scatter
} from "recharts";
import PremiumFileDropzone from "./PremiumFileDropzone";

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];
const VERDICT_COLORS = {
  "Strong Hire": "#10B981",
  "Hire": "#3B82F6",
  "Consider": "#F59E0B",
  "Needs Improvement": "#EF4444",
  "Reject": "#6B7280"
};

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

  return (
    <div className="recruiter-dashboard-root">
      <div className="section-title-wrapper">
        <h2>📊 Enterprise Recruitment Analytics</h2>
        <p className="subtitle-text">Aggregated intelligence across candidate pipelines with deterministic charting</p>
      </div>

      {!dashboardData ? (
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

          {/* Candidate Table */}
          <div className="candidate-table-wrapper card" style={{ marginTop: "20px" }}>
            <h3 style={{ marginBottom: "12px" }}>📋 Candidate Pipeline</h3>
            <table className="candidate-table" style={{ width: "100%", borderCollapse: "collapse", color: "#FFF", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #2D3748" }}>
                  <th style={{ padding: "12px" }}>Candidate Name</th>
                  <th style={{ padding: "12px" }}>ATS Score</th>
                  <th style={{ padding: "12px" }}>Interview Readiness</th>
                  <th style={{ padding: "12px" }}>Hiring Verdict</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.candidateStats.candidatesList.map((cand, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #2D3748" }}>
                    <td style={{ padding: "12px", fontWeight: "bold" }}>{cand.name}</td>
                    <td style={{ padding: "12px" }}>{cand.atsScore}%</td>
                    <td style={{ padding: "12px" }}>{cand.readinessScore}%</td>
                    <td style={{ padding: "12px" }}>
                      <span className="badge" style={{ backgroundColor: VERDICT_COLORS[cand.verdict] + "20", color: VERDICT_COLORS[cand.verdict] }}>
                        {cand.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
