import React from "react";

export default function DataConnection({
  startX = 50,
  startY = 50,
  endX = 200,
  endY = 150,
  color = "#3B82F6",
  animated = true,
  opacity = 0.5,
  converging = false
}) {
  // Compute quadratic bezier curve midpoint with curve offset
  const midX = (startX + endX) / 2;
  const midY = Math.min(startY, endY) - 20;

  const actualEndX = converging ? startX : endX;
  const actualEndY = converging ? startY : endY;

  const pathD = `M ${startX} ${startY} Q ${midX} ${midY} ${actualEndX} ${actualEndY}`;

  return (
    <svg
      className="data-connection-svg"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 5,
        overflow: "visible"
      }}
    >
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray={animated ? "4 4" : "none"}
        strokeOpacity={opacity}
        className={animated ? "data-path-animated" : ""}
      />
      <circle cx={actualEndX} cy={actualEndY} r="3" fill={color} opacity={opacity * 1.5} />
    </svg>
  );
}
