import React from "react";
import { User, Users, ArrowRight, X, Sparkles } from "lucide-react";
import "./ModeSelectionModal.css";

export default function ModeSelectionModal({
  isOpen,
  currentMode,
  onSelectMode,
  onClose
}) {
  if (!isOpen) return null;

  return (
    <div className="mode-selection-overlay" onClick={onClose}>
      <div className="mode-selection-container" onClick={(e) => e.stopPropagation()}>
        <button className="mode-selection-close" onClick={onClose} aria-label="Close mode selection">
          <X size={20} />
        </button>

        <div className="mode-selection-header">
          <h2 className="mode-selection-title">Choose Your Experience</h2>
          <p className="mode-selection-subtitle">
            Switch between Candidate and Recruiter mode anytime.
          </p>
        </div>

        <div className="mode-selection-cards-grid">
          {/* Candidate Mode Card matching Reference Screen 4 */}
          <div
            className={`mode-spatial-card candidate-spatial-card ${currentMode === "candidate" ? "selected-mode-card" : ""}`}
            onClick={() => {
              onSelectMode("candidate");
              onClose();
            }}
            role="button"
            tabIndex={0}
          >
            <div className="mode-card-ambient-glow" />
            <div className="mode-icon-circle candidate-icon-circle">
              <User size={32} color="#FFFFFF" />
            </div>

            <h3 className="mode-card-title">Candidate Mode</h3>
            <p className="mode-card-description">
              Optimize your resume, analyze with AI, and accelerate your career.
            </p>

            <div className="mode-card-action-btn candidate-action-btn">
              <ArrowRight size={20} color="#FFFFFF" />
            </div>

            {currentMode === "candidate" && (
              <div className="mode-active-pill">
                <span>Active Mode</span>
              </div>
            )}
          </div>

          {/* Recruiter Mode Card matching Reference Screen 4 */}
          <div
            className={`mode-spatial-card recruiter-spatial-card ${currentMode === "recruiter" ? "selected-mode-card" : ""}`}
            onClick={() => {
              onSelectMode("recruiter");
              onClose();
            }}
            role="button"
            tabIndex={0}
          >
            <div className="mode-card-ambient-glow recruiter-glow" />
            <div className="mode-icon-circle recruiter-icon-circle">
              <Users size={32} color="#FFFFFF" />
            </div>

            <h3 className="mode-card-title">Recruiter Mode</h3>
            <p className="mode-card-description">
              Compare candidates, analyze resumes at scale, and find the best talent.
            </p>

            <div className="mode-card-action-btn recruiter-action-btn">
              <ArrowRight size={20} color="#FFFFFF" />
            </div>

            {currentMode === "recruiter" && (
              <div className="mode-active-pill">
                <span>Active Mode</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
