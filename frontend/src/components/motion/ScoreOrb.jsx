import React, { useState, useEffect } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function ScoreOrb({
  score = 0,
  resultId = null,
  size = 130,
  strokeWidth = 9,
  label = "ATS Score",
  showDelta = true,
  previousScore = null,
  color = null
}) {
  const [displayedScore, setDisplayedScore] = useState(0);
  const [offset, setOffset] = useState(0);

  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  // Determine color based on target score if not explicitly passed
  const getScoreColor = (val) => {
    if (color) return color;
    if (val >= 80) return "#10B981"; // Emerald
    if (val >= 60) return "#F59E0B"; // Amber
    return "#EF4444"; // Red
  };

  const activeColor = getScoreColor(score);

  useEffect(() => {
    // Start count from 0 for new analysis, or previousScore if provided
    const startVal = 0;
    const endVal = Math.min(100, Math.max(0, Math.round(score)));
    const duration = 1300; // ms easing duration
    const startTime = performance.now();

    let animFrame;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing out cubic: 1 - (1-p)^3
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * eased);

      setDisplayedScore(current);

      // Synchronized SVG Dash offset calculation
      const currentPercent = startVal + (endVal - startVal) * eased;
      const strokeOffset = circumference - (currentPercent / 100) * circumference;
      setOffset(strokeOffset);

      if (progress < 1) {
        animFrame = requestAnimationFrame(animate);
      }
    };

    // Initialize strokeDashoffset to empty (full circumference offset)
    setOffset(circumference);
    setDisplayedScore(startVal);

    animFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animFrame);
  }, [score, resultId, circumference]);

  const delta = previousScore !== null ? score - previousScore : null;

  return (
    <div
      className="score-orb-container theme-score-orb"
      style={{
        width: size,
        height: size,
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center"
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--score-track-color, rgba(255, 255, 255, 0.08))"
          strokeWidth={strokeWidth}
        />
        {/* Animated fill arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke 0.3s ease",
            filter: `drop-shadow(0 0 6px ${activeColor}80)`
          }}
        />
      </svg>

      {/* Center content */}
      <div
        className="score-orb-content"
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center"
        }}
      >
        <span
          className="score-orb-number"
          style={{
            fontSize: size > 110 ? "2.2rem" : "1.5rem",
            fontWeight: "800",
            color: "var(--score-num-color, #F8FAFC)",
            lineHeight: 1
          }}
        >
          {displayedScore}
        </span>
        <span
          className="score-orb-label"
          style={{
            fontSize: "11px",
            color: "var(--score-label-color, #94A3B8)",
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginTop: "3px"
          }}
        >
          {label}
        </span>

        {showDelta && delta !== null && delta !== 0 && (
          <span
            className="score-orb-delta"
            style={{
              fontSize: "10px",
              fontWeight: "700",
              color: delta > 0 ? "#10B981" : "#EF4444",
              display: "flex",
              alignItems: "center",
              gap: "2px",
              marginTop: "2px"
            }}
          >
            {delta > 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {delta > 0 ? `+${delta}` : delta}
          </span>
        )}
      </div>
    </div>
  );
}

