import React from "react";

const AIFeedback = ({
  result,
  loadingFeedback,
  generateFeedback
}) => {
  if (!result) return null;

  return (
    <div className="score-card ai-feedback-panel">
      <h2>AI Feedback</h2>
      <button
        onClick={generateFeedback}
        disabled={loadingFeedback}
        className="feedback-generation-btn"
      >
        {loadingFeedback ? "Generating Analysis..." : "Generate AI Feedback"}
      </button>
      {result.feedback && (
        <div className="feedback-box smooth-expand">
          {result.feedback}
        </div>
      )}
    </div>
  );
};

export default AIFeedback;
