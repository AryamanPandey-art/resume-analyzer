import React, { memo } from "react";

const SavedAnalysisHistory = memo(({
  history,
  loading,
  onSelectAnalysis,
  onDeleteAnalysis,
  currentAnalysisId
}) => {
  if (loading) {
    return (
      <div className="history-sidebar">
        <h3>Saved Audits</h3>
        <div className="history-loading-spinner-container">
          <div className="progress-spinner"></div>
          <span style={{ marginTop: "12px", fontSize: "0.85rem", opacity: 0.7 }}>Loading history...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="history-sidebar">
      <h3>Your Saved Audits</h3>
      {history.length === 0 ? (
        <p className="history-empty-state">No past analyses found. Run an ATS Audit to start tracking reports!</p>
      ) : (
        <div className="history-list">
          {history.map((analysis) => {
            const isSelected = currentAnalysisId === analysis.id;
            return (
              <div
                key={analysis.id}
                className={`history-item-card ${isSelected ? "selected-card" : ""}`}
                onClick={() => onSelectAnalysis(analysis)}
              >
                <div className="history-card-header">
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px", overflow: "hidden" }}>
                    <span className="history-card-title" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {analysis.title || `Audit #${analysis.id}`}
                    </span>
                    {analysis.createdAt && (
                      <span style={{ fontSize: "0.7rem", color: "#9ca3af" }}>
                        {new Date(analysis.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <button
                    className="history-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation(); // Avoid triggering card selection
                      if (window.confirm("Are you sure you want to delete this analysis report?")) {
                        onDeleteAnalysis(analysis.id);
                      }
                    }}
                    title="Delete report"
                  >
                    🗑️
                  </button>
                </div>
                <div className="history-card-body">
                  <div className="history-card-metric">
                    <span className="metric-lbl">ATS:</span>
                    <span className="metric-val" style={{ color: analysis.atsScore >= 75 ? "var(--color-success)" : analysis.atsScore >= 50 ? "var(--color-warning)" : "var(--color-error)" }}>
                      {analysis.atsScore}%
                    </span>
                  </div>
                  <div className="history-card-metric">
                    <span className="metric-lbl">Match:</span>
                    <span className="metric-val">{analysis.matchScore}%</span>
                  </div>
                </div>
                <div className="history-card-footer">
                  <span className="history-strength-lbl" style={{
                    color: analysis.strength === "Excellent" ? "var(--color-success)" : analysis.strength === "Good" ? "var(--color-primary)" : analysis.strength === "Average" ? "var(--color-warning)" : "var(--color-error)"
                  }}>
                    {analysis.strength}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export default SavedAnalysisHistory;
