import React, { useState, useEffect } from "react";
import { FileText, TrendingUp, Award, Target, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import ScanBeam from "./ScanBeam";
import IntelligenceNode from "./IntelligenceNode";
import DataConnection from "./DataConnection";

export default function SingleResumeVisualWorkspace({
  resumeFileName,
  jobFileName,
  hasJobDescription = false,
  isAnalyzing = false
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const hasResume = Boolean(resumeFileName);
  const hasJd = Boolean(jobFileName || hasJobDescription);
  const isBothConnected = hasResume && hasJd;

  return (
    <div
      className="single-resume-visual-workspace"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        width: "100%",
        padding: "24px 20px",
        marginBottom: "24px",
        background: "rgba(15, 23, 42, 0.4)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "18px",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "220px",
        perspective: "1200px",
        boxSizing: "border-box"
      }}
    >
      {/* Top Intelligence Stage Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: isBothConnected ? "#34D399" : "#60A5FA" }}>
          {isBothConnected ? "Document Intelligence Ready" : "Document → AI Understanding → Matching"}
        </span>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isBothConnected ? "#34D399" : "#60A5FA", boxShadow: `0 0 8px ${isBothConnected ? "#34D399" : "#60A5FA"}` }} />
      </div>

      {!isBothConnected ? (
        /* Empty / Single State: Central 3D Resume with Radiating Intelligence Nodes */
        <div
          className="central-intel-stage"
          style={{
            position: "relative",
            width: "100%",
            maxWidth: "420px",
            minHeight: "150px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          {/* Central 3D Floating Resume Document */}
          <div
            className="intel-doc-card-single"
            style={{
              width: "220px",
              background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
              border: "1px solid rgba(59, 130, 246, 0.4)",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: isHovered
                ? "0 20px 45px rgba(0, 0, 0, 0.6), 0 0 25px rgba(37, 99, 235, 0.2)"
                : "0 12px 30px rgba(0, 0, 0, 0.45), 0 0 15px rgba(37, 99, 235, 0.12)",
              transformStyle: "preserve-3d",
              transform: reducedMotion
                ? "none"
                : `rotateX(${6 + mousePos.y}deg) rotateY(${-4 + mousePos.x}deg) scale(${isHovered ? 1.04 : 1})`,
              transition: "transform 0.25s ease-out, box-shadow 0.25s ease",
              position: "relative",
              overflow: "hidden",
              zIndex: 3
            }}
          >
            <ScanBeam active={!reducedMotion} intensity={isHovered ? "normal" : "subtle"} speed="normal" />

            {/* Document Title Row */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <FileText size={15} color="#60A5FA" />
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#F8FAFC" }}>
                  {hasResume ? resumeFileName : "3D Resume"}
                </span>
              </div>
              <span style={{ fontSize: "9px", fontWeight: "700", color: "#10B981", background: "rgba(16, 185, 129, 0.15)", padding: "2px 6px", borderRadius: "4px" }}>
                {hasResume ? "UPLOADED" : "AI SCAN"}
              </span>
            </div>

            {/* Skeleton document lines */}
            <div style={{ display: "flex", flexDirection: "column", gap: "5px", marginBottom: "10px" }}>
              <div style={{ width: "90%", height: "4px", background: "rgba(226, 232, 240, 0.3)", borderRadius: "2px" }} />
              <div style={{ width: "75%", height: "4px", background: "rgba(226, 232, 240, 0.2)", borderRadius: "2px" }} />
              <div style={{ width: "85%", height: "4px", background: "rgba(226, 232, 240, 0.25)", borderRadius: "2px" }} />
              <div style={{ width: "60%", height: "4px", background: "rgba(226, 232, 240, 0.2)", borderRadius: "2px" }} />
            </div>

            {/* Micro Tags */}
            <div style={{ display: "flex", gap: "4px" }}>
              <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "3px" }}>STAR</span>
              <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "3px" }}>ATS 2.0</span>
              <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(16, 185, 129, 0.15)", color: "#6EE7B7", borderRadius: "3px" }}>Keywords</span>
            </div>
          </div>

          {/* Radiating Intelligence Nodes */}
          {/* Node 1: ATS Scorer */}
          <div
            style={{
              position: "absolute",
              top: "-8px",
              right: "10px",
              transform: reducedMotion ? "none" : `translateY(${isHovered ? "-4px" : "0"})`,
              transition: "transform 0.3s ease",
              zIndex: 4
            }}
          >
            <IntelligenceNode
              label="ATS Scorer"
              value="Multi-layer"
              type="ats"
              color="#10B981"
            />
          </div>

          {/* Node 2: Skills Radar */}
          <div
            style={{
              position: "absolute",
              bottom: "4px",
              left: "10px",
              transform: reducedMotion ? "none" : `translateY(${isHovered ? "4px" : "0"})`,
              transition: "transform 0.3s ease",
              zIndex: 4
            }}
          >
            <IntelligenceNode
              label="Skills Matrix"
              value="Semantic"
              type="skills"
              color="#3B82F6"
            />
          </div>

          {/* Node 3: JD Alignment */}
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "14px",
              transform: reducedMotion ? "none" : `translateX(${isHovered ? "-4px" : "0"})`,
              transition: "transform 0.3s ease",
              zIndex: 4
            }}
          >
            <IntelligenceNode
              label="JD Context"
              value="Requisition"
              type="jd"
              color="#0EA5E9"
            />
          </div>
        </div>
      ) : (
        /* Connected State: RESUME ──── AI MATCH ──── JD */
        <div
          className="connected-bridge-stage"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            maxWidth: "760px",
            gap: "16px",
            flexWrap: "wrap"
          }}
        >
          {/* Left: Resume 3D Card */}
          <div
            className="bridge-doc-card"
            style={{
              flex: "1 1 240px",
              background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
              border: "1px solid rgba(59, 130, 246, 0.5)",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4), 0 0 15px rgba(59, 130, 246, 0.15)",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <ScanBeam active={!reducedMotion} intensity="subtle" speed="normal" />
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <div style={{ width: "24px", height: "24px", borderRadius: "6px", background: "rgba(59, 130, 246, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FileText size={14} color="#60A5FA" />
              </div>
              <div>
                <span style={{ fontSize: "10px", fontWeight: "700", color: "#60A5FA", textTransform: "uppercase" }}>Candidate Resume</span>
                <p style={{ margin: 0, fontSize: "13px", fontWeight: "600", color: "#F8FAFC", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {resumeFileName}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(16, 185, 129, 0.15)", color: "#34D399", borderRadius: "4px", fontWeight: "600" }}>
                ✓ Parsed
              </span>
              <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "4px" }}>
                PDF Structure
              </span>
            </div>
          </div>

          {/* Center: Animated AI Match Connection Beam */}
          <div
            className="bridge-connection-center"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              flex: "0 0 160px"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
              <div style={{ height: "2px", flex: 1, background: "linear-gradient(90deg, #3B82F6, #10B981)" }} />
              <div
                style={{
                  padding: "6px 12px",
                  borderRadius: "20px",
                  background: "rgba(16, 185, 129, 0.15)",
                  border: "1px solid rgba(16, 185, 129, 0.4)",
                  color: "#34D399",
                  fontSize: "11px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  boxShadow: "0 0 12px rgba(16, 185, 129, 0.25)"
                }}
              >
                <Sparkles size={12} color="#34D399" />
                AI MATCH
              </div>
              <div style={{ height: "2px", flex: 1, background: "linear-gradient(90deg, #10B981, #0EA5E9)" }} />
            </div>
            <span style={{ fontSize: "10px", color: "var(--text-muted)", fontWeight: "600" }}>
              {isAnalyzing ? "Comparing Entities..." : "Ready to Analyze"}
            </span>
          </div>

          {/* Right: Job Description 3D Card */}
          <div
            className="bridge-doc-card"
            style={{
              flex: "1 1 240px",
              background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
              border: "1px solid rgba(14, 165, 233, 0.5)",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4), 0 0 15px rgba(14, 165, 233, 0.15)",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <ScanBeam active={!reducedMotion} intensity="subtle" speed="normal" />
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <div style={{ width: "24px", height: "24px", borderRadius: "6px", background: "rgba(14, 165, 233, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Target size={14} color="#38BDF8" />
              </div>
              <div>
                <span style={{ fontSize: "10px", fontWeight: "700", color: "#38BDF8", textTransform: "uppercase" }}>Job Requisition</span>
                <p style={{ margin: 0, fontSize: "13px", fontWeight: "600", color: "#F8FAFC", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {jobFileName || "Manual JD Context"}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "4px" }}>
              <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(16, 185, 129, 0.15)", color: "#34D399", borderRadius: "4px", fontWeight: "600" }}>
                ✓ Linked
              </span>
              <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(14, 165, 233, 0.15)", color: "#7DD3FC", borderRadius: "4px" }}>
                Skills Profile
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
