import React from "react";
import AIIntelligencePipeline from "./motion/AIIntelligencePipeline";

export default function GenerationProgressModal({
  active,
  status = "active",
  errorMessage = "",
  onRetry = null,
  onClose = null
}) {
  if (!active) return null;

  return (
    <AIIntelligencePipeline
      active={active}
      mode="rebuild"
      status={status}
      errorMessage={errorMessage}
      onRetry={onRetry}
      onClose={onClose}
    />
  );
}
