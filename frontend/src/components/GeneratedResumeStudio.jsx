import React, { useState, useEffect } from "react";
import {
  Sparkles,
  TrendingUp,
  Download,
  Copy,
  Check,
  RefreshCw,
  FileText,
  Layout,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  SlidersHorizontal,
  X
} from "lucide-react";
import { downloadImprovedResumePdf } from "../utils/pdf/downloadImprovedResumePdf";

export default function GeneratedResumeStudio({
  rebuildData,
  onClose,
  onRegenerate,
  isRegenerating,
  candidateName = "Candidate"
}) {
  const [activeTab, setActiveTab] = useState("preview"); // "preview", "improvements", "weaknesses", "raw"
  const [activeTemplate, setActiveTemplate] = useState(
    rebuildData?.templateDiagnostics?.activeTemplate || "preserve"
  );
  const [copied, setCopied] = useState(false);
  const [refinementPrompt, setRefinementPrompt] = useState("");
  const [animatedGenScore, setAnimatedGenScore] = useState(rebuildData?.originalAtsScore || 0);

  useEffect(() => {
    let start = rebuildData?.originalAtsScore || 0;
    const end = rebuildData?.generatedAtsScore || 0;
    const startTime = performance.now();
    const duration = 1100;
    let frame;

    const tick = (now) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setAnimatedGenScore(Math.round(start + (end - start) * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rebuildData?.originalAtsScore, rebuildData?.generatedAtsScore]);

  React.useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!rebuildData) return null;

  const {
    improvedResumeText,
    originalAtsScore,
    generatedAtsScore,
    scoreDelta,
    isImproved,
    summaryOfChanges,
    templateDiagnostics,
    improvementsMade = [],
    remainingWeaknesses = []
  } = rebuildData;

  const handleCopy = () => {
    if (!improvedResumeText) return;
    navigator.clipboard.writeText(improvedResumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadTxt = () => {
    if (!improvedResumeText) return;
    const element = document.createElement("a");
    const file = new Blob([improvedResumeText], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${candidateName.replace(/\s+/g, "_")}_Optimized_Resume.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPdf = () => {
    downloadImprovedResumePdf({
      resumeText: improvedResumeText,
      candidateName: candidateName || "Candidate"
    });
  };

  const handleSwitchTemplate = (newTemplate) => {
    setActiveTemplate(newTemplate);
    if (onRegenerate) {
      onRegenerate({
        templatePreference: newTemplate,
        customRefinementPrompt: refinementPrompt
      });
    }
  };

  const handleTriggerRefinement = (e) => {
    e.preventDefault();
    if (onRegenerate) {
      onRegenerate({
        templatePreference: activeTemplate,
        customRefinementPrompt: refinementPrompt
      });
    }
  };

  return (
    <div
      className="rebuild-studio-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="rebuild-studio-container card" onClick={(e) => e.stopPropagation()}>
        {/* Studio Top Navigation Header */}
        <div className="rebuild-studio-header">
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div className="studio-icon-badge">
              <Sparkles size={22} color="#8B5CF6" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700", color: "#F8FAFC" }}>
                AI Resume Intelligence Studio
              </h2>
              <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#94A3B8" }}>
                Autonomous ATS Re-scoring & Verification Complete
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={handleDownloadPdf}
              className="studio-btn studio-btn-primary"
              title="Download ATS-Friendly PDF"
            >
              <Download size={15} />
              <span>Download PDF</span>
            </button>

            <button
              onClick={handleCopy}
              className="studio-btn studio-btn-secondary"
              title="Copy formatted resume text"
            >
              {copied ? <Check size={15} color="#34D399" /> : <Copy size={15} />}
              <span>{copied ? "Copied!" : "Copy Text"}</span>
            </button>

            <button
              onClick={onClose}
              className="studio-close-btn"
              aria-label="Close studio"
              title="Close Studio (Esc)"
              style={{
                background: "rgba(255, 255, 255, 0.1)",
                borderRadius: "8px",
                padding: "6px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#E2E8F0"
              }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Verification & Score Delta Banner */}
        <div className={`rebuild-score-banner ${isImproved ? "improved-banner" : "warning-banner"}`}>
          <div className="score-delta-left">
            <div className="score-pill-group">
              <div className="score-pill original-pill">
                <span className="pill-label">Original ATS</span>
                <span className="pill-val">{originalAtsScore}</span>
              </div>

              <div className="score-arrow">
                <ArrowRight size={18} color="#94A3B8" />
              </div>

              <div className="score-pill generated-pill">
                <span className="pill-label">Generated ATS</span>
                <span className="pill-val">{animatedGenScore}</span>
              </div>
            </div>

            <div className="delta-badge">
              <TrendingUp size={16} />
              <span>{scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta} Points</span>
            </div>
          </div>

          <div className="score-delta-right">
            {scoreDelta > 0 ? (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} color="#34D399" />
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#F8FAFC" }}>
                  Autonomous Verification Passed: ATS score improved.
                </span>
              </div>
            ) : scoreDelta === 0 ? (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <ShieldCheck size={20} color="#60A5FA" />
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#F8FAFC" }}>
                  Autonomous Verification Passed: ATS score maintained while content was refined.
                </span>
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <AlertTriangle size={20} color="#F59E0B" />
                <span style={{ fontSize: "14px", fontWeight: "600", color: "#FBBF24" }}>
                  Verification Notice: ATS score changed — review remaining diagnostics.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Template Intelligence Diagnostics & Selector */}
        <div className="template-diagnostic-bar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <Layout size={18} color="#60A5FA" />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#E2E8F0" }}>
              Template Analysis:
            </span>
            <span style={{ fontSize: "13px", color: "#94A3B8" }}>
              {templateDiagnostics?.explanation}
            </span>
          </div>

          <div className="template-choice-tabs">
            <button
              onClick={() => handleSwitchTemplate("preserve")}
              className={`template-tab-btn ${activeTemplate === "preserve" ? "active" : ""}`}
            >
              📄 Preserved Layout
            </button>
            <button
              onClick={() => handleSwitchTemplate("ats-optimized")}
              className={`template-tab-btn ${activeTemplate === "ats-optimized" ? "active" : ""}`}
            >
              🎯 ATS-Optimized Template
            </button>
          </div>
        </div>

        {/* Studio Content Navigation Tabs */}
        <div className="studio-nav-tabs">
          <button
            onClick={() => setActiveTab("preview")}
            className={`studio-tab ${activeTab === "preview" ? "active" : ""}`}
          >
            📄 Formatted Document Preview
          </button>
          <button
            onClick={() => setActiveTab("improvements")}
            className={`studio-tab ${activeTab === "improvements" ? "active" : ""}`}
          >
            ✨ Improvements Applied ({improvementsMade.length})
          </button>
          <button
            onClick={() => setActiveTab("weaknesses")}
            className={`studio-tab ${activeTab === "weaknesses" ? "active" : ""}`}
          >
            🔍 Remaining Diagnostics ({remainingWeaknesses.length})
          </button>
          <button
            onClick={() => setActiveTab("raw")}
            className={`studio-tab ${activeTab === "raw" ? "active" : ""}`}
          >
            📋 Plain ATS Text
          </button>
        </div>

        {/* Main Body Viewport */}
        <div className="studio-body-viewport">
          {/* TAB 1: FORMATTED DOCUMENT PREVIEW */}
          {activeTab === "preview" && (
            <div className="document-canvas-wrapper fade-in-component">
              <div className="document-canvas-page document-materialize">
                <pre className="document-pre-formatted">{improvedResumeText}</pre>
              </div>
            </div>
          )}

          {/* TAB 2: IMPROVEMENTS APPLIED */}
          {activeTab === "improvements" && (
            <div className="improvements-list-wrapper fade-in-component">
              <div style={{ marginBottom: "16px", padding: "12px 16px", background: "rgba(139, 92, 246, 0.1)", borderRadius: "10px", border: "1px solid rgba(139, 92, 246, 0.25)" }}>
                <h4 style={{ margin: "0 0 4px", fontSize: "14px", fontWeight: "700", color: "#A78BFA" }}>
                  Summary of System Transformations
                </h4>
                <p style={{ margin: 0, fontSize: "13px", color: "#CBD5E1", lineHeight: "1.5" }}>
                  {summaryOfChanges}
                </p>
              </div>

              <div className="improvements-grid">
                {improvementsMade.map((item, idx) => (
                  <div key={idx} className="improvement-card">
                    <div className="improvement-card-header">
                      <div>
                        <span className="improvement-category">{item.category}</span>
                        <h4 className="improvement-title">{item.title}</h4>
                      </div>
                      {item.impactMetric && (
                        <span className="impact-metric-badge">{item.impactMetric}</span>
                      )}
                    </div>

                    <p className="improvement-desc">{item.description}</p>

                    <div className="diff-comparison">
                      <div className="diff-box before-box">
                        <span className="diff-tag">BEFORE</span>
                        <p>{item.beforeSnippet}</p>
                      </div>

                      <div className="diff-box after-box">
                        <span className="diff-tag">AFTER (OPTIMIZED)</span>
                        <p>{item.afterSnippet}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: REMAINING WEAKNESSES */}
          {activeTab === "weaknesses" && (
            <div className="weaknesses-list-wrapper fade-in-component">
              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#F8FAFC", marginBottom: "6px" }}>
                  Diagnostic Transparency & Remaining Checks
                </h3>
                <p style={{ fontSize: "13px", color: "#94A3B8" }}>
                  To maintain 100% integrity, review these automated recommendations before submitting applications.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {remainingWeaknesses.map((weakness, idx) => (
                  <div key={idx} className="weakness-item-card">
                    <CheckCircle2 size={18} color="#60A5FA" style={{ flexShrink: 0, marginTop: "2px" }} />
                    <span style={{ fontSize: "14px", color: "#E2E8F0", lineHeight: "1.5" }}>
                      {weakness}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: RAW ATS TEXT */}
          {activeTab === "raw" && (
            <div className="raw-text-wrapper fade-in-component">
              <textarea
                readOnly
                value={improvedResumeText}
                className="raw-resume-textarea"
                aria-label="Raw ATS text"
              />
            </div>
          )}
        </div>

        {/* Refinement & Regeneration Bottom Action Bar */}
        <div className="studio-bottom-bar">
          <form onSubmit={handleTriggerRefinement} className="refinement-form">
            <SlidersHorizontal size={16} color="#94A3B8" />
            <input
              type="text"
              value={refinementPrompt}
              onChange={(e) => setRefinementPrompt(e.target.value)}
              placeholder="Refine further (e.g., 'Emphasize cloud architecture', 'Add focus on PostgreSQL scale')..."
              className="refinement-input"
              disabled={isRegenerating}
            />
            <button
              type="submit"
              disabled={isRegenerating}
              className="studio-btn studio-btn-refine"
            >
              <RefreshCw size={14} className={isRegenerating ? "animate-spin" : ""} />
              <span>{isRegenerating ? "Regenerating..." : "Regenerate / Refine"}</span>
            </button>
          </form>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={handleDownloadTxt}
              className="studio-btn studio-btn-outline"
            >
              Export .TXT
            </button>
            <button
              onClick={handleDownloadPdf}
              className="studio-btn studio-btn-primary"
            >
              <Download size={14} />
              Export ATS PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
