import React, { useState, useEffect } from "react";
import { Briefcase, Users, Target, Award, Sparkles, CheckCircle2, FileText, ArrowRight, TrendingUp } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function RecruiterIntelligenceHero({
  requisitionTitle = "Software Engineering Requisition",
  candidateCount = 4,
  bestMatchScore = 92
}) {
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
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

  return (
    <div
      className="recruiter-intel-hero-container"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        width: "100%",
        padding: "24px 20px",
        marginBottom: "28px",
        background: "rgba(15, 23, 42, 0.45)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "20px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1200px",
        boxSizing: "border-box"
      }}
    >
      {/* Top Requisition Pipeline Sequence */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "22px", flexWrap: "wrap", justifyContent: "center" }}>
        {["JD", "Requirements", "Candidate Pool", "Matching", "Ranking"].map((step, idx) => (
          <React.Fragment key={idx}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: idx === 3 || idx === 4 ? "#10B981" : "#60A5FA",
                background: idx === 3 || idx === 4 ? "rgba(16, 185, 129, 0.12)" : "rgba(59, 130, 246, 0.12)",
                padding: "3px 8px",
                borderRadius: "6px",
                border: idx === 3 || idx === 4 ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(59, 130, 246, 0.3)"
              }}
            >
              {step}
            </span>
            {idx < 4 && <ArrowRight size={12} color="#64748B" />}
          </React.Fragment>
        ))}
      </div>

      {/* 3D Requisition & Candidate Pool Orbit Stage */}
      <div
        className="recruiter-hero-stage"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "780px",
          minHeight: "220px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        {/* Animated Connection Lines (SVG) */}
        {!reducedMotion && (
          <svg
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              zIndex: 1
            }}
          >
            <line x1="22%" y1="35%" x2="50%" y2="50%" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="1.5" strokeDasharray="4 4" className="data-path-animated" />
            <line x1="24%" y1="75%" x2="50%" y2="50%" stroke="rgba(139, 92, 246, 0.4)" strokeWidth="1.5" strokeDasharray="4 4" className="data-path-animated" />
            <line x1="78%" y1="35%" x2="50%" y2="50%" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" strokeDasharray="4 4" className="data-path-animated" />
            <line x1="76%" y1="75%" x2="50%" y2="50%" stroke="rgba(6, 182, 212, 0.4)" strokeWidth="1.5" strokeDasharray="4 4" className="data-path-animated" />
          </svg>
        )}

        {/* Satellite Candidate Mini-Resumes (Left Side) */}
        <div
          className="satellite-candidate cand-1"
          style={{
            position: "absolute",
            left: "8%",
            top: "15%",
            width: "140px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.95), rgba(12, 17, 28, 0.92))",
            border: "1px solid rgba(59, 130, 246, 0.35)",
            borderRadius: "10px",
            padding: "10px",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.45)",
            transform: reducedMotion ? "none" : `rotateY(14deg) rotateX(4deg) translateY(${isHovered ? "-4px" : "0"})`,
            transition: "transform 0.3s ease",
            zIndex: 3
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#F8FAFC" }}>Candidate #1</span>
            <span style={{ fontSize: "9px", fontWeight: "700", color: "#34D399" }}>92% FIT</span>
          </div>
          <div style={{ width: "85%", height: "3px", background: "rgba(96, 165, 250, 0.3)", borderRadius: "2px", marginBottom: "3px" }} />
          <div style={{ width: "65%", height: "3px", background: "rgba(96, 165, 250, 0.2)", borderRadius: "2px" }} />
        </div>

        <div
          className="satellite-candidate cand-2"
          style={{
            position: "absolute",
            left: "10%",
            bottom: "10%",
            width: "140px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.95), rgba(12, 17, 28, 0.92))",
            border: "1px solid rgba(139, 92, 246, 0.35)",
            borderRadius: "10px",
            padding: "10px",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.45)",
            transform: reducedMotion ? "none" : `rotateY(16deg) rotateX(-4deg) translateY(${isHovered ? "4px" : "0"})`,
            transition: "transform 0.3s ease",
            zIndex: 3
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#F8FAFC" }}>Candidate #2</span>
            <span style={{ fontSize: "9px", fontWeight: "700", color: "#60A5FA" }}>87% FIT</span>
          </div>
          <div style={{ width: "90%", height: "3px", background: "rgba(167, 139, 250, 0.3)", borderRadius: "2px", marginBottom: "3px" }} />
          <div style={{ width: "70%", height: "3px", background: "rgba(167, 139, 250, 0.2)", borderRadius: "2px" }} />
        </div>

        {/* Center: 3D Requisition Document (Job Description) */}
        <div
          className="central-jd-doc"
          style={{
            width: "210px",
            background: "linear-gradient(150deg, rgba(24, 32, 54, 0.98), rgba(15, 23, 42, 0.96))",
            border: "1.5px solid rgba(6, 182, 212, 0.6)",
            borderRadius: "14px",
            padding: "18px",
            boxShadow: isHovered
              ? "0 20px 45px rgba(0, 0, 0, 0.65), 0 0 30px rgba(6, 182, 212, 0.3)"
              : "0 14px 35px rgba(0, 0, 0, 0.5), 0 0 20px rgba(6, 182, 212, 0.18)",
            transformStyle: "preserve-3d",
            transform: reducedMotion
              ? "none"
              : `rotateX(${6 + mousePos.y}deg) rotateY(${mousePos.x}deg) scale(${isHovered ? 1.04 : 1})`,
            transition: "transform 0.25s ease-out, box-shadow 0.3s ease",
            position: "relative",
            overflow: "hidden",
            zIndex: 5
          }}
        >
          <ScanBeam active={!reducedMotion} intensity="normal" speed="normal" />

          {/* JD Header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "5px", background: "rgba(6, 182, 212, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Target size={12} color="#22D3EE" />
              </div>
              <span style={{ fontSize: "11px", fontWeight: "800", color: "#22D3EE", letterSpacing: "0.5px" }}>
                JOB DESCRIPTION
              </span>
            </div>
            <span style={{ fontSize: "8px", fontWeight: "700", color: "#34D399", background: "rgba(16, 185, 129, 0.15)", padding: "2px 6px", borderRadius: "4px" }}>
              ACTIVE
            </span>
          </div>

          <h4 style={{ margin: "0 0 8px 0", fontSize: "12px", fontWeight: "700", color: "#F8FAFC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {requisitionTitle}
          </h4>

          {/* Blueprint Requirements Lines */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" }}>
            <div style={{ width: "95%", height: "4px", background: "rgba(6, 182, 212, 0.4)", borderRadius: "2px" }} />
            <div style={{ width: "80%", height: "4px", background: "rgba(148, 163, 184, 0.3)", borderRadius: "2px" }} />
            <div style={{ width: "88%", height: "4px", background: "rgba(148, 163, 184, 0.25)", borderRadius: "2px" }} />
          </div>

          {/* Requirements Badges */}
          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(6, 182, 212, 0.15)", color: "#22D3EE", borderRadius: "3px", fontWeight: "600" }}>8 Req</span>
            <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(59, 130, 246, 0.15)", color: "#93C5FD", borderRadius: "3px", fontWeight: "600" }}>24 Keys</span>
            <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(16, 185, 129, 0.15)", color: "#6EE7B7", borderRadius: "3px", fontWeight: "600" }}>Ranked</span>
          </div>
        </div>

        {/* Satellite Candidate Mini-Resumes (Right Side) */}
        <div
          className="satellite-candidate cand-3"
          style={{
            position: "absolute",
            right: "8%",
            top: "15%",
            width: "140px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.95), rgba(12, 17, 28, 0.92))",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            borderRadius: "10px",
            padding: "10px",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.45)",
            transform: reducedMotion ? "none" : `rotateY(-14deg) rotateX(4deg) translateY(${isHovered ? "-4px" : "0"})`,
            transition: "transform 0.3s ease",
            zIndex: 3
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#F8FAFC" }}>Candidate #3</span>
            <span style={{ fontSize: "9px", fontWeight: "700", color: "#34D399" }}>78% FIT</span>
          </div>
          <div style={{ width: "80%", height: "3px", background: "rgba(52, 211, 153, 0.3)", borderRadius: "2px", marginBottom: "3px" }} />
          <div style={{ width: "60%", height: "3px", background: "rgba(52, 211, 153, 0.2)", borderRadius: "2px" }} />
        </div>

        <div
          className="satellite-candidate cand-4"
          style={{
            position: "absolute",
            right: "10%",
            bottom: "10%",
            width: "140px",
            background: "linear-gradient(150deg, rgba(20, 27, 45, 0.95), rgba(12, 17, 28, 0.92))",
            border: "1px solid rgba(245, 158, 11, 0.35)",
            borderRadius: "10px",
            padding: "10px",
            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.45)",
            transform: reducedMotion ? "none" : `rotateY(-16deg) rotateX(-4deg) translateY(${isHovered ? "4px" : "0"})`,
            transition: "transform 0.3s ease",
            zIndex: 3
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#F8FAFC" }}>Candidate #4</span>
            <span style={{ fontSize: "9px", fontWeight: "700", color: "#FBBF24" }}>72% FIT</span>
          </div>
          <div style={{ width: "85%", height: "3px", background: "rgba(245, 158, 11, 0.3)", borderRadius: "2px", marginBottom: "3px" }} />
          <div style={{ width: "65%", height: "3px", background: "rgba(245, 158, 11, 0.2)", borderRadius: "2px" }} />
        </div>
      </div>

      {/* Intelligence Floating Labels (Per Section 5: ROLE MATCH, SKILLS, EXPERIENCE, PROJECTS, ATS, FIT) */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center", marginTop: "18px", zIndex: 4 }}>
        {[
          { label: "ROLE MATCH", color: "#06B6D4" },
          { label: "SKILLS", color: "#3B82F6" },
          { label: "EXPERIENCE", color: "#8B5CF6" },
          { label: "PROJECTS", color: "#10B981" },
          { label: "ATS", color: "#34D399" },
          { label: "FIT", color: "#F59E0B" }
        ].map((item, idx) => (
          <span
            key={idx}
            style={{
              fontSize: "10px",
              fontWeight: "700",
              color: item.color,
              background: "rgba(15, 23, 42, 0.8)",
              border: `1px solid ${item.color}40`,
              padding: "3px 10px",
              borderRadius: "14px",
              boxShadow: `0 2px 8px ${item.color}20`
            }}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
