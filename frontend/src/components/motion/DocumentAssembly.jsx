import React from "react";
import { CheckCircle2, AlertTriangle, Sparkles, ShieldCheck, ArrowRight, Layers, Key } from "lucide-react";
import ScanBeam from "./ScanBeam";

export default function DocumentAssembly({
  stageIdx = 0,
  progress = 0
}) {
  // Stages:
  // 0: Identifying weak sections (amber indicators)
  // 1: STAR Rewriting (converting to active verbs)
  // 2: Target keyword optimization (blue/teal tags)
  // 3: Template verification (aligning single-column structure)
  // 4: ATS Re-scoring (radial ring verification)
  // 5: Final assembled document

  const isAssembled = stageIdx >= 4;

  return (
    <div className="doc-assembly-scene">
      <div
        className={`doc-assembly-stack ${isAssembled ? "is-assembled" : "is-exploded"}`}
      >
        <ScanBeam
          active={stageIdx < 4}
          intensity={stageIdx >= 2 ? "gold" : "normal"}
          speed={stageIdx >= 3 ? "fast" : "normal"}
        />

        {/* Section 1: Header / Contact Info */}
        <div
          className="assembly-layer layer-header"
          style={{
            transform: isAssembled ? "translateZ(0px)" : "translateZ(30px) translateY(-10px)",
            borderColor: stageIdx >= 3 ? "#10B981" : "rgba(255,255,255,0.15)"
          }}
        >
          <div className="layer-header-content">
            <div className="doc-skeleton-title" style={{ width: 120 }} />
            <div className="assembly-badge success">
              <CheckCircle2 size={11} />
              <span>Contact Verified</span>
            </div>
          </div>
        </div>

        {/* Section 2: Summary / Executive Pitch */}
        <div
          className="assembly-layer layer-summary"
          style={{
            transform: isAssembled ? "translateZ(0px)" : "translateZ(20px)",
            borderColor: stageIdx >= 1 ? "#3B82F6" : "rgba(245, 158, 11, 0.4)"
          }}
        >
          <div className="layer-inner-row">
            <span className="assembly-label">Executive Pitch</span>
            {stageIdx === 0 && (
              <span className="assembly-status amber">
                <AlertTriangle size={11} /> Passive Voice
              </span>
            )}
            {stageIdx >= 1 && (
              <span className="assembly-status blue">
                <Sparkles size={11} /> Impact Formulated
              </span>
            )}
          </div>
          <div className="doc-skeleton-line w-90" />
          <div className="doc-skeleton-line w-75" />
        </div>

        {/* Section 3: Technical Skills Matrix */}
        <div
          className="assembly-layer layer-skills"
          style={{
            transform: isAssembled ? "translateZ(0px)" : "translateZ(10px) translateY(8px)",
            borderColor: stageIdx >= 2 ? "#8B5CF6" : "rgba(255,255,255,0.12)"
          }}
        >
          <div className="layer-inner-row">
            <span className="assembly-label">Technical Skills</span>
            {stageIdx >= 2 ? (
              <span className="assembly-status purple">
                <Key size={11} /> Keywords Aligned (+6)
              </span>
            ) : (
              <span className="assembly-status gray">Raw Parsed</span>
            )}
          </div>
          <div className="doc-skill-tags">
            {["Java", "Spring Boot", "REST APIs", "MySQL", "Docker", "AWS"].map((sk, i) => (
              <span
                key={i}
                className="mini-skill-pill"
                style={{
                  background: stageIdx >= 2 ? "rgba(139, 92, 246, 0.25)" : "rgba(255,255,255,0.06)",
                  borderColor: stageIdx >= 2 ? "rgba(139, 92, 246, 0.5)" : "rgba(255,255,255,0.1)"
                }}
              >
                {sk}
              </span>
            ))}
          </div>
        </div>

        {/* Section 4: Experience & STAR Impact */}
        <div
          className="assembly-layer layer-experience"
          style={{
            transform: isAssembled ? "translateZ(0px)" : "translateZ(0px) translateY(16px)",
            borderColor: stageIdx >= 1 ? "#10B981" : "rgba(239, 68, 68, 0.35)"
          }}
        >
          <div className="layer-inner-row">
            <span className="assembly-label">Professional Experience</span>
            {stageIdx === 0 && (
              <span className="assembly-status red">
                <AlertTriangle size={11} /> Missing Metrics
              </span>
            )}
            {stageIdx >= 1 && (
              <span className="assembly-status green">
                <ShieldCheck size={11} /> STAR Verified
              </span>
            )}
          </div>
          <div className="doc-bullet-item">
            <CheckCircle2 size={11} color={stageIdx >= 1 ? "#10B981" : "#64748B"} />
            <div className="doc-skeleton-line w-85" />
          </div>
          <div className="doc-bullet-item">
            <CheckCircle2 size={11} color={stageIdx >= 1 ? "#10B981" : "#64748B"} />
            <div className="doc-skeleton-line w-70" />
          </div>
        </div>
      </div>

      {/* Verification Halo Ring when assembling */}
      {isAssembled && (
        <div className="assembly-verification-halo fade-in">
          <ShieldCheck size={28} color="#10B981" />
          <span>ATS Pipeline Re-verification Passed</span>
        </div>
      )}
    </div>
  );
}
