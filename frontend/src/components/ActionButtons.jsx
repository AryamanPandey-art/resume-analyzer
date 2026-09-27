import React from "react";

const ActionButtons = ({
  analyzeResume,
  analyzing,
  analyzingStep,
  hasResult
}) => {
  return (
    <div className="center-action-wrapper" style={{ marginTop: '24px' }}>
      <button
        onClick={analyzeResume}
        disabled={analyzing}
        className="main-process-button"
      >
        {analyzing ? (
          <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            <div className="progress-spinner" style={{ width: '16px', height: '16px', borderTopColor: '#ffffff' }}></div>
            {analyzingStep}
          </span>
        ) : hasResult ? "Run New ATS Audit" : "Run ATS Audit"}
      </button>
    </div>
  );
};

export default ActionButtons;
