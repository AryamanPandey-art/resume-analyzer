import React, { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Target,
  Award,
  Briefcase,
  Zap,
  ShieldCheck
} from "lucide-react";
import IntelligenceNode from "./motion/IntelligenceNode";
import DataConnection from "./motion/DataConnection";
import ScanBeam from "./motion/ScanBeam";

export default function LoginVisual3D({ isAuthenticating = false }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });
  const [authStage, setAuthStage] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (!isAuthenticating) {
      setAuthStage(0);
      return;
    }

    setAuthStage(1);
    const t1 = setTimeout(() => setAuthStage(2), 450);
    const t2 = setTimeout(() => setAuthStage(3), 950);
    const t3 = setTimeout(() => setAuthStage(4), 1450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isAuthenticating]);

  const handleMouseMove = (e) => {
    if (reducedMotion || isAuthenticating) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -16;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    if (!isAuthenticating) {
      setMousePos({ x: 0, y: 0 });
    }
  };

  // Base 3D transform with continuous ambient float or accelerated forward zoom
  const cardTransform = isAuthenticating
    ? reducedMotion
      ? "scale(1.03)"
      : "rotateX(0deg) rotateY(0deg) scale(1.15) translateZ(85px)"
    : reducedMotion
    ? "none"
    : `rotateX(${7 + mousePos.y}deg) rotateY(${-9 + mousePos.x}deg)`;

  return (
    <div
      className={`login-3d-scene-container ${isAuthenticating ? "auth-animating" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: "1200px",
        width: "100%",
        maxWidth: "480px",
        margin: "0 auto",
        padding: "30px 16px",
        boxSizing: "border-box",
        position: "relative"
      }}
    >
      {/* Glowing Concentric Pedestal Rings */}
      <div
        className="hero-pedestal-rings"
        style={{
          position: "absolute",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%) rotateX(74deg)",
          width: "300px",
          height: "100px",
          borderRadius: "50%",
          transformStyle: "preserve-3d",
          pointerEvents: "none",
          zIndex: 1
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: "-15px",
            borderRadius: "50%",
            border: "2px solid rgba(59, 130, 246, 0.4)",
            boxShadow: "0 0 25px rgba(59, 130, 246, 0.45), inset 0 0 20px rgba(59, 130, 246, 0.25)"
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: "12px",
            borderRadius: "50%",
            border: "1.5px dashed rgba(6, 182, 212, 0.5)",
            boxShadow: "0 0 16px rgba(6, 182, 212, 0.35)"
          }}
        />
      </div>

      {/* Ambient Data Particles in Background */}
      {!reducedMotion && (
        <div className="ambient-particles-layer" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1 }}>
          <span className="ambient-particle p1" style={{ top: "15%", left: "10%", background: "#3B82F6" }} />
          <span className="ambient-particle p2" style={{ top: "25%", right: "12%", background: "#10B981" }} />
          <span className="ambient-particle p3" style={{ bottom: "20%", left: "18%", background: "#8B5CF6" }} />
          <span className="ambient-particle p4" style={{ bottom: "15%", right: "15%", background: "#F59E0B" }} />
        </div>
      )}

      {/* Floating Intelligence Nodes */}
      {/* 1. ATS Score Orb Node (Top-Right) */}
      <IntelligenceNode
        label="ATS Score"
        value="92%"
        type="ats"
        color="#10B981"
        x={280}
        y={-10}
        z={45}
        active={true}
        converging={isAuthenticating}
        pulse={authStage >= 2}
      />

      {/* 2. Skills Node (Top-Left) */}
      <IntelligenceNode
        label="SKILLS"
        value="18 Matched"
        type="skills"
        color="#3B82F6"
        x={-15}
        y={15}
        z={40}
        active={true}
        converging={isAuthenticating}
        pulse={authStage >= 2}
      />

      {/* 3. Experience Node (Middle-Left) */}
      <IntelligenceNode
        label="EXPERIENCE"
        value="Verified"
        type="experience"
        color="#8B5CF6"
        x={-25}
        y={170}
        z={35}
        active={true}
        converging={isAuthenticating}
        pulse={authStage >= 2}
      />

      {/* 4. Projects Node (Bottom-Left) */}
      <IntelligenceNode
        label="PROJECTS"
        value="4 Found"
        type="jd"
        color="#06B6D4"
        x={-15}
        y={300}
        z={35}
        active={true}
        converging={isAuthenticating}
        pulse={authStage >= 3}
      />

      {/* 5. Keywords Node (Bottom-Right) */}
      <IntelligenceNode
        label="KEYWORDS"
        value="24 Matched"
        type="experience"
        color="#F59E0B"
        x={270}
        y={300}
        z={40}
        active={true}
        converging={isAuthenticating}
        pulse={authStage >= 3}
      />

      {/* Subtle Data Connections between Nodes and Document */}
      {!reducedMotion && (
        <>
          <DataConnection startX={90} startY={45} endX={180} endY={90} color="#3B82F6" converging={isAuthenticating} />
          <DataConnection startX={320} startY={25} endX={250} endY={80} color="#10B981" converging={isAuthenticating} />
          <DataConnection startX={70} startY={190} endX={170} endY={180} color="#8B5CF6" converging={isAuthenticating} />
          <DataConnection startX={80} startY={320} endX={180} endY={260} color="#06B6D4" converging={isAuthenticating} />
          <DataConnection startX={310} startY={320} endX={240} endY={260} color="#F59E0B" converging={isAuthenticating} />
        </>
      )}

      {/* Auth Stage Overlay Status Badge */}
      {isAuthenticating && (
        <div
          className="auth-status-overlay-badge fade-in"
          style={{
            position: "absolute",
            top: "-18px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 40,
            background: "linear-gradient(135deg, #2563EB, #0F766E)",
            color: "#FFFFFF",
            padding: "7px 18px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "700",
            boxShadow: "0 8px 24px rgba(37, 99, 235, 0.45)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            whiteSpace: "nowrap"
          }}
        >
          <Zap size={14} className="animate-spin" />
          <span>
            {authStage === 1 && "Scanning Document Matrix..."}
            {authStage === 2 && "Activating Intelligence Nodes..."}
            {authStage === 3 && "Verifying Credentials & ATS Rules..."}
            {authStage >= 4 && "Authorizing Enterprise Session..."}
          </span>
        </div>
      )}

      {/* 3D Angled Document Canvas */}
      <div
        className={`doc-3d-canvas ${isAuthenticating ? "doc-auth-active" : ""}`}
        style={{
          transformStyle: "preserve-3d",
          transform: cardTransform,
          transition: reducedMotion
            ? "all 0.3s ease"
            : isAuthenticating
            ? "transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s ease"
            : "transform 0.2s ease-out",
          background: "linear-gradient(145deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.97))",
          border: isAuthenticating
            ? "2px solid #2563EB"
            : "1px solid rgba(59, 130, 246, 0.35)",
          borderRadius: "16px",
          padding: "24px 22px",
          boxShadow: isAuthenticating
            ? "0 35px 80px rgba(37, 99, 235, 0.45), 0 0 50px rgba(37, 99, 235, 0.3)"
            : "0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 35px rgba(59, 130, 246, 0.15)",
          position: "relative",
          overflow: "hidden",
          zIndex: 10
        }}
      >
        {/* Animated Laser Scanning Beam */}
        <ScanBeam
          active={!reducedMotion}
          intensity={isAuthenticating ? "high" : "normal"}
          speed={isAuthenticating ? "fast" : "normal"}
        />

        {/* Document Header representation */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FileText size={18} color="#60A5FA" />
              <span style={{ fontSize: "14px", fontWeight: "700", color: "#F8FAFC", letterSpacing: "0.02em" }}>
                RESUME INTELLIGENCE MATRIX
              </span>
            </div>
            <div style={{ height: "4px", width: "130px", background: "rgba(148, 163, 184, 0.35)", borderRadius: "2px", marginTop: "6px" }} />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: authStage >= 3 ? "rgba(16, 185, 129, 0.3)" : "rgba(16, 185, 129, 0.15)",
              border: authStage >= 3 ? "1px solid #10B981" : "1px solid rgba(16, 185, 129, 0.4)",
              padding: "4px 9px",
              borderRadius: "12px",
              transition: "all 0.3s ease"
            }}
          >
            <span className="live-dot" />
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#34D399" }}>
              {authStage >= 3 ? "SYSTEM READY" : "SCAN ACTIVE"}
            </span>
          </div>
        </div>

        {/* Abstract Document Skeleton Lines */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "18px" }}>
          <div style={{ height: "6px", width: "92%", background: isAuthenticating ? "rgba(59, 130, 246, 0.45)" : "rgba(148, 163, 184, 0.25)", borderRadius: "3px", transition: "all 0.3s ease" }} />
          <div style={{ height: "6px", width: "78%", background: isAuthenticating ? "rgba(59, 130, 246, 0.4)" : "rgba(148, 163, 184, 0.2)", borderRadius: "3px", transition: "all 0.3s ease" }} />
          <div style={{ height: "6px", width: "88%", background: isAuthenticating ? "rgba(59, 130, 246, 0.45)" : "rgba(148, 163, 184, 0.25)", borderRadius: "3px", transition: "all 0.3s ease" }} />
        </div>

        {/* Section Delimiter 1: Technical Skills */}
        <div style={{ borderTop: "1px dashed rgba(59, 130, 246, 0.25)", paddingTop: "12px", marginBottom: "14px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#93C5FD", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Technical Competencies
            </span>
            <span style={{ fontSize: "10px", color: authStage >= 2 ? "#34D399" : "#60A5FA", fontWeight: "600" }}>
              {authStage >= 2 ? "100% Validated" : "96% Verified"}
            </span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {["Java", "Spring Boot", "React", "Docker", "AWS", "REST API", "SQL"].map((s, idx) => (
              <span
                key={idx}
                style={{
                  fontSize: "11px",
                  fontWeight: "600",
                  color: "#E2E8F0",
                  background: authStage >= 2 ? "rgba(37, 99, 235, 0.4)" : "rgba(30, 41, 59, 0.8)",
                  border: authStage >= 2 ? "1px solid #3B82F6" : "1px solid rgba(59, 130, 246, 0.25)",
                  padding: "2px 8px",
                  borderRadius: "6px",
                  transition: "all 0.3s ease"
                }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Section Delimiter 2: Experience / Impact */}
        <div style={{ borderTop: "1px dashed rgba(59, 130, 246, 0.25)", paddingTop: "12px" }}>
          <span style={{ fontSize: "11px", fontWeight: "700", color: "#93C5FD", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "8px" }}>
            STAR-Method Experience
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <CheckCircle2 size={12} color="#34D399" />
              <span style={{ fontSize: "11px", color: "#CBD5E1" }}>
                Architected high-throughput services with zero downtime
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <CheckCircle2 size={12} color="#34D399" />
              <span style={{ fontSize: "11px", color: "#CBD5E1" }}>
                Engineered automated verification pipeline with test coverage
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
