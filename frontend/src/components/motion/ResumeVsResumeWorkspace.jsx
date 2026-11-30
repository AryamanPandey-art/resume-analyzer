import React, { useState, useEffect } from "react";
import { FileText, TrendingUp, Award, Briefcase, GraduationCap, Sparkles } from "lucide-react";
import ScanBeam from "./ScanBeam";
import IntelligenceNode from "./IntelligenceNode";

export default function ResumeVsResumeWorkspace({
  fileA,
  fileB,
  isComparing = false
}) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const docATransform = reducedMotion
    ? "none"
    : isComparing
    ? "translateX(45px) rotateY(6deg) scale(1.05)"
    : isHovered
    ? "rotateX(8deg) rotateY(-8deg) translateY(-4px)"
    : "rotateX(6deg) rotateY(-10deg)";

  const docBTransform = reducedMotion
    ? "none"
    : isComparing
    ? "translateX(-45px) rotateY(-6deg) scale(1.05)"
    : isHovered
    ? "rotateX(8deg) rotateY(8deg) translateY(-4px)"
    : "rotateX(6deg) rotateY(10deg)";

  return (
    <div
      className="resume-vs-resume-workspace"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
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
        minHeight: "260px",
        perspective: "1200px",
        boxSizing: "border-box"
      }}
    >
      {/* Header Stage Label */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "18px" }}>
        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: isComparing ? "#10B981" : "#60A5FA" }}>
          {isComparing ? "Comparative Intelligence Synthesis Active..." : "Candidate A vs Candidate B Comparative Workspace"}
        </span>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isComparing ? "#10B981" : "#60A5FA", boxShadow: `0 0 8px ${isComparing ? "#10B981" : "#60A5FA"}` }} />
      </div>

      <div
        className="vs-stage-container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: "800px",
          gap: isComparing ? "12px" : "32px",
          transition: "gap 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
          flexWrap: "wrap"
        }}
      >
        {/* Document A Card */}
        <div
          className="vs-doc-card doc-a"
          style={{
            flex: "0 0 220px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
            border: "1px solid rgba(59, 130, 246, 0.4)",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: isHovered
              ? "0 18px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(37, 99, 235, 0.2)"
              : "0 10px 25px rgba(0, 0, 0, 0.4)",
            transformStyle: "preserve-3d",
            transform: docATransform,
            transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <ScanBeam active={!reducedMotion} intensity={isComparing ? "high" : "subtle"} speed={isComparing ? "fast" : "normal"} />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "5px", background: "rgba(59, 130, 246, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FileText size={12} color="#60A5FA" />
              </div>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#F8FAFC" }}>Resume A</span>
            </div>
            <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "4px", fontWeight: "600" }}>
              {fileA ? "READY" : "AWAITING"}
            </span>
          </div>

          <p style={{ margin: "0 0 8px 0", fontSize: "11px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {fileA ? fileA.name : "Select Candidate A"}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ width: "90%", height: "3px", background: "rgba(59, 130, 246, 0.3)", borderRadius: "2px" }} />
            <div style={{ width: "75%", height: "3px", background: "rgba(226, 232, 240, 0.2)", borderRadius: "2px" }} />
            <div style={{ width: "80%", height: "3px", background: "rgba(59, 130, 246, 0.2)", borderRadius: "2px" }} />
          </div>
        </div>

        {/* Center Comparison Core with Nodes */}
        <div
          className="vs-center-core"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            minWidth: "160px"
          }}
        >
          {/* Animated bridge line */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
            <div style={{ height: "2px", flex: 1, background: "linear-gradient(90deg, #3B82F6, #8B5CF6)" }} />
            <div
              style={{
                padding: "6px 12px",
                borderRadius: "20px",
                background: "rgba(139, 92, 246, 0.15)",
                border: "1px solid rgba(139, 92, 246, 0.4)",
                color: "#C084FC",
                fontSize: "11px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "5px"
              }}
            >
              <Sparkles size={12} color="#C084FC" />
              COMPARE
            </div>
            <div style={{ height: "2px", flex: 1, background: "linear-gradient(90deg, #8B5CF6, #06B6D4)" }} />
          </div>

          {/* 4 Comparison Intelligence Nodes */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", width: "100%" }}>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(59, 130, 246, 0.3)", borderRadius: "6px", padding: "4px 8px", display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: "#93C5FD", fontWeight: "600" }}>
              <Award size={10} color="#60A5FA" />
              <span>Skills</span>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(16, 185, 129, 0.3)", borderRadius: "6px", padding: "4px 8px", display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: "#6EE7B7", fontWeight: "600" }}>
              <TrendingUp size={10} color="#34D399" />
              <span>ATS</span>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(245, 158, 11, 0.3)", borderRadius: "6px", padding: "4px 8px", display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: "#FCD34D", fontWeight: "600" }}>
              <Briefcase size={10} color="#FBBF24" />
              <span>Experience</span>
            </div>
            <div style={{ background: "rgba(15, 23, 42, 0.8)", border: "1px solid rgba(139, 92, 246, 0.3)", borderRadius: "6px", padding: "4px 8px", display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: "#C084FC", fontWeight: "600" }}>
              <GraduationCap size={10} color="#A78BFA" />
              <span>Education</span>
            </div>
          </div>
        </div>

        {/* Document B Card */}
        <div
          className="vs-doc-card doc-b"
          style={{
            flex: "0 0 220px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
            border: "1px solid rgba(139, 92, 246, 0.4)",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: isHovered
              ? "0 18px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(139, 92, 246, 0.2)"
              : "0 10px 25px rgba(0, 0, 0, 0.4)",
            transformStyle: "preserve-3d",
            transform: docBTransform,
            transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <ScanBeam active={!reducedMotion} intensity={isComparing ? "high" : "subtle"} speed={isComparing ? "fast" : "normal"} />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "5px", background: "rgba(139, 92, 246, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FileText size={12} color="#A78BFA" />
              </div>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#F8FAFC" }}>Resume B</span>
            </div>
            <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(139, 92, 246, 0.15)", color: "#C084FC", borderRadius: "4px", fontWeight: "600" }}>
              {fileB ? "READY" : "AWAITING"}
            </span>
          </div>

          <p style={{ margin: "0 0 8px 0", fontSize: "11px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {fileB ? fileB.name : "Select Candidate B"}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ width: "90%", height: "3px", background: "rgba(139, 92, 246, 0.3)", borderRadius: "2px" }} />
            <div style={{ width: "75%", height: "3px", background: "rgba(226, 232, 240, 0.2)", borderRadius: "2px" }} />
            <div style={{ width: "80%", height: "3px", background: "rgba(139, 92, 246, 0.2)", borderRadius: "2px" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
