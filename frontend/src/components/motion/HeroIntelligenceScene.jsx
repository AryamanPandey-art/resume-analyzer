import React, { useState, useEffect } from "react";
import { TrendingUp, Award, Target, Sparkles, ShieldCheck, Briefcase, FileCode2, Key } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function HeroIntelligenceScene() {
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
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setIsHovered(false);
  };

  return (
    <div
      className="hero-intel-scene-wrapper"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1200px",
        minHeight: "180px",
        padding: "20px 40px",
        userSelect: "none"
      }}
    >
      {/* 3D Perspective Glowing Concentric Rings (Pedestal) */}
      <div
        className="hero-pedestal-rings"
        style={{
          position: "absolute",
          bottom: "10px",
          width: "260px",
          height: "90px",
          borderRadius: "50%",
          transform: "rotateX(72deg)",
          transformStyle: "preserve-3d",
          pointerEvents: "none",
          zIndex: 1
        }}
      >
        {/* Outer Ring */}
        <div
          style={{
            position: "absolute",
            inset: "-20px",
            borderRadius: "50%",
            border: "2px solid rgba(59, 130, 246, 0.35)",
            boxShadow: "0 0 25px rgba(59, 130, 246, 0.4), inset 0 0 20px rgba(59, 130, 246, 0.2)",
            animation: reducedMotion ? "none" : "pulseRing 4s ease-in-out infinite alternate"
          }}
        />
        {/* Middle Ring */}
        <div
          style={{
            position: "absolute",
            inset: "8px",
            borderRadius: "50%",
            border: "1.5px dashed rgba(6, 182, 212, 0.45)",
            boxShadow: "0 0 16px rgba(6, 182, 212, 0.3)",
            animation: reducedMotion ? "none" : "spinRing 24s linear infinite"
          }}
        />
        {/* Inner Core Glow */}
        <div
          style={{
            position: "absolute",
            inset: "26px",
            borderRadius: "50%",
            background: "radial-gradient(ellipse at center, rgba(59, 130, 246, 0.35) 0%, rgba(6, 182, 212, 0.15) 50%, transparent 80%)",
            filter: "blur(6px)"
          }}
        />
      </div>

      {/* 3D Floating Resume Document */}
      <div
        className="hero-intel-doc"
        style={{
          width: "190px",
          background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
          border: isHovered ? "1px solid rgba(59, 130, 246, 0.65)" : "1px solid rgba(59, 130, 246, 0.35)",
          borderRadius: "12px",
          padding: "16px",
          boxShadow: isHovered
            ? "0 24px 50px -10px rgba(0, 0, 0, 0.7), 0 0 35px rgba(37, 99, 235, 0.28)"
            : "0 18px 40px -10px rgba(0, 0, 0, 0.6), 0 0 22px rgba(37, 99, 235, 0.16)",
          transformStyle: "preserve-3d",
          transform: reducedMotion
            ? "none"
            : `rotateX(${7 + mousePos.y}deg) rotateY(${-8 + mousePos.x}deg) translateY(${isHovered ? "-6px" : "0px"})`,
          transition: "transform 0.25s ease-out, box-shadow 0.3s ease, border-color 0.3s ease",
          position: "relative",
          overflow: "hidden",
          zIndex: 3
        }}
      >
        <ScanBeam active={!reducedMotion} intensity={isHovered ? "normal" : "subtle"} speed="normal" />

        {/* Document Header Representation */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "18px", height: "18px", borderRadius: "4px", background: "rgba(59, 130, 246, 0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ShieldCheck size={11} color="#60A5FA" />
            </div>
            <div>
              <div style={{ width: "50px", height: "5px", background: "#60A5FA", borderRadius: "2px" }} />
              <div style={{ width: "32px", height: "3px", background: "rgba(148, 163, 184, 0.4)", borderRadius: "2px", marginTop: "3px" }} />
            </div>
          </div>
          <span style={{ fontSize: "8px", fontWeight: "700", color: "#10B981", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.3)", padding: "2px 5px", borderRadius: "10px", display: "inline-flex", alignItems: "center", gap: "3px" }}>
            <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#10B981", boxShadow: "0 0 4px #10B981" }} />
            AI SCAN
          </span>
        </div>

        {/* Realistic Resume Body Skeleton Lines */}
        <div style={{ display: "flex", flexDirection: "column", gap: "5px", marginBottom: "10px" }}>
          <div style={{ width: "95%", height: "4px", background: "rgba(226, 232, 240, 0.35)", borderRadius: "2px" }} />
          <div style={{ width: "78%", height: "4px", background: "rgba(226, 232, 240, 0.22)", borderRadius: "2px" }} />
          <div style={{ width: "88%", height: "4px", background: "rgba(226, 232, 240, 0.28)", borderRadius: "2px" }} />
        </div>

        {/* Section: Experience & Metrics */}
        <div style={{ background: "rgba(59, 130, 246, 0.08)", border: "1px solid rgba(59, 130, 246, 0.2)", borderRadius: "6px", padding: "6px 8px", marginBottom: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
            <span style={{ fontSize: "8px", fontWeight: "700", color: "#93C5FD", textTransform: "uppercase", letterSpacing: "0.5px" }}>EXPERIENCE</span>
            <Sparkles size={8} color="#60A5FA" />
          </div>
          <div style={{ width: "85%", height: "3px", background: "rgba(148, 163, 184, 0.3)", borderRadius: "2px", marginBottom: "3px" }} />
          <div style={{ width: "65%", height: "3px", background: "rgba(148, 163, 184, 0.2)", borderRadius: "2px" }} />
        </div>

        {/* Section: Micro Skills Tags */}
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(59, 130, 246, 0.18)", color: "#93C5FD", borderRadius: "3px", fontWeight: "600" }}>STAR</span>
          <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(16, 185, 129, 0.18)", color: "#6EE7B7", borderRadius: "3px", fontWeight: "600" }}>ATS 2.0</span>
          <span style={{ fontSize: "8px", padding: "1px 5px", background: "rgba(139, 92, 246, 0.18)", color: "#C084FC", borderRadius: "3px", fontWeight: "600" }}>Quantified</span>
        </div>
      </div>

      {/* Floating Holographic Metadata Labels (Connected per Reference Screen 1) */}
      
      {/* 1. SKILLS Node (Top Left) */}
      <div
        className="hero-intel-pill hero-pill-skills"
        style={{
          position: "absolute",
          top: "8px",
          left: "-42px",
          background: "rgba(15, 23, 42, 0.94)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(59, 130, 246, 0.5)",
          borderRadius: "18px",
          padding: "4px 10px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "11px",
          fontWeight: "700",
          color: "#60A5FA",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.4), 0 0 12px rgba(59, 130, 246, 0.2)",
          transform: reducedMotion ? "none" : isHovered ? "translateX(-4px) translateY(-2px)" : "none",
          transition: "transform 0.3s ease",
          zIndex: 4
        }}
      >
        <Award size={12} color="#60A5FA" />
        <span>SKILLS</span>
      </div>

      {/* 2. EXPERIENCE Node (Middle Left) */}
      <div
        className="hero-intel-pill hero-pill-experience"
        style={{
          position: "absolute",
          top: "62px",
          left: "-56px",
          background: "rgba(15, 23, 42, 0.94)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(139, 92, 246, 0.5)",
          borderRadius: "18px",
          padding: "4px 10px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "11px",
          fontWeight: "700",
          color: "#C084FC",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.4), 0 0 12px rgba(139, 92, 246, 0.2)",
          transform: reducedMotion ? "none" : isHovered ? "translateX(-5px)" : "none",
          transition: "transform 0.3s ease",
          zIndex: 4
        }}
      >
        <Briefcase size={12} color="#C084FC" />
        <span>EXPERIENCE</span>
      </div>

      {/* 3. PROJECTS Node (Bottom Left) */}
      <div
        className="hero-intel-pill hero-pill-projects"
        style={{
          position: "absolute",
          bottom: "16px",
          left: "-40px",
          background: "rgba(15, 23, 42, 0.94)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(6, 182, 212, 0.5)",
          borderRadius: "18px",
          padding: "4px 10px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "11px",
          fontWeight: "700",
          color: "#22D3EE",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.4), 0 0 12px rgba(6, 182, 212, 0.2)",
          transform: reducedMotion ? "none" : isHovered ? "translateX(-4px) translateY(2px)" : "none",
          transition: "transform 0.3s ease",
          zIndex: 4
        }}
      >
        <FileCode2 size={12} color="#22D3EE" />
        <span>PROJECTS</span>
      </div>

      {/* 4. Prominent ATS SCORE 92% Orb Badge (Right) */}
      <div
        className="hero-intel-pill hero-pill-ats-orb"
        style={{
          position: "absolute",
          top: "35px",
          right: "-48px",
          width: "74px",
          height: "74px",
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 35%, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98))",
          border: "2px solid #10B981",
          boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5), 0 0 25px rgba(16, 185, 129, 0.4)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: reducedMotion ? "none" : isHovered ? "translateY(-4px) scale(1.06)" : "none",
          transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          zIndex: 5
        }}
      >
        <div style={{ position: "absolute", inset: "3px", borderRadius: "50%", border: "1px dashed rgba(16, 185, 129, 0.4)" }} />
        <span style={{ fontSize: "9px", fontWeight: "700", color: "#34D399", letterSpacing: "0.5px" }}>ATS SCORE</span>
        <span style={{ fontSize: "20px", fontWeight: "800", color: "#FFFFFF", lineHeight: 1, textShadow: "0 0 10px rgba(16, 185, 129, 0.6)" }}>
          92%
        </span>
      </div>

      {/* 5. KEYWORDS Node (Bottom Right) */}
      <div
        className="hero-intel-pill hero-pill-keywords"
        style={{
          position: "absolute",
          bottom: "12px",
          right: "-32px",
          background: "rgba(15, 23, 42, 0.94)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(245, 158, 11, 0.5)",
          borderRadius: "18px",
          padding: "4px 10px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "11px",
          fontWeight: "700",
          color: "#FBBF24",
          boxShadow: "0 6px 18px rgba(0, 0, 0, 0.4), 0 0 12px rgba(245, 158, 11, 0.2)",
          transform: reducedMotion ? "none" : isHovered ? "translateX(4px)" : "none",
          transition: "transform 0.3s ease",
          zIndex: 4
        }}
      >
        <Key size={12} color="#FBBF24" />
        <span>KEYWORDS</span>
      </div>
    </div>
  );
}
