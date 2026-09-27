import React from "react";
import {
  CheckCircle2,
  FileText,
  FileUp,
  Sparkles,
  DownloadCloud,
  Database,
  Trophy,
  Activity
} from "lucide-react";
import "./AuthLayout.css";

const AuthLayout = ({ children }) => {
  const features = [
    {
      icon: <FileText size={20} className="feature-icon" />,
      title: "ATS Resume Analysis",
      desc: "Deep ATS scoring with recruiter-grade insights."
    },
    {
      icon: <FileUp size={20} className="feature-icon" />,
      title: "Resume Comparison",
      desc: "Compare candidates side-by-side."
    },
    {
      icon: <Database size={20} className="feature-icon" />,
      title: "Multi JD Matching",
      desc: "Evaluate one resume against multiple companies."
    },
    {
      icon: <Trophy size={20} className="feature-icon" />,
      title: "Candidate Leaderboards",
      desc: "Rank multiple candidates against a job description."
    },
    {
      icon: <Activity size={20} className="feature-icon" />,
      title: "AI Formatting Analysis",
      desc: "Identify ATS formatting issues with actionable fixes."
    },
    {
      icon: <DownloadCloud size={20} className="feature-icon" />,
      title: "PDF Reports",
      desc: "Export professional recruiter reports."
    }
  ];

  return (
    <div className="auth-master-container">
      <div className="auth-split-layout">
        {/* Left Panel: Branding & Features */}
        <div className="auth-left-panel">
          <div className="auth-branding-content">
            <h1 className="auth-brand-title slide-up-anim">
              Land More Interviews with <br />
              <span className="brand-highlight">AI-Powered Resume Intelligence</span>
            </h1>
            <p className="auth-brand-desc fade-in-anim delay-1">
              Leverage enterprise-grade ATS algorithms to optimize your resume structure, benchmark against targeted roles, and uncover the exact keywords recruiters are looking for.
            </p>

            <div className="auth-features-grid fade-in-anim delay-2">
              {features.map((feature, index) => (
                <div key={index} className="auth-feature-card group">
                  <div className="auth-feature-icon-wrapper">
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="auth-feature-text">{feature.title}</h3>
                    <p className="auth-feature-subtext">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="auth-tech-badges fade-in-anim delay-3">
              <span className="tech-badge">React</span>
              <span className="tech-badge">Spring Boot</span>
              <span className="tech-badge">Gemini AI</span>
              <span className="tech-badge">MySQL</span>
              <span className="tech-badge">Apache PDFBox</span>
            </div>
          </div>

          <div className="auth-footer-brand fade-in-anim delay-4">
            Built with React • Spring Boot • Gemini AI
          </div>
        </div>

        {/* Right Panel: Login / Register Content */}
        <div className="auth-right-panel">
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
