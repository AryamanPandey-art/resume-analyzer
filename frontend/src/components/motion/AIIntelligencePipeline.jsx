import React, { useState, useEffect } from "react";
import {
  FileText,
  Scan,
  Cpu,
  FileCheck,
  Award,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  ShieldCheck,
  Search,
  PenTool,
  Key,
  Layers,
  TrendingUp,
  ArrowRight
} from "lucide-react";
import IntelligenceDocument3D from "./IntelligenceDocument3D";
import ScanBeam from "./ScanBeam";
import "./motion.css";

const ATS_STAGES = [
  { id: "intake", label: "Document Ingest", detail: "Ingesting candidate profile and job requisition...", icon: FileText, docStage: "upload" },
  { id: "scan", label: "PDF Scan", detail: "Validating single-column layout, headers and parseability...", icon: Scan, docStage: "scan" },
  { id: "extract", label: "Text Extraction", detail: "Extracting work history, education, and raw textual tokens...", icon: Cpu, docStage: "extract" },
  { id: "structure", label: "Structure Analysis", detail: "Auditing contact details, section hierarchy and chronological flow...", icon: Layers, docStage: "extract" },
  { id: "match", label: "Skills Matching", detail: "Aligning candidate competencies against requisition requirements...", icon: Award, docStage: "skills" },
  { id: "ats", label: "ATS Analysis", detail: "Computing weighted compatibility and compliance index...", icon: Sparkles, docStage: "ats" },
  { id: "reasoning", label: "AI Reasoning", detail: "Generating qualitative feedback and keyword gap analysis...", icon: TrendingUp, docStage: "ats" },
  { id: "result", label: "Generating Results", detail: "Finalizing comprehensive audit telemetry...", icon: CheckCircle2, docStage: "complete" }
];

const FEEDBACK_STAGES = [
  { id: "intake", label: "Analyze Resume", detail: "Reading candidate experience and role context...", icon: FileText, docStage: "upload" },
  { id: "extract", label: "Extract Content", detail: "Scanning accomplishment statements and career timeline...", icon: Scan, docStage: "scan" },
  { id: "experience", label: "Understand Experience", detail: "Evaluating impact, quantified metrics, and seniority signals...", icon: Cpu, docStage: "extract" },
  { id: "ats_signals", label: "Check ATS Signals", detail: "Auditing bullet clarity, keyword density, and red flags...", icon: Layers, docStage: "skills" },
  { id: "strengths", label: "Identify Strengths", detail: "Isolating verified technical capabilities and achievements...", icon: Award, docStage: "skills" },
  { id: "weaknesses", label: "Identify Weaknesses", detail: "Pinpointing passive phrasing and unquantified responsibilities...", icon: Search, docStage: "extract" },
  { id: "reasoning", label: "AI Reasoning", detail: "Synthesizing strategic recruiter assessment...", icon: Sparkles, docStage: "ats" },
  { id: "ready", label: "Feedback Ready", detail: "Compiling actionable optimization roadmap...", icon: CheckCircle2, docStage: "complete" }
];

const REBUILD_STAGES = [
  { id: "intake", label: "Original Resume Ingest", detail: "Loading source resume content and section tokens...", icon: FileText, docStage: "upload" },
  { id: "scan", label: "Passive Phrasing Audit", detail: "Detecting weak action verbs and missing impact metrics...", icon: Scan, docStage: "scan" },
  { id: "weakness", label: "Weakness Localization", detail: "Pinpointing bullets with low STAR impact scores...", icon: Search, docStage: "extract" },
  { id: "rewrite", label: "STAR-Method Action Formulation", detail: "Rewriting bullets into quantified achievement statements...", icon: PenTool, docStage: "skills" },
  { id: "taxonomy", label: "Keyword Taxonomy Alignment", detail: "Injecting missing target competencies naturally...", icon: Key, docStage: "skills" },
  { id: "layout", label: "ATS Structural Layout", detail: "Applying parseable single-column formatting & standard headers...", icon: Layers, docStage: "ats" },
  { id: "verification", label: "Autonomous Fact Verification", detail: "Cross-checking against original to guarantee 0% hallucination...", icon: ShieldCheck, docStage: "ats" },
  { id: "improved", label: "Improved Resume Synthesized", detail: "Elevating score and preparing production export...", icon: Sparkles, docStage: "complete" }
];

