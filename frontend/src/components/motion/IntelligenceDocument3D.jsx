import React, { useState, useEffect } from "react";
import { FileText, CheckCircle2, Sparkles, Layers } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function IntelligenceDocument3D({
  interactive = true,
  isHovered = false,
  isDragging = false,
  isScanning = true,
  scanSpeed = "normal",
  variant = "full", // "full", "mini", "hero", "exploded"
  stage = "idle", // "idle", "upload", "scan", "extract", "skills", "ats", "complete"
  highlightSection = null, // "skills", "experience", "education", null
  accentColor = "#3B82F6",
  accelerated = false,
  className = "",
  style = {}
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handleMouseMove = (e) => {
    if (!interactive || reducedMotion || accelerated) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    if (interactive && !accelerated) {
      setMousePos({ x: 0, y: 0 });
    }
  };

  // Base transform
  let transform = "rotateX(8deg) rotateY(-10deg)";

  if (reducedMotion) {
    transform = "none";
  } else if (accelerated) {
    transform = "rotateX(0deg) rotateY(0deg) scale(1.12) translateZ(60px)";
  } else if (isDragging) {
    transform = "rotateX(14deg) rotateY(-4deg) translateY(-12px) scale(1.05)";
  } else if (isHovered) {
    transform = `rotateX(${10 + mousePos.y}deg) rotateY(${-6 + mousePos.x}deg) translateY(-6px) scale(1.03)`;
  } else if (interactive) {
    transform = `rotateX(${8 + mousePos.y}deg) rotateY(${-10 + mousePos.x}deg)`;
  }

  const isMini = variant === "mini";

  return (
    <div
      className={`intel-doc-3d-wrapper ${variant} ${isHovered ? "hovered" : ""} ${
        isDragging ? "dragging" : ""
      } ${accelerated ? "accelerated" : ""} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: isMini ? "800px" : "1200px",
        ...style
      }}
    >
      <div
        className="intel-doc-sheet"
        style={{
          transform,
          transition: reducedMotion
            ? "none"
            : accelerated
            ? "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.4s ease"
            : "transform 0.25s ease-out, box-shadow 0.25s ease"
        }}
      >
        {/* Scanning laser beam */}
        {isScanning && !reducedMotion && (
          <ScanBeam
            intensity={accelerated ? "high" : isHovered || isDragging ? "normal" : "subtle"}
            speed={accelerated ? "fast" : scanSpeed}
          />
        )}

        {/* Paper Header */}
        <div className="intel-doc-header">
          <div className="intel-doc-title-row">
            <div className="intel-doc-avatar">
              <FileText size={isMini ? 12 : 16} color={accentColor} />
            </div>
            <div className="intel-doc-name-block">
              <div className="doc-skeleton-title" style={{ width: isMini ? 60 : 100 }} />
              <div className="doc-skeleton-subtitle" style={{ width: isMini ? 40 : 70 }} />
            </div>
          </div>
          <div className="intel-doc-status-badge">
            <span className="doc-live-dot" />
            <span className="doc-status-text">{stage === "complete" ? "VERIFIED" : "AUDITED"}</span>
          </div>
        </div>

        {/* Abstract Skeleton Content */}
        <div className="intel-doc-body">
          {/* Summary Block */}
          <div className="doc-skeleton-section">
            <div className="doc-skeleton-line w-90" />
            <div className="doc-skeleton-line w-75" />
            <div className="doc-skeleton-line w-85" />
          </div>

          {/* Technical Skills Section */}
          <div
            className={`doc-skeleton-section skills-section ${
              highlightSection === "skills" || stage === "skills" ? "section-highlight" : ""
            }`}
          >
            <div className="doc-section-heading">
              <span className="heading-text">Technical Skills</span>
              <span className="heading-sub">Verified</span>
            </div>
            <div className="doc-skill-tags">
              {["Java", "Spring Boot", "React", "SQL", "Docker"].map((sk, i) => (
                <span key={i} className="mini-skill-pill">
                  {sk}
                </span>
              ))}
            </div>
          </div>

          {/* Experience Section */}
          {!isMini && (
            <div
              className={`doc-skeleton-section exp-section ${
                highlightSection === "experience" || stage === "extract" ? "section-highlight" : ""
              }`}
            >
              <div className="doc-section-heading">
                <span className="heading-text">Experience & Impact</span>
              </div>
              <div className="doc-bullet-item">
                <CheckCircle2 size={11} color="#10B981" />
                <div className="doc-skeleton-line w-80" />
              </div>
              <div className="doc-bullet-item">
                <CheckCircle2 size={11} color="#10B981" />
                <div className="doc-skeleton-line w-70" />
              </div>
            </div>
          )}

          {/* Education / Credentials */}
          {!isMini && (
            <div
              className={`doc-skeleton-section edu-section ${
                highlightSection === "education" ? "section-highlight" : ""
              }`}
            >
              <div className="doc-section-heading">
                <span className="heading-text">Education & Credentials</span>
              </div>
              <div className="doc-skeleton-line w-60" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
