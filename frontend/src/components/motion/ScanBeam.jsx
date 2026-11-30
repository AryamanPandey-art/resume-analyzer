import React from "react";

export default function ScanBeam({
  active = true,
  intensity = "normal", // "subtle", "normal", "high", "gold"
  speed = "normal", // "slow", "normal", "fast"
  className = "",
  style = {}
}) {
  if (!active) return null;

  return (
    <div
      className={`scan-beam-wrapper scan-intensity-${intensity} scan-speed-${speed} ${className}`}
      style={style}
    >
      <div className="scan-beam-line" />
      <div className="scan-beam-glow" />
    </div>
  );
}
