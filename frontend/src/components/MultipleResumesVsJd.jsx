import React, { useState } from "react";
import axios from "axios";
import PremiumFileDropzone from "./PremiumFileDropzone";
import MultipleResumesVsJdWorkspace from "./motion/MultipleResumesVsJdWorkspace";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const MultipleResumesVsJd = () => {
  const [jdFile, setJdFile] = useState(null);
  const [resumeFiles, setResumeFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [strengthFilter, setStrengthFilter] = useState("ALL");
  const [expandedRow, setExpandedRow] = useState(null);

  const handleResumesUpload = (newFiles) => {
    setResumeFiles(newFiles);
  };

  const handleResumeRemove = (indexToRemove) => {
    setResumeFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleRank = async () => {
    if (!jdFile) {
      alert("Please upload the target Job Description PDF.");
      return;
    }
    if (resumeFiles.length === 0) {
      alert("Please select at least one Candidate Resume PDF.");
      return;
    }

    setLoading(true);

    const steps = [
      "Extracting Job Description text...",
      `Parsing ${resumeFiles.length} candidate resumes...`,
      "Running parallel ATS baseline evaluations...",
      "Executing bulk Gemini AI evaluations...",
      "Calculating recruiter verdict matrix...",
      "Finalizing candidate leaderboard..."
    ];
    let currentStep = 0;
    setLoadingStep(steps[0]);
    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1200);

    setResult(null);

    const formData = new FormData();
    formData.append("jd", jdFile);
    resumeFiles.forEach((file) => {
      formData.append("resumes", file);
    });

    try {
      const response = await axios.post("/api/resume/compare/candidates", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setResult(response.data);
      setExpandedRow(null);
    } catch (error) {
      console.error("Candidate Leaderboard failed:", error);
      alert("An error occurred during candidate ranking execution.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setLoadingStep("");
    }
  };

  // CSV Exporter
  const handleExportCSV = () => {
    if (!result) return;
    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      csvContent += "Rank,Candidate Name,ATS Score,Keyword Match Score,Project Highlight Score,Formatting Score,System Verdict\n";

      result.leaderboard.forEach((candidate, idx) => {
        const row = [
          idx + 1,
          candidate.name,
          candidate.score,
          candidate.match,
          candidate.projects,
          candidate.sections,
          candidate.strength
        ].join(",");
        csvContent += row + "\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Candidate_Leaderboard_${result.jdName}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
      alert("CSV export failed.");
    }
  };

  // PDF Exporter (Keeping original layout logic, UI will be updated if needed)
  const handleExportPDF = () => {
    if (!result) return;
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const colorNavy = [15, 23, 42];
      const colorBorder = [226, 232, 240];

      // Title header
      doc.setFillColor(...colorNavy);
      doc.rect(0, 0, 210, 36, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("CANDIDATE APPLICATIONS LEADERBOARD REPORT", 15, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text(`TARGET REQUISITION: ${result.jdName.toUpperCase()} | PLACEMENT RANKING`, 15, 24);

      // Leaderboard table
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...colorNavy);
      doc.text("Ranked Candidates Vetting Roster", 15, 48);

      const tableRows = result.leaderboard.map((candidate, idx) => [
        `#${idx + 1}`,
        candidate.name,
        `${candidate.score}%`,
        `${candidate.match}%`,
        `${candidate.projects}%`,
        candidate.strength,
        candidate.interviewProbability + "%",
        candidate.systemVerdict
      ]);

      autoTable(doc, {
        startY: 52,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
        columnStyles: {
          0: { halign: "center", cellWidth: 15 },
          1: { fontStyle: "bold", cellWidth: 40 },
          2: { halign: "center", cellWidth: 15 },
          3: { halign: "center", cellWidth: 15 },
          4: { halign: "center", cellWidth: 18 },
          5: { halign: "center", cellWidth: 20 },
          6: { halign: "center", cellWidth: 20 },
          7: { halign: "left", cellWidth: 38 }
        },
        head: [["Rank", "Candidate Name", "ATS Score", "Keyword", "Projects", "Rating", "Probability", "Verdict"]],
        body: tableRows,
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 7) {
            if (data.row.raw[2].replace('%', '') >= 75) {
              data.cell.styles.textColor = [16, 185, 129];
            } else if (data.cell.raw === "Qualified") {
              data.cell.styles.textColor = [245, 158, 11];
            } else {
              data.cell.styles.textColor = [239, 68, 68];
            }
          }
        }
      });

      // Footer
      const totalPages = doc.internal.getNumberOfPages();
      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);
        doc.setDrawColor(...colorBorder);
        doc.line(15, 282, 195, 282);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`AI Resume Analyzer | Recruiter Leaderboard Services`, 15, 287);
        doc.text(`Page ${page} of ${totalPages}`, 175, 287);
      }

      doc.save(`Candidate_Leaderboard_${result.jdName}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Failed to export PDF leaderboard.");
    }
  };

  // Filtering calculations
  const filteredLeaderboard = result
    ? result.leaderboard.filter((c) => {
        const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStrength = strengthFilter === "ALL" || c.strength.toUpperCase() === strengthFilter;
        return matchesSearch && matchesStrength;
      })
    : [];

  return (
    <div className="compare-workspace fade-in-component">
      <div className="score-card compare-inputs-panel">
        <h2>Multiple Resumes vs Job Description</h2>
        <p className="auth-subtitle">Rank many candidates side-by-side against a single job requisition requirements profile</p>

        {/* 3D Multi-Candidate Requisition Leaderboard Workspace */}
        <MultipleResumesVsJdWorkspace
          jdFile={jdFile}
          resumeFiles={resumeFiles}
          isRanking={loading}
          result={result}
        />

        <div className="compare-upload-grid">
          <PremiumFileDropzone
            title="Target Requisition"
            subtitle="Upload JD PDF here"
            accept=".pdf"
            multiple={false}
            files={jdFile ? [jdFile] : []}
            onUpload={(file) => setJdFile(file)}
            onRemove={() => setJdFile(null)}
            isProcessing={false}
          />

          <PremiumFileDropzone
            title="Candidate Resumes"
            subtitle="Upload candidate PDFs (unlimited)"
            accept=".pdf"
            multiple={true}
            files={resumeFiles}
            onUpload={handleResumesUpload}
            onRemove={handleResumeRemove}
            isProcessing={false}
          />
        </div>

        <button onClick={handleRank} disabled={loading} className="main-process-button compare-btn" style={{ marginTop: '24px' }}>
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              <div className="progress-spinner" style={{ width: '16px', height: '16px', borderTopColor: '#ffffff' }}></div>
              {loadingStep}
            </span>
          ) : result ? "Rerun Leaderboard Analysis" : "Run Leaderboard Analysis"}
        </button>
      </div>

      {result && (
        <div className="compare-results-dashboard fade-in-component" style={{ marginTop: '32px' }}>
          <div className="compare-actions-bar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <h3>Hiring Requisition Leaderboard</h3>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => { setResult(null); setJdFile(null); setResumeFiles([]); }} className="action-toggle-btn" style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
                Clear Results
              </button>
              <button onClick={handleExportCSV} className="action-toggle-btn" style={{ background: "rgba(35, 196, 168, 0.1)", color: "var(--color-primary)" }}>
                Export CSV Roster
              </button>
              <button onClick={handleExportPDF} className="action-toggle-btn">
                Export PDF Leaderboard
              </button>
            </div>
          </div>

          <div className="leaderboard-filters-bar" style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search candidates by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="compare-jd-textarea"
              style={{ flex: 1, marginTop: 0, padding: "10px 14px", fontSize: "0.9rem" }}
            />

            <select
              value={strengthFilter}
              onChange={(e) => setStrengthFilter(e.target.value)}
              className="compare-jd-textarea"
              style={{ flex: "0 0 160px", marginTop: 0, padding: "10px 14px", fontSize: "0.9rem", background: "rgba(17, 24, 39, 0.8)", cursor: 'pointer' }}
            >
              <option value="ALL">All Strengths</option>
              <option value="EXCELLENT">Excellent</option>
              <option value="GOOD">Good</option>
              <option value="AVERAGE">Average</option>
              <option value="POOR">Poor</option>
            </select>
          </div>

          <div className="score-card compare-metrics-card">
            <table className="compare-matrix-table" style={{ width: '100%', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '8px 0' }}>Rank</th>
                  <th>Candidate Name</th>
                  <th>ATS Score</th>
                  <th>Keyword Match</th>
                  <th>Projects Match</th>
                  <th>Formatting Rate</th>
                  <th>Rating</th>
                  <th>Probability</th>
                  <th>Assessment</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeaderboard.map((candidate, idx) => {
                  const isExpanded = expandedRow === idx;
                  return (
                  <React.Fragment key={idx}>
                  <tr style={{ borderBottom: isExpanded ? 'none' : '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '8px 0' }}><strong>#{idx + 1}</strong></td>
                    <td style={{ color: "#ffffff", fontWeight: "600" }}>{candidate.name}</td>
                    <td>{candidate.score}%</td>
                    <td>{candidate.match}%</td>
                    <td>{candidate.projects}%</td>
                    <td>{candidate.sections}%</td>
                    <td style={{ color: candidate.score >= 75 ? "var(--color-success)" : candidate.score >= 50 ? "var(--color-warning)" : "var(--color-error)", fontWeight: "600" }}>
                      {candidate.strength}
                    </td>
                    <td>
                      <span style={{
                        background: candidate.interviewProbability >= 70 ? 'rgba(16, 185, 129, 0.15)' : candidate.interviewProbability >= 40 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: candidate.interviewProbability >= 70 ? 'var(--color-success)' : candidate.interviewProbability >= 40 ? 'var(--color-warning)' : 'var(--color-error)',
                        padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold', fontSize: '0.8rem'
                      }}>
                        {candidate.interviewProbability}%
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setExpandedRow(isExpanded ? null : idx)}
                        className="action-toggle-btn"
                        style={{ fontSize: '0.75rem', padding: '4px 10px', whiteSpace: 'nowrap' }}
                      >
                        {isExpanded ? "Hide" : "View Assessment"}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'rgba(255,255,255,0.015)' }}>
                      <td colSpan={9} style={{ padding: '16px 20px' }}>
                        <div style={{ color: "var(--text-primary)", fontSize: "0.9rem", lineHeight: "1.6" }}>
                          <strong style={{ color: "var(--brand-blue)" }}>System Verdict:</strong>
                          <div style={{ marginTop: '6px', whiteSpace: 'pre-wrap' }}>{candidate.systemVerdict}</div>
                        </div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                )})}
                {filteredLeaderboard.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                      No matching candidates found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultipleResumesVsJd;
