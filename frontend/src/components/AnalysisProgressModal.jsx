import React from "react";
import AIIntelligencePipeline from "./motion/AIIntelligencePipeline";

export default function AnalysisProgressModal({
  active,
  mode = "ats",
  customStages = null,
  resumeName = "Candidate Resume",
  jdName = "Target Job Description",
  status = "active",
  errorMessage = "",
  onRetry = null,
  onClose = null
}) {
  if (!active) return null;

  return (
    <AIIntelligencePipeline
      active={active}
      mode={mode === "multi-jd" ? "ats" : "ats"}
      stages={customStages}
      resumeName={resumeName}
      jdName={jdName}
      status={status}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onClose={onClose}
    />
  );
}