export default function AIIntelligencePipeline({
  active = false,
  mode = "ats", // "ats" | "feedback" | "rebuild" | "custom"
  stages = null,
  currentStageIndex = null,
  status = "active", // "active" | "success" | "error"
  errorMessage = "",
  onRetry = null,
  onClose = null,
  documentType = null, // "single" | "dual" | "rebuild" | "feedback"
  resumeName = "Candidate Resume",
  jdName = "Target Job Description",
  title = null,
  subtitle = null,
  progress = null
}) {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [internalStageIdx, setInternalStageIdx] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const activeStages = stages || (
    mode === "rebuild" ? REBUILD_STAGES :
    mode === "feedback" ? FEEDBACK_STAGES :
    ATS_STAGES
  );

  const activeDocType = documentType || (
    mode === "rebuild" ? "rebuild" :
    mode === "feedback" ? "single" :
    "dual"
  );

  // Self-advance if not controlled externally
  useEffect(() => {
    if (!active) {
      setInternalStageIdx(0);
      return;
    }
    if (currentStageIndex !== null && currentStageIndex !== undefined) {
      return; // controlled externally
    }
    if (status === "error") return;

    // Advance smoothly through stages, pausing on the reasoning/verification stage
    const intervalTime = mode === "rebuild" ? 900 : 750;
    const interval = setInterval(() => {
      setInternalStageIdx((prev) => {
        // Pause at second-to-last stage until API completes
        if (prev < activeStages.length - 2) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [active, currentStageIndex, status, activeStages.length, mode]);

  if (!active) return null;

  const currentIdx = currentStageIndex !== null && currentStageIndex !== undefined
    ? Math.min(Math.max(0, currentStageIndex), activeStages.length - 1)
    : internalStageIdx;

  const currentStage = activeStages[currentIdx] || activeStages[0];
  const progressPercent = progress !== null && progress !== undefined
    ? progress
    : Math.round(((currentIdx + 1) / activeStages.length) * 100);

  const defaultTitle = mode === "rebuild"
    ? "Autonomous AI Resume Rebuilder"
    : mode === "feedback"
    ? "Executive AI Recruiter Analysis"
    : "AI Document Intelligence Engine";

  const defaultSubtitle = mode === "rebuild"
    ? "Auditing passive language, rewriting STAR achievements & verifying metrics..."
    : mode === "feedback"
    ? "Evaluating career trajectory, impact metrics, and competitive strengths..."
    : "Executing multi-dimensional ATS scan and taxonomy matching in real time...";

  return (
    <div className="intelligence-modal-overlay" style={{ zIndex: 9999 }}>
      <div
        className="intelligence-modal-card card"
        style={{
          maxWidth: "740px",
          width: "94vw",
          padding: "26px 30px",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
          position: "relative",
          background: "var(--color-surface, #0F172A)",
          borderRadius: "20px",
          border: status === "error"
            ? "1px solid rgba(239, 68, 68, 0.5)"
            : "1px solid rgba(59, 130, 246, 0.35)",
          boxShadow: status === "error"
            ? "0 25px 60px -15px rgba(239, 68, 68, 0.25)"
            : "0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 35px rgba(59, 130, 246, 0.15)"
        }}
      >
        {/* Close Button if error or provided */}
        {(status === "error" || onClose) && (
          <button
            onClick={onClose}
            aria-label="Close pipeline"
            style={{
              position: "absolute",
              top: "16px",
              right: "16px",
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "8px",
              padding: "6px",
              cursor: "pointer",
              color: "#94A3B8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            <X size={16} />
          </button>
        )}

        {/* 3D Visual Document Environment */}
        <div
          className="pipeline-3d-viewport"
          style={{
            minHeight: "180px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            perspective: "1200px",
            padding: "10px 0 6px",
            overflow: "hidden"
          }}
        >
          {/* DUAL MODE: Resume & JD with connecting data flow */}
          {activeDocType === "dual" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "36px",
                position: "relative",
                width: "100%"
              }}
            >
              {/* Left Document: Resume */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                  transform: reducedMotion ? "none" : "rotateY(10deg) rotateX(4deg)",
                  transition: "transform 0.4s ease"
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#60A5FA",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase"
                  }}
                >
                  RESUME: {resumeName ? resumeName.slice(0, 16) : "Candidate"}
                </div>
                <IntelligenceDocument3D
                  variant="mini"
                  isScanning={status === "active"}
                  scanSpeed="normal"
                  stage={currentStage.docStage}
                  accentColor="#3B82F6"
                  style={{ width: "135px", height: "175px" }}
                />
              </div>

              {/* Central Holographic AI Neural Core (Screen 8 in Reference) */}
              <div
                className="central-ai-neural-core"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  width: "120px",
                  height: "120px",
                  zIndex: 4
                }}
              >
                {/* Connecting Laser Beams */}
                <div
                  style={{
                    position: "absolute",
                    width: "160px",
                    height: "2px",
                    background: "linear-gradient(90deg, #3B82F6, #22D3EE, #8B5CF6)",
                    boxShadow: "0 0 14px rgba(34, 211, 238, 0.8)",
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 0
                  }}
                />

                {/* Outer Orbiting Energy Ring */}
                <div
                  style={{
                    position: "absolute",
                    inset: "4px",
                    borderRadius: "50%",
                    border: "1.5px dashed rgba(6, 182, 212, 0.65)",
                    boxShadow: "0 0 20px rgba(6, 182, 212, 0.4), inset 0 0 15px rgba(59, 130, 246, 0.3)",
                    animation: reducedMotion ? "none" : "spinRing 16s linear infinite"
                  }}
                />

                {/* Counter-rotating Ring */}
                <div
                  style={{
                    position: "absolute",
                    inset: "16px",
                    borderRadius: "50%",
                    border: "1.5px solid rgba(139, 92, 246, 0.5)",
                    transform: "rotateX(60deg)",
                    animation: reducedMotion ? "none" : "spinRing 10s linear infinite reverse"
                  }}
                />

                {/* Central Glowing AI Spherical Core */}
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle at 35% 35%, #60A5FA 0%, #3B82F6 40%, #1E1B4B 100%)",
                    boxShadow: "0 0 30px rgba(59, 130, 246, 0.8), 0 0 50px rgba(6, 182, 212, 0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    zIndex: 2,
                    animation: reducedMotion ? "none" : "pulseRing 2.4s ease-in-out infinite alternate"
                  }}
                >
                  <Cpu size={24} color="#FFFFFF" />
                </div>

                <div
                  style={{
                    fontSize: "9px",
                    fontWeight: "800",
                    color: "#22D3EE",
                    marginTop: "6px",
                    background: "rgba(15, 23, 42, 0.9)",
                    padding: "2px 8px",
                    borderRadius: "10px",
                    border: "1px solid rgba(6, 182, 212, 0.4)",
                    letterSpacing: "0.5px",
                    zIndex: 3
                  }}
                >
                  AI CORE
                </div>
              </div>

              {/* Right Document: Job Description */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                  transform: reducedMotion ? "none" : "rotateY(-10deg) rotateX(4deg)",
                  transition: "transform 0.4s ease"
                }}
              >
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#22D3EE",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase"
                  }}
                >
                  JD: {jdName ? jdName.slice(0, 16) : "Requisition"}
                </div>
                <IntelligenceDocument3D
                  variant="mini"
                  isScanning={status === "active"}
                  scanSpeed="normal"
                  stage={currentStage.docStage}
                  accentColor="#06B6D4"
                  style={{ width: "135px", height: "175px" }}
                />
              </div>
            </div>
          )}

          {/* REBUILD MODE: Original -> Rewritten Transition */}
          {activeDocType === "rebuild" && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "32px",
                position: "relative",
                width: "100%"
              }}
            >
              {/* Original Document */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  opacity: currentIdx >= 5 ? 0.6 : 1,
                  transform: reducedMotion ? "none" : "rotateY(8deg) scale(0.95)",
                  transition: "all 0.5s ease"
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#94A3B8" }}>SOURCE RESUME</span>
                <IntelligenceDocument3D
                  variant="mini"
                  isScanning={status === "active"}
                  stage="scan"
                  accentColor="#64748B"
                  style={{ width: "125px", height: "165px" }}
                />
              </div>

              {/* Transformation Vector */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "rgba(139, 92, 246, 0.15)",
                    border: "1px solid rgba(139, 92, 246, 0.4)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 0 15px rgba(139, 92, 246, 0.3)"
                  }}
                >
                  <ArrowRight size={20} color="#A78BFA" />
                </div>
                <span style={{ fontSize: "10px", fontWeight: "700", color: "#A78BFA" }}>
                  {currentIdx >= 6 ? "VERIFIED" : "STAR REWRITE"}
                </span>
              </div>

              {/* Improved Document */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  transform: reducedMotion ? "none" : "rotateY(-8deg) scale(1.03)",
                  transition: "all 0.5s ease"
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#34D399" }}>★ REBUILT & ATS READY</span>
                <IntelligenceDocument3D
                  variant="mini"
                  isScanning={status === "active"}
                  stage="complete"
                  accentColor="#10B981"
                  style={{ width: "135px", height: "175px" }}
                />
              </div>
            </div>
          )}

          {/* SINGLE / FEEDBACK MODE */}
          {(activeDocType === "single" || activeDocType === "feedback") && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "20px",
                width: "100%"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <IntelligenceDocument3D
                  variant="mini"
                  isScanning={status === "active"}
                  stage={currentStage.docStage}
                  accentColor="#8B5CF6"
                  style={{ width: "145px", height: "185px" }}
                />
              </div>

              {/* Twin Analysis Breakdown Panels (Matches Reference Screen 10) */}
              {mode === "feedback" && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "16px",
                    width: "100%",
                    maxWidth: "520px"
                  }}
                >
                  {/* Left: Strengths */}
                  <div
                    style={{
                      background: "rgba(16, 185, 129, 0.08)",
                      border: "1px solid rgba(16, 185, 129, 0.25)",
                      borderRadius: "12px",
                      padding: "12px 14px",
                      textAlign: "left"
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "700", color: "#34D399", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      Analyzing Strengths...
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {["Technical Skills", "Project Experience", "Education Background", "Resume Structure"].map((item, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: currentIdx >= i + 2 ? "#34D399" : "#94A3B8" }}>
                          <CheckCircle2 size={12} color={currentIdx >= i + 2 ? "#34D399" : "#64748B"} />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Improvements */}
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.08)",
                      border: "1px solid rgba(239, 68, 68, 0.25)",
                      borderRadius: "12px",
                      padding: "12px 14px",
                      textAlign: "left"
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "700", color: "#F87171", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      Analyzing Improvements...
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {["Missing Keywords", "Quantifiable Impact", "Experience Gaps", "Formatting Issues"].map((item, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", color: currentIdx >= i + 3 ? "#F87171" : "#94A3B8" }}>
                          <CheckCircle2 size={12} color={currentIdx >= i + 3 ? "#F87171" : "#64748B"} />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Status Header */}
        <div style={{ textAlign: "center" }}>
          {status === "error" ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(239, 68, 68, 0.15)",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                padding: "5px 14px",
                borderRadius: "16px",
                marginBottom: "8px"
              }}
            >
              <AlertCircle size={14} color="#EF4444" />
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#EF4444", textTransform: "uppercase" }}>
                Analysis Interrupted
              </span>
            </div>
          ) : (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: mode === "rebuild"
                  ? "rgba(139, 92, 246, 0.15)"
                  : "rgba(59, 130, 246, 0.15)",
                border: mode === "rebuild"
                  ? "1px solid rgba(139, 92, 246, 0.35)"
                  : "1px solid rgba(59, 130, 246, 0.35)",
                padding: "5px 14px",
                borderRadius: "16px",
                marginBottom: "8px"
              }}
            >
              <Sparkles
                size={13}
                color={mode === "rebuild" ? "#C084FC" : "#60A5FA"}
                className={reducedMotion ? "" : "animate-spin"}
              />
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: "700",
                  color: mode === "rebuild" ? "#C084FC" : "#60A5FA",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em"
                }}
              >
                STAGE {currentIdx + 1} OF {activeStages.length}: {currentStage.label}
              </span>
            </div>
          )}

          <h3 style={{ fontSize: "18px", fontWeight: "700", color: "var(--color-text-primary, #F8FAFC)", margin: "2px 0 4px" }}>
            {title || defaultTitle}
          </h3>
          <p style={{ color: "var(--color-text-secondary, #94A3B8)", fontSize: "13px", margin: 0 }}>
            {status === "error"
              ? (errorMessage || "The operation encountered an unexpected issue. Please retry.")
              : currentStage.detail || subtitle || defaultSubtitle}
          </p>
        </div>

        {/* Linear Progress Bar */}
        <div
          style={{
            height: "5px",
            background: "rgba(30, 41, 59, 0.8)",
            borderRadius: "3px",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              height: "100%",
              width: status === "error" ? "100%" : `${progressPercent}%`,
              background: status === "error"
                ? "#EF4444"
                : mode === "rebuild"
                ? "linear-gradient(90deg, #8B5CF6, #EC4899, #10B981)"
                : "linear-gradient(90deg, #3B82F6, #06B6D4, #10B981)",
              borderRadius: "3px",
              transition: reducedMotion ? "none" : "width 0.4s ease-out"
            }}
          />
        </div>

        {/* Horizontal 3D Pipeline Stages Strip */}
        <div
          className="pipeline-stages-strip"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${activeStages.length}, 1fr)`,
            gap: "8px",
            position: "relative",
            padding: "8px 0"
          }}
        >
          {activeStages.map((stage, idx) => {
            const isCompleted = idx < currentIdx;
            const isCurrent = idx === currentIdx;
            const isPending = idx > currentIdx;
            const StageIcon = stage.icon || FileText;

            let borderColor = "rgba(255, 255, 255, 0.08)";
            let bgColor = "rgba(15, 23, 42, 0.5)";
            let iconColor = "#64748B";

            if (status === "error" && isCurrent) {
              borderColor = "rgba(239, 68, 68, 0.8)";
              bgColor = "rgba(239, 68, 68, 0.15)";
              iconColor = "#EF4444";
            } else if (isCompleted) {
              borderColor = "rgba(16, 185, 129, 0.5)";
              bgColor = "rgba(16, 185, 129, 0.12)";
              iconColor = "#10B981";
            } else if (isCurrent) {
              borderColor = mode === "rebuild" ? "rgba(139, 92, 246, 0.8)" : "rgba(59, 130, 246, 0.8)";
              bgColor = mode === "rebuild" ? "rgba(139, 92, 246, 0.2)" : "rgba(59, 130, 246, 0.2)";
              iconColor = mode === "rebuild" ? "#C084FC" : "#60A5FA";
            }

            return (
              <div
                key={stage.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  textAlign: "center",
                  opacity: isPending && status !== "error" ? 0.45 : 1,
                  transition: "all 0.3s ease"
                }}
              >
                {/* Node Orb */}
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: bgColor,
                    border: `1.5px solid ${borderColor}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    boxShadow: isCurrent && !reducedMotion
                      ? `0 0 12px ${mode === "rebuild" ? "rgba(139, 92, 246, 0.4)" : "rgba(59, 130, 246, 0.4)"}`
                      : "none",
                    transform: isCurrent && !reducedMotion ? "scale(1.1)" : "scale(1)",
                    transition: "transform 0.3s ease, border-color 0.3s ease"
                  }}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={16} color="#10B981" />
                  ) : (
                    <StageIcon size={14} color={iconColor} />
                  )}
                </div>

                {/* Node Label */}
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: isCurrent ? "700" : "500",
                    color: isCurrent
                      ? "var(--color-text-primary, #F8FAFC)"
                      : isCompleted
                      ? "#10B981"
                      : "#64748B",
                    lineHeight: 1.2,
                    maxWidth: "80px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap"
                  }}
                  title={stage.label}
                >
                  {stage.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* Error Retry CTA */}
        {status === "error" && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              marginTop: "4px"
            }}
          >
            {onRetry && (
              <button
                onClick={onRetry}
                className="main-process-button"
                style={{
                  padding: "10px 22px",
                  fontSize: "13px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "linear-gradient(90deg, #3B82F6, #2563EB)"
                }}
              >
                <RefreshCw size={14} />
                <span>Try Again</span>
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                style={{
                  padding: "10px 18px",
                  fontSize: "13px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  background: "transparent",
                  color: "#94A3B8",
                  cursor: "pointer"
                }}
              >
                Dismiss
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
