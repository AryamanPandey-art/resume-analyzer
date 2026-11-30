import React, { useState, useEffect } from "react";
import { FileText, Target, Sparkles, CheckCircle2, Layers } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function ResumeVsJdsWorkspace({
  resumeFile,
  jdFiles = [],
  isMatching = false,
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

  // Display actual uploaded JDs, or fallback placeholder slots if none yet
  const displayJds = jdFiles.length > 0
    ? jdFiles.map((f, i) => ({
        id: i,
        name: f.name || `JD ${i + 1}`,
        size: f.size ? `${(f.size / 1024).toFixed(0)} KB` : "PDF",
        uploaded: true,
        rankData: result?.ranks?.find((r) => r.jdName === f.name || r.jdName?.includes(f.name))
      }))
    : [
        { id: 0, name: "Target Requisition 1", size: "Awaiting PDF", uploaded: false },
        { id: 1, name: "Target Requisition 2", size: "Awaiting PDF", uploaded: false }
      ];

  return (
    <div
      className="resume-vs-jds-workspace"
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
        minHeight: "260px",
        perspective: "1200px",
        boxSizing: "border-box"
      }}
    >
      {/* Workspace Header Status */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", color: isMatching ? "#34D399" : "#38BDF8" }}>
          {isMatching ? "Scanning Multi-Requisition Alignment..." : "Multi-Requisition Neural Alignment Workspace"}
        </span>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isMatching ? "#34D399" : "#38BDF8", boxShadow: `0 0 8px ${isMatching ? "#34D399" : "#38BDF8"}` }} />
      </div>

      <div
        className="jds-stage-layout"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: "840px",
          gap: "24px",
          flexWrap: "wrap"
        }}
      >
        {/* Central Candidate Resume 3D Document */}
        <div
          className="central-resume-doc"
          style={{
            flex: "0 0 240px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
            border: "1px solid rgba(59, 130, 246, 0.45)",
            borderRadius: "14px",
            padding: "18px",
            boxShadow: isHovered
              ? "0 20px 45px rgba(0, 0, 0, 0.6), 0 0 24px rgba(37, 99, 235, 0.2)"
              : "0 12px 30px rgba(0, 0, 0, 0.45)",
            transformStyle: "preserve-3d",
            transform: reducedMotion
              ? "none"
              : isHovered
              ? "rotateX(8deg) rotateY(-8deg) translateY(-4px)"
              : "rotateX(6deg) rotateY(-6deg)",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <ScanBeam active={!reducedMotion} intensity={isMatching ? "high" : "subtle"} speed={isMatching ? "fast" : "normal"} />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "22px", height: "22px", borderRadius: "5px", background: "rgba(59, 130, 246, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FileText size={13} color="#60A5FA" />
              </div>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#F8FAFC" }}>Primary Resume</span>
            </div>
            <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(16, 185, 129, 0.15)", color: "#34D399", borderRadius: "4px", fontWeight: "600" }}>
              {resumeFile ? "LOADED" : "AWAITING"}
            </span>
          </div>

          <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: "500" }}>
            {resumeFile ? resumeFile.name : "Select Candidate PDF"}
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" }}>
            <div style={{ width: "95%", height: "4px", background: "rgba(59, 130, 246, 0.35)", borderRadius: "2px" }} />
            <div style={{ width: "80%", height: "4px", background: "rgba(226, 232, 240, 0.2)", borderRadius: "2px" }} />
            <div style={{ width: "88%", height: "4px", background: "rgba(59, 130, 246, 0.25)", borderRadius: "2px" }} />
          </div>

          <div style={{ display: "flex", gap: "6px" }}>
            <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "4px" }}>Core Skills</span>
            <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(16, 185, 129, 0.15)", color: "#6EE7B7", borderRadius: "4px" }}>Experience</span>
          </div>
        </div>

        {/* Central Connector Branch Hub */}
        <div
          className="connector-hub"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            minWidth: "100px"
          }}
        >
          <div
            style={{
              padding: "8px 12px",
              borderRadius: "20px",
              background: "rgba(14, 165, 233, 0.15)",
              border: "1px solid rgba(14, 165, 233, 0.4)",
              color: "#38BDF8",
              fontSize: "10px",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              gap: "5px",
              boxShadow: "0 0 14px rgba(14, 165, 233, 0.2)"
            }}
          >
            <Sparkles size={11} color="#38BDF8" />
            MULTI-MATCH
          </div>
          <div style={{ width: "2px", height: "40px", background: "linear-gradient(180deg, #3B82F6, #38BDF8, #10B981)" }} />
          <span style={{ fontSize: "9px", color: "var(--text-muted)", fontWeight: "600" }}>
            {displayJds.length} Target{displayJds.length > 1 ? "s" : ""}
          </span>
        </div>

        {/* Satellite Target JD Cards */}
        <div
          className="satellite-jds-column"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            flex: "1 1 260px",
            maxWidth: "340px"
          }}
        >
          {displayJds.map((jd, idx) => {
            const hasScore = jd.rankData?.score !== undefined;
            return (
              <div
                key={jd.id}
                className="satellite-jd-card"
                style={{
                  background: jd.uploaded ? "rgba(20, 27, 45, 0.95)" : "rgba(15, 23, 42, 0.5)",
                  border: jd.uploaded ? "1px solid rgba(14, 165, 233, 0.35)" : "1px dashed rgba(255, 255, 255, 0.12)",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  boxShadow: jd.uploaded ? "0 6px 18px rgba(0, 0, 0, 0.35)" : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transformStyle: "preserve-3d",
                  transform: reducedMotion ? "none" : isHovered ? "rotateX(4deg) translateY(-2px)" : "rotateX(2deg)",
                  transition: "transform 0.3s ease, border-color 0.3s ease",
                  position: "relative",
                  overflow: "hidden"
                }}
              >
                {jd.uploaded && <ScanBeam active={!reducedMotion} intensity="subtle" speed="normal" />}
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "20px", height: "20px", borderRadius: "4px", background: jd.uploaded ? "rgba(14, 165, 233, 0.2)" : "rgba(255, 255, 255, 0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Target size={11} color={jd.uploaded ? "#38BDF8" : "#94A3B8"} />
                  </div>
                  <div>
                    <span style={{ fontSize: "11px", fontWeight: "700", color: jd.uploaded ? "#F8FAFC" : "var(--text-muted)", display: "block", maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {jd.name}
                    </span>
                    <span style={{ fontSize: "9px", color: "var(--text-muted)" }}>{jd.size}</span>
                  </div>
                </div>

                {hasScore ? (
                  <div style={{ padding: "2px 8px", background: "rgba(16, 185, 129, 0.2)", border: "1px solid rgba(16, 185, 129, 0.4)", borderRadius: "10px", color: "#34D399", fontSize: "10px", fontWeight: "700" }}>
                    {jd.rankData.score}% MATCH
                  </div>
                ) : (
                  <span style={{ fontSize: "9px", fontWeight: "600", color: jd.uploaded ? "#38BDF8" : "var(--text-muted)", background: jd.uploaded ? "rgba(14, 165, 233, 0.15)" : "transparent", padding: "2px 6px", borderRadius: "4px" }}>
                    {jd.uploaded ? "READY" : "SLOT " + (idx + 1)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
