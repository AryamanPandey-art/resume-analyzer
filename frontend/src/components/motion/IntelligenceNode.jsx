import React from "react";
import { TrendingUp, Award, Briefcase, Target, Sparkles, CheckCircle2 } from "lucide-react";

export default function IntelligenceNode({
  label,
  value,
  type = "ats", // "ats", "skills", "experience", "jd", "star", "custom"
  icon: CustomIcon,
  color = "#3B82F6",
  x = 0,
  y = 0,
  z = 20,
  active = true,
  converging = false,
  pulse = false,
  className = "",
  style = {}
}) {
  const getDefaultIcon = () => {
    switch (type) {
      case "ats":
        return TrendingUp;
      case "skills":
        return Award;
      case "experience":
        return Briefcase;
      case "jd":
        return Target;
      case "star":
        return Sparkles;
      default:
        return CheckCircle2;
    }
  };

  const Icon = CustomIcon || getDefaultIcon();

  const nodeTransform = converging
    ? "translate3d(0px, 0px, 40px) scale(0.85)"
    : `translate3d(${x}px, ${y}px, ${z}px)`;

  return (
    <div
      className={`intel-node-primitive ${active ? "active" : "inactive"} ${
        converging ? "converging" : ""
      } ${pulse ? "pulse-glow" : ""} ${className}`}
      style={{
        transform: nodeTransform,
        "--node-color": color,
        ...style
      }}
    >
      <div className="intel-node-beacon" style={{ backgroundColor: color }} />
      <div className="intel-node-content">
        <div className="intel-node-icon" style={{ color }}>
          <Icon size={14} />
        </div>
        <div className="intel-node-text">
          <span className="intel-node-label">{label}</span>
          {value && <span className="intel-node-value">{value}</span>}
        </div>
      </div>
    </div>
  );
}
