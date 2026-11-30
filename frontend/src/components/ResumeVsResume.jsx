import React, { useState } from "react";
import axios from "axios";
import PremiumFileDropzone from "./PremiumFileDropzone";
import RadarChartComponent from "./RadarChartComponent";
import ResumeVsResumeWorkspace from "./motion/ResumeVsResumeWorkspace";
import { downloadComparisonPdf } from "../utils/pdf/downloadComparisonPdf";

const ResumeVsResume = () => {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [fileJD, setFileJD] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState(null);

  const handleCompare = async () => {
    if (!fileA || !fileB) {
      alert("Please upload both Candidate Resume A and Candidate Resume B.");
      return;
    }
    if (!fileJD && !jobDescription.trim()) {
      alert("Please provide the target Job Description (via PDF upload or text paste).");
      return;
    }

    setLoading(true);

    const steps = [
      "Extracting Candidate A & B PDF text...",
      "Parsing Job Description contexts...",
      "Running ATS baseline evaluations...",
      "Comparing matching algorithms...",
      "Requesting Gemini AI evaluation...",
      "Finalizing recruiter verdict matrix..."
    ];
    let currentStep = 0;
    setLoadingStep(steps[0]);
    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1500);

    setResult(null);

    const formData = new FormData();
    formData.append("fileA", fileA);
    formData.append("fileB", fileB);
    if (jobDescription.trim()) formData.append("jobDescription", jobDescription);
    if (fileJD) formData.append("fileJD", fileJD);

    try {
      const response = await axios.post("/api/resume/compare/resumes", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setResult(response.data);
    } catch (error) {
      console.error("Comparison failed:", error);
      alert("An error occurred during resume comparison execution.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
      setLoadingStep("");
    }
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    downloadComparisonPdf({
      candidateA: result.candidateA,
      candidateB: result.candidateB,
      winners: result.winners,
      summary: result.summary,
      jobDescription: result.jobDescription
    });
  };

  const generateRadarData = () => {
    if (!result) return [];
    return [
      { subject: 'ATS Match', A: result.candidateA.atsScore, B: result.candidateB.atsScore, fullMark: 100 },
      { subject: 'Role Match', A: result.candidateA.matchScore, B: result.candidateB.matchScore, fullMark: 100 },
      { subject: 'Skills', A: result.candidateA.skillsScore, B: result.candidateB.skillsScore, fullMark: 100 },
      { subject: 'Projects', A: result.candidateA.projectsScore, B: result.candidateB.projectsScore, fullMark: 100 },
      { subject: 'Formatting', A: result.candidateA.sectionsScore, B: result.candidateB.sectionsScore, fullMark: 100 },
    ];
  };

  return (
    <div className="compare-workspace fade-in-component">
      <div className="score-card compare-inputs-panel">
        <h2>Side-by-Side Candidate Evaluator</h2>
        <p className="auth-subtitle">Compare two candidate profiles directly against target role specifications</p>

        {/* 3D Comparative Intelligence Scene */}
        <ResumeVsResumeWorkspace
          fileA={fileA}
          fileB={fileB}
          isComparing={loading}
        />

        <div className="compare-upload-grid">
          <PremiumFileDropzone
            title="Candidate Resume A"
            subtitle="Upload Resume A PDF"
            accept=".pdf"
            multiple={false}
            files={fileA}
            onUpload={(file) => setFileA(file)}
            onRemove={() => setFileA(null)}
          />

          <PremiumFileDropzone
            title="Candidate Resume B"
            subtitle="Upload Resume B PDF"
            accept=".pdf"
            multiple={false}
            files={fileB}
            onUpload={(file) => setFileB(file)}
            onRemove={() => setFileB(null)}
          />
        </div>

        <div className="compare-jd-box" style={{ marginTop: '24px' }}>
          <label className="upload-label">Target Job Description Context</label>
          <div style={{ marginBottom: '16px' }}>
            <PremiumFileDropzone
              title="Job Description"
              subtitle="Upload JD PDF here (Optional)"
              accept=".pdf"
              multiple={false}
              files={fileJD}
              onUpload={(file) => setFileJD(file)}
              onRemove={() => setFileJD(null)}
            />
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste target job descriptions and qualifications requirements here..."
            className="compare-jd-textarea"
            rows={5}
            style={{ width: '100%', boxSizing: 'border-box' }}
          />
        </div>

        <button onClick={handleCompare} disabled={loading} className="main-process-button compare-btn" style={{ marginTop: '24px' }}>
          {loading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
              <div className="progress-spinner" style={{ width: '16px', height: '16px', borderTopColor: '#ffffff' }}></div>
              {loadingStep}
            </span>
          ) : result ? "Compare Again" : "Run Side-by-Side Comparison"}
        </button>
      </div>

      {result && (
        <div className="compare-results-dashboard fade-in-component" style={{ marginTop: '32px' }}>
          <div className="compare-actions-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3>Comparison Analytics Output</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => { setResult(null); setFileA(null); setFileB(null); setFileJD(null); setJobDescription(""); }} className="action-toggle-btn" style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
                Clear Results
              </button>
              <button onClick={handleDownloadPDF} className="action-toggle-btn">
                Download Comparison Report (PDF)
              </button>
            </div>
          </div>

          <div className="compare-dashboard-layout">
            <div className="score-card compare-metrics-card">
              <h3>Score Comparison Matrix</h3>
              <table className="compare-matrix-table" style={{ width: '100%', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <th style={{ padding: '8px 0' }}>Criteria</th>
                    <th>{result.candidateA.name}</th>
                    <th>{result.candidateB.name}</th>
                    <th>Winner</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'ATS Score', key: 'atsScore' },
                    { label: 'Role Match', key: 'matchScore' },
                    { label: 'Skills Match', key: 'skillsScore' },
                    { label: 'Projects', key: 'projectsScore' },
                    { label: 'Formatting', key: 'sectionsScore' },
                  ].map(row => (
                    <tr key={row.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <td style={{ padding: '8px 0' }}>{row.label}</td>
                      <td>{result.candidateA[row.key]}%</td>
                      <td>{result.candidateB[row.key]}%</td>
                      <td className="winner-cell" style={{ color: '#22c55e', fontWeight: 'bold' }}>{result.winners[row.key]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="score-card compare-radar-card">
              <h3>Performance Radar</h3>
              <RadarChartComponent
                data={generateRadarData()}
                candidateA={result.candidateA.name}
                candidateB={result.candidateB.name}
              />
            </div>
          </div>

          <div className="score-card compare-ai-card" style={{ marginTop: '24px' }}>
            <h3>AI Recruiter Assessment Summary</h3>
            <div className="compare-ai-content" style={{ lineHeight: '1.6', color: '#f3f4f6' }}>
              <p>{result.summary}</p>
            </div>
          </div>

          <div className="compare-skills-dashboard">
            <div className="score-card skills-column">
              <h4>{result.candidateA.name} Competencies</h4>
              <div style={{ marginBottom: '16px' }}>
                <strong style={{ color: '#22c55e' }}>Key Strengths:</strong>
                <ul style={{ paddingLeft: '20px', marginTop: '8px', color: '#f8fafc', fontSize: '0.9rem' }}>
                  {result.candidateA.strengths && result.candidateA.strengths.map((s, i) => (
                    <li key={i} style={{ marginBottom: '6px' }}>{s}</li>
                  ))}
                </ul>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <strong style={{ color: 'var(--color-warning)' }}>Weaknesses:</strong>
                <ul style={{ paddingLeft: '20px', marginTop: '8px', color: '#f8fafc', fontSize: '0.9rem' }}>
                  {result.candidateA.weaknesses && result.candidateA.weaknesses.map((s, i) => (
                    <li key={i} style={{ marginBottom: '6px' }}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong style={{ color: 'var(--color-error)' }}>Missing Skills (Keyword Gap):</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                  {result.candidateA.missingSkills.slice(0, 10).map((s, i) => (
                    <span key={i} style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--color-error)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>{s}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="score-card skills-column">
              <h4>{result.candidateB.name} Competencies</h4>
              <div style={{ marginBottom: '16px' }}>
                <strong style={{ color: '#22c55e' }}>Key Strengths:</strong>
                <ul style={{ paddingLeft: '20px', marginTop: '8px', color: '#f8fafc', fontSize: '0.9rem' }}>
                  {result.candidateB.strengths && result.candidateB.strengths.map((s, i) => (
                    <li key={i} style={{ marginBottom: '6px' }}>{s}</li>
                  ))}
                </ul>
              </div>
              <div style={{ marginBottom: '16px' }}>
                <strong style={{ color: 'var(--color-warning)' }}>Weaknesses:</strong>
                <ul style={{ paddingLeft: '20px', marginTop: '8px', color: '#f8fafc', fontSize: '0.9rem' }}>
                  {result.candidateB.weaknesses && result.candidateB.weaknesses.map((s, i) => (
                    <li key={i} style={{ marginBottom: '6px' }}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong style={{ color: 'var(--color-error)' }}>Missing Skills (Keyword Gap):</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                  {result.candidateB.missingSkills.slice(0, 10).map((s, i) => (
                    <span key={i} style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--color-error)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recruiter Recommendation Section */}
          <div className="compare-dashboard-layout">
            <div className="score-card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
              <h4 style={{ color: 'var(--color-primary)', marginBottom: '12px' }}>Recruiter Verdict: {result.candidateA.name}</h4>
              <p style={{ color: '#f8fafc', fontSize: '0.95rem', lineHeight: '1.6' }}>{result.candidateA.recruiterRecommendation}</p>
              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <strong style={{ color: '#94a3b8' }}>Interview Probability:</strong>
                <span style={{
                  background: result.candidateA.interviewProbability >= 70 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  color: result.candidateA.interviewProbability >= 70 ? '#10b981' : '#f59e0b',
                  padding: '4px 12px', borderRadius: '16px', fontWeight: 'bold'
                }}>
                  {result.candidateA.interviewProbability}%
                </span>
              </div>
            </div>

            <div className="score-card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
              <h4 style={{ color: 'var(--color-primary)', marginBottom: '12px' }}>Recruiter Verdict: {result.candidateB.name}</h4>
              <p style={{ color: '#f8fafc', fontSize: '0.95rem', lineHeight: '1.6' }}>{result.candidateB.recruiterRecommendation}</p>
              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <strong style={{ color: '#94a3b8' }}>Interview Probability:</strong>
                <span style={{
                  background: result.candidateB.interviewProbability >= 70 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                  color: result.candidateB.interviewProbability >= 70 ? '#10b981' : '#f59e0b',
                  padding: '4px 12px', borderRadius: '16px', fontWeight: 'bold'
                }}>
                  {result.candidateB.interviewProbability}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeVsResume;
