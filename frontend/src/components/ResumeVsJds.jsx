import React, { useState } from "react";
import axios from "axios";
import PremiumFileDropzone from "./PremiumFileDropzone";
import ResumeVsJdsWorkspace from "./motion/ResumeVsJdsWorkspace";
import AnalysisProgressModal from "./AnalysisProgressModal";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const ResumeVsJds = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jdFiles, setJdFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState(null);

  const handleJdsUpload = (newFiles) => {
    setJdFiles(newFiles);
  };

  const handleJdRemove = (indexToRemove) => {
    setJdFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAnalyze = async () => {
    if (!resumeFile) {
      alert("Please upload the Candidate Resume.");
      return;
    }
    if (jdFiles.length === 0) {
      alert("Please select at least one Job Description PDF.");
      return;
    }

    setLoading(true);

    const steps = [
      "Extracting Candidate Resume text...",
      `Parsing ${jdFiles.length} Job Description context(s)...`,
      "Running parallel ATS baseline evaluations...",
      "Executing bulk Gemini AI evaluations...",
      "Calculating recruiter verdict matrix...",
      "Finalizing role alignment rankings..."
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
    formData.append("resume", resumeFile);
    jdFiles.forEach((file) => {
      formData.append("jds", file);
    });

    try {
      const response = await axios.post("/api/resume/compare/jds", formData);
      setResult(response.data);
    } catch (error) {
      console.error("JD Ranking failed:", error);
      alert("An error occurred during multi-JD analysis execution.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setLoadingStep("");
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const colorNavy = [15, 23, 42];
      const colorBorder = [226, 232, 240];

      doc.setFillColor(...colorNavy);
      doc.rect(0, 0, 210, 36, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("CANDIDATE ROLE ALIGNMENT REPORT", 15, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(148, 163, 184);
      doc.text(`CANDIDATE: ${result.candidateName.toUpperCase()} | MULTI-ROLE SCAN`, 15, 24);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(...colorNavy);
      doc.text("Recommended Role Placement: " + result.bestFit, 15, 48);

      const tableRows = result.ranks.map((rank, idx) => [
        `#${idx + 1}`,
        rank.jdName,
        `${rank.score}%`,
        `${rank.match}%`,
        `${rank.companyFit}%`,
        rank.systemVerdict
      ]);

      autoTable(doc, {
        startY: 52,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
        columnStyles: {
          0: { halign: "center", cellWidth: 15 },
          1: { fontStyle: "bold", cellWidth: 45 },
          2: { halign: "center", cellWidth: 20 },
          3: { halign: "center", cellWidth: 20 },
          4: { halign: "center", cellWidth: 20 },
          5: { halign: "left", cellWidth: 60 }
        },
        head: [["Rank", "Job Requisition", "ATS Score", "Keyword", "Company Fit", "System Verdict"]],
        body: tableRows
      });

      const totalPages = doc.internal.getNumberOfPages();
      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);
        doc.setDrawColor(...colorBorder);
        doc.line(15, 282, 195, 282);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`AI Resume Analyzer | Requisition Match Service`, 15, 287);
        doc.text(`Page ${page} of ${totalPages}`, 175, 287);
      }

      doc.save(`Role_Alignment_${result.candidateName}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Failed to export PDF leaderboard.");
    }
  };

  return (
    <div className="compare-workspace fade-in-component">
      {/* 3D Multi-JD Progress Modal */}
      <AnalysisProgressModal active={loading} mode="multi-jd" />

      <div className="score-card compare-inputs-panel">
        <h2>Resume vs Multiple Job Descriptions</h2>
        <p className="auth-subtitle">Rank a single candidate profile against multiple corporate job requisitions simultaneously</p>

        {/* 3D Neural Alignment Workspace */}
        <ResumeVsJdsWorkspace
          resumeFile={resumeFile}
          jdFiles={jdFiles}
          isMatching={loading}
          result={result}
        />

        <div className="compare-upload-grid">
          <PremiumFileDropzone
            title="Candidate Resume"
            subtitle="Select Resume (PDF)"
            accept=".pdf"
            multiple={false}
            onUpload={(f) => setResumeFile(f)}
            files={resumeFile ? [resumeFile] : []}
            onRemove={() => setResumeFile(null)}
            isProcessing={false}
          />

          <PremiumFileDropzone
            title="Target JDs"
            subtitle="Upload exactly TWO JD PDFs"
            accept=".pdf"
            multiple={true}
            onUpload={handleJdsUpload}
            files={jdFiles}
            onRemove={handleJdRemove}
            isProcessing={false}
          />
        </div>

        <button onClick={handleAnalyze} disabled={loading} className="main-process-button compare-btn" style={{ marginTop: '24px' }}>
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              <div className="progress-spinner" style={{ width: '16px', height: '16px', borderTopColor: '#ffffff' }}></div>
              {loadingStep}
            </span>
          ) : result ? "Rerun Requisition Match" : "Run Requisition Match"}
        </button>
      </div>

      {result && (
        <div className="compare-results-dashboard fade-in-component" style={{ marginTop: '32px' }}>
          <div className="compare-actions-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Role Alignment Leaderboard</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => { setResult(null); setResumeFile(null); setJdFiles([]); }} className="action-toggle-btn" style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
                Clear Results
              </button>
              <button onClick={handleDownloadReport} className="action-toggle-btn">
                Download Requisition Report (PDF)
              </button>
            </div>
          </div>

          <div className="score-card best-fit-banner" style={{ display: "flex", alignItems: "center", gap: "16px", padding: "20px", marginBottom: "24px", background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", borderRadius: '12px' }}>
            <span style={{ fontSize: "2rem" }}>🏆</span>
            <div>
              <h4 style={{ margin: 0, color: "var(--color-success)", fontSize: "0.85rem", textTransform: "uppercase" }}>Recommended Role Placement</h4>
              <p style={{ margin: "4px 0 0 0", fontWeight: "700", color: "#ffffff", fontSize: "1.1rem" }}>{result.bestFit}</p>
            </div>
          </div>

          <div className="score-card compare-metrics-card" style={{ overflowX: 'auto' }}>
            <table className="compare-matrix-table" style={{ width: '100%', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '12px 8px' }}>Rank</th>
                  <th style={{ padding: '12px 8px' }}>Job Requisition Profile</th>
                  <th style={{ padding: '12px 8px' }}>ATS Score</th>
                  <th style={{ padding: '12px 8px' }}>Keyword Match</th>
                  <th style={{ padding: '12px 8px' }}>Company Fit Index</th>
                  <th style={{ padding: '12px 8px' }}>System Verdict</th>
                </tr>
              </thead>
              <tbody>
                {result.ranks.map((rank, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}><strong>#{idx + 1}</strong></td>
                    <td style={{ padding: '12px 8px', verticalAlign: 'top', color: "#ffffff", fontWeight: "600" }}>{rank.jdName}</td>
                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>{rank.score}%</td>
                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>{rank.match}%</td>
                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>{rank.companyFit}%</td>
                    <td style={{
                      padding: '12px 8px',
                      verticalAlign: 'top',
                      maxWidth: '300px',
                      whiteSpace: 'normal',
                      wordBreak: 'break-word',
                      color: rank.score >= 75 ? "var(--color-success)" : rank.score >= 55 ? "var(--color-warning)" : "var(--color-error)",
                      fontWeight: "700",
                      lineHeight: '1.4'
                    }}>
                      {rank.systemVerdict}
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
};

export default ResumeVsJds;
