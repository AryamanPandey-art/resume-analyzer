import React, { useEffect, useState } from "react";
import { FileText, Users, Target, Sparkles, Layers, ArrowRight } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function ModeTransitionScene({
  targetMode = "recruiter", // "recruiter" | "candidate"
  onComplete
}) {
  const [phase, setPhase] = useState("start"); // "start" -> "transform" -> "settle"
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setPhase("transform");
    }, 220);

    const t2 = setTimeout(() => {
      setPhase("settle");
    }, 550);

    const t3 = setTimeout(() => {
      if (onComplete) onComplete();
    }, 780);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  const isToRecruiter = targetMode === "recruiter";

  return (
    <div
      className="mode-transition-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(10, 15, 29, 0.94)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1400px",
        overflow: "hidden",
        opacity: phase === "settle" ? 0 : 1,
        transition: "opacity 0.25s ease-out"
      }}
    >
      {/* Dynamic 3D Scene Viewport */}
      <div
        className="mode-3d-stage"
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "600px",
          height: "320px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transformStyle: "preserve-3d"
        }}
      >
        {isToRecruiter ? (
          /* Candidate -> Recruiter: One Document -> Document Stack -> Candidate Pool */
          <>
            {/* Target Requisition Badge Materializing in Mid-Air */}
            <div
              style={{
                position: "absolute",
                top: "10px",
                padding: "8px 18px",
                background: "rgba(14, 165, 233, 0.18)",
                border: "1px solid rgba(14, 165, 233, 0.45)",
                borderRadius: "20px",
                color: "#38BDF8",
                fontSize: "12px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                transform: phase === "transform" || phase === "settle" ? "translateY(0) scale(1)" : "translateY(-20px) scale(0.9)",
                opacity: phase === "transform" || phase === "settle" ? 1 : 0,
                transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)"
              }}
            >
              <Target size={14} color="#38BDF8" />
              <span>Target Role Requisition Spec</span>
            </div>

            {/* Document Layer 1 (Left Wing in Pool) */}
            <div
              className="mode-card-layer"
              style={{
                position: "absolute",
                width: "190px",
                background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
                border: "1px solid rgba(59, 130, 246, 0.4)",
                borderRadius: "12px",
                padding: "14px",
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.5)",
                transform: reducedMotion
                  ? "none"
                  : phase === "start"
                  ? "translateZ(0px) rotateY(0deg)"
                  : "translateX(-150px) translateY(30px) translateZ(40px) rotateY(-18deg) rotateX(8deg) scale(0.95)",
                opacity: phase === "start" ? 0 : 1,
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                zIndex: 2
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                <FileText size={14} color="#60A5FA" />
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#F8FAFC" }}>Candidate A</span>
              </div>
              <div style={{ height: "3px", width: "85%", background: "rgba(96, 165, 250, 0.3)", borderRadius: "2px", marginBottom: "4px" }} />
              <div style={{ height: "3px", width: "65%", background: "rgba(96, 165, 250, 0.2)", borderRadius: "2px" }} />
            </div>

            {/* Document Layer 2 (Central Primary Document) */}
            <div
              className="mode-card-center"
              style={{
                position: "absolute",
                width: "220px",
                background: "linear-gradient(150deg, rgba(24, 32, 54, 0.98), rgba(15, 23, 42, 0.96))",
                border: "1px solid rgba(52, 211, 153, 0.5)",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 25px 50px rgba(0, 0, 0, 0.6), 0 0 25px rgba(52, 211, 153, 0.2)",
                transform: reducedMotion
                  ? "none"
                  : phase === "start"
                  ? "translateZ(40px) scale(1.05)"
                  : "translateY(30px) translateZ(100px) rotateX(10deg) scale(1.02)",
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                zIndex: 5,
                overflow: "hidden"
              }}
            >
              <ScanBeam active={true} intensity="normal" speed="normal" />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileText size={16} color="#34D399" />
                  <span style={{ fontSize: "12px", fontWeight: "700", color: "#F8FAFC" }}>Primary Profile</span>
                </div>
                <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(16, 185, 129, 0.2)", color: "#34D399", borderRadius: "4px", fontWeight: "700" }}>
                  POOLED
                </span>
              </div>
              <div style={{ height: "4px", width: "90%", background: "rgba(52, 211, 153, 0.4)", borderRadius: "2px", marginBottom: "5px" }} />
              <div style={{ height: "4px", width: "70%", background: "rgba(52, 211, 153, 0.25)", borderRadius: "2px", marginBottom: "5px" }} />
              <div style={{ height: "4px", width: "80%", background: "rgba(52, 211, 153, 0.3)", borderRadius: "2px" }} />
            </div>

            {/* Document Layer 3 (Right Wing in Pool) */}
            <div
              className="mode-card-layer"
              style={{
                position: "absolute",
                width: "190px",
                background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
                border: "1px solid rgba(139, 92, 246, 0.4)",
                borderRadius: "12px",
                padding: "14px",
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.5)",
                transform: reducedMotion
                  ? "none"
                  : phase === "start"
                  ? "translateZ(0px) rotateY(0deg)"
                  : "translateX(150px) translateY(30px) translateZ(40px) rotateY(18deg) rotateX(8deg) scale(0.95)",
                opacity: phase === "start" ? 0 : 1,
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                zIndex: 2
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
                <FileText size={14} color="#A78BFA" />
                <span style={{ fontSize: "11px", fontWeight: "700", color: "#F8FAFC" }}>Candidate B</span>
              </div>
              <div style={{ height: "3px", width: "85%", background: "rgba(167, 139, 250, 0.3)", borderRadius: "2px", marginBottom: "4px" }} />
              <div style={{ height: "3px", width: "65%", background: "rgba(167, 139, 250, 0.2)", borderRadius: "2px" }} />
            </div>
          </>
        ) : (
          /* Recruiter -> Candidate: Candidate Pool -> Documents Converge -> One Resume */
          <>
            {/* Converging Documents */}
            <div
              style={{
                position: "absolute",
                width: "230px",
                background: "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
                border: "1px solid rgba(59, 130, 246, 0.5)",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 20px 45px rgba(0, 0, 0, 0.6), 0 0 30px rgba(59, 130, 246, 0.2)",
                transform: reducedMotion
                  ? "none"
                  : phase === "start"
                  ? "translateZ(60px) rotateX(12deg) scale(1.04)"
                  : "translateZ(120px) rotateX(0deg) scale(1)",
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                zIndex: 5,
                overflow: "hidden"
              }}
            >
              <ScanBeam active={true} intensity="normal" speed="normal" />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <FileText size={16} color="#60A5FA" />
                  <span style={{ fontSize: "13px", fontWeight: "700", color: "#F8FAFC" }}>Target Resume</span>
                </div>
                <span style={{ fontSize: "9px", padding: "2px 6px", background: "rgba(59, 130, 246, 0.2)", color: "#93C5FD", borderRadius: "4px", fontWeight: "700" }}>
                  INDIVIDUAL AUDIT
                </span>
              </div>
              <div style={{ height: "4px", width: "90%", background: "rgba(96, 165, 250, 0.4)", borderRadius: "2px", marginBottom: "5px" }} />
              <div style={{ height: "4px", width: "70%", background: "rgba(96, 165, 250, 0.25)", borderRadius: "2px", marginBottom: "5px" }} />
              <div style={{ height: "4px", width: "80%", background: "rgba(96, 165, 250, 0.3)", borderRadius: "2px" }} />
            </div>
          </>
        )}
      </div>

      {/* Cinematic Metaphor Label */}
      <div
        style={{
          marginTop: "24px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px"
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            background: isToRecruiter ? "rgba(59, 130, 246, 0.15)" : "rgba(16, 185, 129, 0.15)",
            border: isToRecruiter ? "1px solid rgba(59, 130, 246, 0.4)" : "1px solid rgba(16, 185, 129, 0.4)",
            padding: "6px 14px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "700",
            color: isToRecruiter ? "#93C5FD" : "#6EE7B7",
            letterSpacing: "0.5px"
          }}
        >
          <Sparkles size={14} />
          <span>
            {isToRecruiter
              ? "CANDIDATE INTELLIGENCE → RECRUITER TALENT POOL"
              : "RECRUITER TALENT POOL → SINGLE RESUME AUDIT"}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: "13px", color: "#94A3B8", maxWidth: "420px", lineHeight: "1.4" }}>
          {isToRecruiter
            ? "Expanding individual document into comparative hiring pool matrices..."
            : "Focusing aggregate talent pool back to single candidate audit positioning..."}
        </p>
      </div>
    </div>
  );
}
