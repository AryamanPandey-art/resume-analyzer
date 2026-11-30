import React, { useState, useEffect } from "react";
import { FileText, Target, Sparkles, TrendingUp, Layers, Users } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function MultipleResumesVsJdWorkspace({
  jdFile,
  resumeFiles = [],
  isRanking = false,
  result = null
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

  // Adapt to uploaded resumes or show slots
  const displayResumes = resumeFiles.length > 0
    ? resumeFiles.map((f, i) => ({
        id: i,
        name: f.name || `Candidate ${i + 1}`,
        size: f.size ? `${(f.size / 1024).toFixed(0)} KB` : "PDF",
        uploaded: true,
        rankData: result?.leaderboard?.find((item) => item.candidateName === f.name || item.fileName === f.name)
      }))
    : [
        { id: 0, name: "Candidate Resume A", size: "Awaiting PDF", uploaded: false },
        { id: 1, name: "Candidate Resume B", size: "Awaiting PDF", uploaded: false },
        { id: 2, name: "Candidate Resume C", size: "Awaiting PDF", uploaded: false }
      ];

  return (
    <div
      className="leaderboard-visual-workspace"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: "100%",
        padding: "24px 20px",
        marginBottom: "24px",
        background: "rgba(15, 23, 42, 0.45)",
        border: "1px solid rgba(59, 130, 246, 0.2)",
        borderRadius: "18px",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "270px",
        perspective: "1200px",
        boxSizing: "border-box"
      }}
    >
      {/* Workspace Header Status */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: isRanking ? "#34D399" : "#60A5FA" }}>
          {isRanking ? "Executing Multi-Candidate Scoring Matrix..." : "Multi-Candidate Requisition Leaderboard Workspace"}
        </span>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isRanking ? "#34D399" : "#60A5FA", boxShadow: `0 0 8px ${isRanking ? "#34D399" : "#60A5FA"}` }} />
      </div>

      {/* TOP: Central Target Job Description Card */}
      <div
        className="leaderboard-top-jd-card"
        style={{
          width: "280px",
          background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
          border: "1px solid rgba(14, 165, 233, 0.45)",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.45)",
          transformStyle: "preserve-3d",
          transform: reducedMotion ? "none" : isHovered ? "rotateX(6deg) translateY(-2px)" : "rotateX(4deg)",
          transition: "transform 0.3s ease",
          position: "relative",
          overflow: "hidden",
          marginBottom: "12px",
          zIndex: 3
        }}
      >
        <ScanBeam active={!reducedMotion} intensity="subtle" speed="normal" />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "22px", height: "22px", borderRadius: "5px", background: "rgba(14, 165, 233, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Target size={12} color="#38BDF8" />
            </div>
            <div>
              <span style={{ fontSize: "9px", fontWeight: "700", color: "#38BDF8", textTransform: "uppercase" }}>Target Requisition</span>
              <p style={{ margin: 0, fontSize: "12px", fontWeight: "600", color: "#F8FAFC", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {jdFile ? jdFile.name : "Select Requisition (JD)"}
              </p>
            </div>
          </div>
          <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(14, 165, 233, 0.15)", color: "#7DD3FC", borderRadius: "4px", fontWeight: "600" }}>
            {jdFile ? "LOADED" : "AWAITING"}
          </span>
        </div>
      </div>

      {/* MID: Animated Split Hub */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", margin: "4px 0 16px 0" }}>
        <div style={{ width: "80px", height: "1px", background: "linear-gradient(90deg, transparent, #3B82F6)" }} />
        <div style={{ padding: "4px 10px", borderRadius: "12px", background: "rgba(59, 130, 246, 0.15)", border: "1px solid rgba(59, 130, 246, 0.35)", color: "#93C5FD", fontSize: "10px", fontWeight: "700", display: "flex", alignItems: "center", gap: "4px" }}>
          <Users size={10} color="#60A5FA" />
          <span>RANK POOL</span>
        </div>
        <div style={{ width: "80px", height: "1px", background: "linear-gradient(90deg, #3B82F6, transparent)" }} />
      </div>

      {/* BOTTOM: Branching Row of Candidate Mini-Resume Cards */}
      <div
        className="leaderboard-candidates-row"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          width: "100%",
          maxWidth: "800px",
          flexWrap: "wrap"
        }}
      >
        {displayResumes.map((cand, idx) => {
          const score = cand.rankData?.score || cand.rankData?.atsScore;
          return (
            <div
              key={cand.id}
              className="candidate-mini-card"
              style={{
                flex: "0 1 180px",
                background: cand.uploaded ? "linear-gradient(150deg, rgba(20, 27, 45, 0.95), rgba(12, 17, 28, 0.92))" : "rgba(15, 23, 42, 0.5)",
                border: cand.uploaded ? "1px solid rgba(59, 130, 246, 0.35)" : "1px dashed rgba(255, 255, 255, 0.12)",
                borderRadius: "10px",
                padding: "10px 12px",
                boxShadow: cand.uploaded ? "0 8px 20px rgba(0, 0, 0, 0.35)" : "none",
                transformStyle: "preserve-3d",
                transform: reducedMotion ? "none" : isHovered ? "rotateX(4deg) translateY(-2px)" : "rotateX(2deg)",
                transition: "transform 0.3s ease, border-color 0.3s ease",
                position: "relative",
                overflow: "hidden"
              }}
            >
              {cand.uploaded && <ScanBeam active={!reducedMotion} intensity="subtle" speed="normal" />}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                  <FileText size={11} color={cand.uploaded ? "#60A5FA" : "#94A3B8"} />
                  <span style={{ fontSize: "11px", fontWeight: "700", color: cand.uploaded ? "#F8FAFC" : "var(--text-muted)", maxWidth: "90px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {cand.name}
                  </span>
                </div>
                <span style={{ fontSize: "8px", color: "var(--text-muted)" }}>#{idx + 1}</span>
              </div>

              {score !== undefined ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(16, 185, 129, 0.15)", padding: "2px 6px", borderRadius: "4px" }}>
                  <span style={{ fontSize: "8px", fontWeight: "700", color: "#6EE7B7" }}>ATS SCORE</span>
                  <span style={{ fontSize: "11px", fontWeight: "800", color: "#34D399" }}>{score}%</span>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                  <div style={{ width: "85%", height: "3px", background: cand.uploaded ? "rgba(59, 130, 246, 0.3)" : "rgba(255, 255, 255, 0.08)", borderRadius: "2px" }} />
                  <div style={{ width: "65%", height: "3px", background: cand.uploaded ? "rgba(226, 232, 240, 0.2)" : "rgba(255, 255, 255, 0.05)", borderRadius: "2px" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
