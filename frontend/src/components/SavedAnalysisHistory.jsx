import React, { memo } from "react";
import {
  LayoutDashboard,
  FileSearch,
  Sparkles,
  Wand2,
  Clock,
  Settings,
  ChevronRight
} from "lucide-react";

const SavedAnalysisHistory = memo(({
  history = [],
  loading = false,
  onSelectAnalysis,
  onDeleteAnalysis,
  currentAnalysisId,
  isGuest,
  onPromptLogin,
  activeTab = "audit",
  onSelectTab,
  onTriggerFeedback,
  onTriggerRebuild
}) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, action: () => onSelectTab && onSelectTab("audit") },
    { id: "audit", label: "Resume Analysis", icon: FileSearch, action: () => onSelectTab && onSelectTab("audit") },
    { id: "feedback", label: "AI Feedback", icon: Sparkles, action: () => onTriggerFeedback ? onTriggerFeedback() : onSelectTab && onSelectTab("audit") },
    { id: "rebuild", label: "Improve Resume", icon: Wand2, action: () => onTriggerRebuild ? onTriggerRebuild() : onSelectTab && onSelectTab("audit") },
    { id: "history", label: "History", icon: Clock, action: () => {} },
    { id: "settings", label: "Settings", icon: Settings, action: () => {} }
  ];

  return (
    <div className="history-sidebar card">
      {/* Reference Screen 5 Navigation Menu */}
      <div className="sidebar-nav-section" style={{ marginBottom: "20px", borderBottom: "1px solid var(--border-subtle, rgba(255, 255, 255, 0.08))", paddingBottom: "16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === "dashboard" || item.id === activeTab;
            return (
              <button
                key={item.id}
                onClick={item.action}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  width: "100%",
                  padding: "9px 12px",
                  borderRadius: "8px",
                  background: isActive ? "rgba(59, 130, 246, 0.15)" : "transparent",
                  color: isActive ? "#38BDF8" : "var(--text-secondary, #94A3B8)",
                  border: isActive ? "1px solid rgba(56, 189, 248, 0.3)" : "1px solid transparent",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: isActive ? "700" : "500",
                  transition: "all 0.2s ease",
                  textAlign: "left"
                }}
                className="hover-lift"
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Icon size={16} color={isActive ? "#38BDF8" : "currentColor"} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight size={14} color="#38BDF8" />}
              </button>
            );
          })}
        </div>
      </div>

      <h3 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
        <Clock size={16} color="#38BDF8" />
        <span>Saved Audits</span>
      </h3>

      {isGuest ? (
        <div style={{
          padding: "16px 14px",
          background: "rgba(15, 23, 42, 0.6)",
          border: "1px solid rgba(59, 130, 246, 0.25)",
          borderRadius: "12px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.35)", padding: "2px 8px", borderRadius: "12px", marginBottom: "8px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10B981" }} />
            <span style={{ fontSize: "10px", fontWeight: "700", color: "#34D399" }}>GUEST SESSION</span>
          </div>

          <p style={{ margin: "0 0 12px", fontSize: "12px", color: "var(--text-secondary, #94A3B8)", lineHeight: 1.4 }}>
            Sign in to preserve your analyses across sessions.
          </p>

          {onPromptLogin && (
            <button
              onClick={onPromptLogin}
              style={{
                width: "100%",
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60A5FA",
                border: "1px solid rgba(59, 130, 246, 0.35)",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
            >
              Sign In to Save
            </button>
          )}
        </div>
      ) : loading ? (
        <div className="history-loading-spinner-container">
          <div className="progress-spinner"></div>
          <span style={{ marginTop: "12px", fontSize: "0.85rem", opacity: 0.7 }}>Loading history...</span>
        </div>
      ) : history.length === 0 ? (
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
                      e.stopPropagation();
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
