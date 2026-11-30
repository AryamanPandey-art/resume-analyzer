import React, { useState } from "react";
import {
  FileText,
  FileUp,
  Sparkles,
  DownloadCloud,
  Database,
  Trophy,
  Activity,
  ArrowRight
} from "lucide-react";
import LoginVisual3D from "./LoginVisual3D";
import "./AuthLayout.css";

const AuthLayout = ({ children, onContinueAsGuest }) => {
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  return (
    <div className="auth-master-container">
      {/* Top guest bypass toolbar */}
      <div className="auth-top-toolbar">
        <div className="auth-toolbar-brand">
          🚀 <strong>AI Resume Intelligence</strong>
        </div>
        {onContinueAsGuest && (
          <button
            onClick={onContinueAsGuest}
            className="auth-bypass-btn"
            disabled={isAuthenticating}
          >
            <span>Skip to Resume Analyzer</span>
            <ArrowRight size={14} />
          </button>
        )}
      </div>

      <div className="auth-split-layout">
        {/* Left Panel: 3D Visual Experience & Document Intelligence */}
        <div className="auth-left-panel">
          <div className="auth-branding-content">
            <h1 className="auth-brand-title slide-up-anim">
              Next-Gen <br />
              <span className="brand-highlight">AI Resume Intelligence</span>
            </h1>
            <p className="auth-brand-desc fade-in-anim delay-1">
              Autonomous ATS parsing, STAR-metric rewriting, and explainable recruiter scoring to accelerate your hiring pipeline.
            </p>

            {/* 3D Document Intelligence Experience */}
            <div className="auth-3d-wrapper fade-in-anim delay-2">
              <LoginVisual3D isAuthenticating={isAuthenticating} />
            </div>

            <div className="auth-tech-badges fade-in-anim delay-3">
              <span className="tech-badge">Autonomous ATS</span>
              <span className="tech-badge">STAR Rebuilder</span>
              <span className="tech-badge">Document Scanner</span>
              <span className="tech-badge">React</span>
              <span className="tech-badge">Spring Boot</span>
            </div>
          </div>

          <div className="auth-footer-brand fade-in-anim delay-4">
            AI Resume Intelligence • Document Canvas Architecture
          </div>
        </div>

        {/* Right Panel: Login / Register Form */}
        <div className="auth-right-panel">
          {React.isValidElement(children)
            ? React.cloneElement(children, { setIsAuthenticating, isAuthenticating })
            : children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

