import React from "react";
import { Sparkles, ArrowRight, Play, CheckCircle2 } from "lucide-react";
import HeroIntelligenceScene from "./motion/HeroIntelligenceScene";
import ThemeToggle from "./ThemeToggle";
import "./LandingPage.css";

export default function LandingPage({
  onGetStarted,
  onSignIn,
  onRegister,
  theme,
  toggleTheme
}) {
  return (
    <div className="landing-root">
      {/* Top Universal Navigation Bar matching Reference Screen 1 */}
      <nav className="landing-nav">
        <div className="landing-nav-container">
          <div className="landing-brand">
            <div className="brand-logo-icon">
              <Sparkles size={18} color="#38BDF8" />
            </div>
            <span className="brand-name">AI Resume Analyzer</span>
          </div>

          <div className="landing-nav-links">
            <a href="#features" className="nav-link" onClick={(e) => { e.preventDefault(); }}>Features</a>
            <a href="#pricing" className="nav-link" onClick={(e) => { e.preventDefault(); }}>Pricing</a>
            <a href="#about" className="nav-link" onClick={(e) => { e.preventDefault(); }}>About</a>
          </div>

          <div className="landing-nav-actions">
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            <button onClick={onSignIn} className="landing-signin-btn">
              Sign In
            </button>
            <button onClick={onRegister} className="landing-register-btn">
              Register
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section matching Reference Screen 1 */}
      <section className="landing-hero-section">
        <div className="landing-hero-container">
          {/* Left Hero Content */}
          <div className="landing-hero-content">
            <div className="hero-eyebrow-pill">
              <span className="eyebrow-spark">⚡</span>
              <span>AI-Powered Career Intelligence</span>
            </div>

            <h1 className="landing-hero-heading">
              Turn Your Resume <br />
              <span className="heading-highlight">Into Opportunities</span>
            </h1>

            <p className="landing-hero-sub">
              AI-powered ATS analysis, intelligent feedback, and resume optimization for real results.
            </p>

            <div className="landing-hero-buttons">
              <button onClick={onGetStarted} className="hero-primary-btn">
                <span>Get Started</span>
                <ArrowRight size={16} />
              </button>
              <button onClick={onGetStarted} className="hero-secondary-btn">
                <Play size={14} fill="currentColor" />
                <span>Watch Demo</span>
              </button>
            </div>

            {/* Micro Feature Proof Badges */}
            <div className="hero-proof-row">
              <div className="proof-item">
                <CheckCircle2 size={14} color="#10B981" />
                <span>99.4% Parsing Accuracy</span>
              </div>
              <div className="proof-item">
                <CheckCircle2 size={14} color="#38BDF8" />
                <span>Zero Hallucination Guarantee</span>
              </div>
              <div className="proof-item">
                <CheckCircle2 size={14} color="#8B5CF6" />
                <span>Instant ATS Optimization</span>
              </div>
            </div>
          </div>

          {/* Right Hero 3D Visual Centerpiece matching Reference Screen 1 */}
          <div className="landing-hero-visual">
            <HeroIntelligenceScene />
          </div>
        </div>
      </section>
    </div>
  );
}
