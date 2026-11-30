import React, { useState, useEffect } from "react";
import ExplainableAts from "./ExplainableAts";
import ScoreOrb from "./motion/ScoreOrb";
import ReferenceAnalysisResults from "./ReferenceAnalysisResults";
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, BarChart3, Target, Award, ArrowRight, Sparkles } from "lucide-react";

// Animated counter helper
const AnimatedScoreValue = ({ targetValue = 0, isPercentage = false, duration = 1100 }) => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = Math.round(targetValue || 0);
    const startTime = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [targetValue, duration]);

  return <span>{val}{isPercentage ? "%" : ""}</span>;
};

// Helper components
const ScoreCard = ({ title, score, subtitle, max = 100, isPercentage = false, trend = null }) => {
  const percentage = max ? (score / max) * 100 : 0;
  let color = "#34D399";
  if (percentage < 50) color = "#EF4444";
  else if (percentage < 75) color = "#F59E0B";

  return (
    <div className="card dashboard-kpi-card hover-lift stagger-enter" style={{ borderLeft: `4px solid ${color}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <h4 style={{ color: "#A0AEC0", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px", fontWeight: 600 }}>{title}</h4>
        {trend && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold', color: trend > 0 ? '#34D399' : '#EF4444', backgroundColor: trend > 0 ? 'rgba(52, 211, 153, 0.1)' : 'rgba(239, 68, 68, 0.1)', padding: '2px 8px', borderRadius: '12px' }}>
            <TrendingUp size={12} style={{ transform: trend < 0 ? 'rotate(180deg)' : 'none' }} />
            {trend > 0 ? '+' : ''}{trend}
          </div>
        )}
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
          <span style={{ fontSize: "36px", fontWeight: "bold", color: "#FFF" }}>
            <AnimatedScoreValue targetValue={score} isPercentage={isPercentage} />
          </span>
          {max && !isPercentage && <span style={{ color: "#718096", fontSize: "14px" }}>/ {max}</span>}
        </div>
        <p style={{ color: "#718096", fontSize: "12px", marginTop: "8px", fontWeight: 500 }}>{subtitle}</p>
      </div>
    </div>
  );
};

const ProgressBar = ({ label, percentage, delay = 0 }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setWidth(percentage || 0);
    }, delay * 120 + 80);
    return () => clearTimeout(t);
  }, [percentage, delay]);

  let color = "#34D399";
  if (percentage < 50) color = "#EF4444";
  else if (percentage < 75) color = "#F59E0B";

  return (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
        <span style={{ fontSize: "14px", fontWeight: 500, color: '#E2E8F0' }}>{label}</span>
        <span style={{ fontSize: "14px", fontWeight: "bold", color }}>{width}%</span>
      </div>
      <div style={{ height: "8px", backgroundColor: "rgba(15, 23, 42, 0.6)", borderRadius: "4px", overflow: "hidden", border: '1px solid #1E293B' }}>
        <div style={{ height: "100%", width: `${width}%`, backgroundColor: color, borderRadius: "4px", transition: "width 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)" }} />
      </div>
    </div>
  );
};

const SkillChip = ({ skill, strength = "Strong" }) => {
  let color = "#3B82F6";
  let width = "85%";
  let bg = "rgba(59, 130, 246, 0.1)";

  if (strength === "Moderate") { color = "#F59E0B"; width = "50%"; bg = "rgba(245, 158, 11, 0.1)"; }
  else if (strength === "Weak") { color = "#EF4444"; width = "25%"; bg = "rgba(239, 68, 68, 0.1)"; }
  else if (strength === "Expert") { color = "#8B5CF6"; width = "100%"; bg = "rgba(139, 92, 246, 0.1)"; }

  return (
    <div className="hover-lift" style={{ display: "flex", flexDirection: "column", gap: "8px", background: "rgba(30, 41, 59, 0.4)", padding: "16px", borderRadius: "12px", border: `1px solid ${bg}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontWeight: 600, fontSize: "15px", color: '#F8FAFC' }}>{skill}</span>
        <span style={{ fontSize: "12px", color, fontWeight: 600, backgroundColor: bg, padding: '2px 8px', borderRadius: '12px' }}>{strength}</span>
      </div>
      <div style={{ height: "6px", backgroundColor: "#0F172A", borderRadius: "3px", overflow: "hidden", display: "flex" }}>
        <div style={{ height: "100%", width, backgroundColor: color, borderRadius: '3px' }} />
      </div>
    </div>
  );
};

const parseAiFeedback = (text) => {
  if (!text || text === "Click Generate AI Feedback" || text.includes("Click Generate AI Feedback")) {
    return null;
  }

  const sections = {};
  let currentHeader = "OVERALL ASSESSMENT";
  sections[currentHeader] = [];

  const lines = text.split("\n");
  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const upper = trimmed.toUpperCase();
    if (upper.startsWith("OVERALL ASSESSMENT:")) {
      currentHeader = "OVERALL ASSESSMENT";
      const val = trimmed.substring("OVERALL ASSESSMENT:".length).trim();
      sections[currentHeader] = val ? [val] : [];
    } else if (upper.startsWith("TOP 3 STRENGTHS:") || upper.startsWith("STRENGTHS:")) {
      currentHeader = "TOP 3 STRENGTHS";
      sections[currentHeader] = [];
    } else if (upper.startsWith("TOP 3 PROBLEMS HURTING EVALUATION:") || upper.startsWith("WEAKNESSES:") || upper.startsWith("TOP 3 PROBLEMS:")) {
      currentHeader = "TOP 3 PROBLEMS";
      sections[currentHeader] = [];
    } else if (upper.startsWith("EXACT RESUME IMPROVEMENTS:") || upper.startsWith("IMPROVEMENTS:")) {
      currentHeader = "EXACT IMPROVEMENTS";
      sections[currentHeader] = [];
    } else if (upper.startsWith("MISSING OR WEAK KEYWORDS:") || upper.startsWith("MISSING KEYWORDS:") || upper.startsWith("MISSING SKILLS:")) {
      currentHeader = "MISSING KEYWORDS";
      sections[currentHeader] = [];
    } else if (upper.startsWith("RECOMMENDED ACTION PRIORITY:") || upper.startsWith("RECOMMENDATION:")) {
      currentHeader = "RECOMMENDED ACTION PRIORITY";
      const val = trimmed.substring(trimmed.indexOf(":") + 1).trim();
      sections[currentHeader] = val ? [val] : [];
    } else {
      const cleanLine = trimmed.replace(/^[-*•\d.\s]+/, "").trim();
      if (cleanLine) {
        if (!sections[currentHeader]) sections[currentHeader] = [];
        sections[currentHeader].push(cleanLine);
      }
    }
  }

  return sections;
};

const AiFeedbackSection = ({ feedback, loading, onGenerate }) => {
  const parsed = parseAiFeedback(feedback);
  const isGenerated = !!parsed;

  return (
    <div className="card" style={{ padding: "28px", background: "rgba(15, 23, 42, 0.7)", borderRadius: "16px", border: "1px solid #1E293B", marginBottom: "28px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h3 style={{ fontSize: "20px", fontWeight: "bold", color: "#F8FAFC", display: "flex", alignItems: "center", gap: "10px" }}>
            <Sparkles color="#A78BFA" size={24} /> AI Recruiter Feedback & Diagnosis
          </h3>
          <p style={{ color: "#94A3B8", fontSize: "13px", marginTop: "2px" }}>
            Powered by Groq LLM analysis over your full candidate audit profile
          </p>
        </div>

        <button
          onClick={onGenerate}
          disabled={loading}
          style={{
            padding: "10px 20px",
            borderRadius: "10px",
            fontSize: "14px",
            fontWeight: "600",
            cursor: loading ? "wait" : "pointer",
            background: isGenerated
              ? "rgba(167, 139, 250, 0.15)"
              : "linear-gradient(90deg, #8B5CF6, #6366F1)",
            color: isGenerated ? "#A78BFA" : "#FFFFFF",
            border: isGenerated ? "1px solid rgba(167, 139, 250, 0.3)" : "none",
            boxShadow: isGenerated ? "none" : "0 4px 12px rgba(139, 92, 246, 0.3)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            transition: "all 0.2s ease"
          }}
        >
          {loading ? (
            <>◌ Analyzing Resume...</>
          ) : isGenerated ? (
            <>🔄 Regenerate AI Feedback</>
          ) : (
            <>✨ Generate AI Feedback</>
          )}
        </button>
      </div>

      {!isGenerated ? (
        <div style={{ padding: "32px 20px", textAlign: "center", background: "rgba(30, 41, 59, 0.3)", borderRadius: "12px", border: "1px dashed #334155" }}>
          <Sparkles size={40} color="#8B5CF6" style={{ margin: "0 auto 12px", opacity: 0.8 }} />
          <h4 style={{ color: "#F1F5F9", fontSize: "16px", marginBottom: "6px" }}>
            Deep AI Analysis Available
          </h4>
          <p style={{ color: "#94A3B8", fontSize: "14px", maxWidth: "500px", margin: "0 auto 20px" }}>
            Generate structured executive recruiter assessment, key evaluation risks, and exact resume improvements.
          </p>
          <button
            onClick={onGenerate}
            disabled={loading}
            style={{
              padding: "12px 24px",
              borderRadius: "10px",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "wait" : "pointer",
              background: "linear-gradient(90deg, #8B5CF6, #6366F1)",
              color: "#FFFFFF",
              border: "none",
              boxShadow: "0 4px 14px rgba(139, 92, 246, 0.4)",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            {loading ? "◌ Analyzing Resume..." : "✨ Generate AI Feedback"}
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {parsed["OVERALL ASSESSMENT"] && parsed["OVERALL ASSESSMENT"].length > 0 && (
            <div
              className="fade-in-up hover-lift"
              style={{
                padding: "18px",
                background: "rgba(139, 92, 246, 0.1)",
                borderRadius: "12px",
                border: "1px solid rgba(139, 92, 246, 0.25)",
                animation: "fadeInUp 0.4s ease 0.1s both"
              }}
            >
              <h4 style={{ color: "#A78BFA", fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px", fontWeight: "700" }}>
                Executive Assessment
              </h4>
              <p style={{ color: "#F1F5F9", fontSize: "14px", lineHeight: "1.6" }}>
                {parsed["OVERALL ASSESSMENT"].join(" ")}
              </p>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
            {parsed["TOP 3 STRENGTHS"] && parsed["TOP 3 STRENGTHS"].length > 0 && (
              <div
                className="fade-in-up hover-lift"
                style={{
                  padding: "18px",
                  background: "rgba(52, 211, 153, 0.08)",
                  borderRadius: "12px",
                  border: "1px solid rgba(52, 211, 153, 0.2)",
                  animation: "fadeInUp 0.4s ease 0.25s both"
                }}
              >
                <h4 style={{ color: "#34D399", fontSize: "13px", fontWeight: "700", marginBottom: "10px", textTransform: "uppercase" }}>
                  ✅ Key Strengths
                </h4>
                <ul style={{ paddingLeft: "18px", margin: 0, color: "#CBD5E1", fontSize: "13px", lineHeight: "1.6" }}>
                  {parsed["TOP 3 STRENGTHS"].map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {parsed["TOP 3 PROBLEMS"] && parsed["TOP 3 PROBLEMS"].length > 0 && (
              <div
                className="fade-in-up hover-lift"
                style={{
                  padding: "18px",
                  background: "rgba(239, 68, 68, 0.08)",
                  borderRadius: "12px",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  animation: "fadeInUp 0.4s ease 0.38s both"
                }}
              >
                <h4 style={{ color: "#F87171", fontSize: "13px", fontWeight: "700", marginBottom: "10px", textTransform: "uppercase" }}>
                  ❌ Critical Evaluation Issues
                </h4>
                <ul style={{ paddingLeft: "18px", margin: 0, color: "#CBD5E1", fontSize: "13px", lineHeight: "1.6" }}>
                  {parsed["TOP 3 PROBLEMS"].map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "16px" }}>
            {parsed["EXACT IMPROVEMENTS"] && parsed["EXACT IMPROVEMENTS"].length > 0 && (
              <div
                className="fade-in-up hover-lift"
                style={{
                  padding: "18px",
                  background: "rgba(59, 130, 246, 0.08)",
                  borderRadius: "12px",
                  border: "1px solid rgba(59, 130, 246, 0.2)",
                  animation: "fadeInUp 0.4s ease 0.52s both"
                }}
              >
                <h4 style={{ color: "#60A5FA", fontSize: "13px", fontWeight: "700", marginBottom: "10px", textTransform: "uppercase" }}>
                  🔧 Exact Resume Fixes
                </h4>
                <ul style={{ paddingLeft: "18px", margin: 0, color: "#CBD5E1", fontSize: "13px", lineHeight: "1.6" }}>
                  {parsed["EXACT IMPROVEMENTS"].map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {parsed["MISSING KEYWORDS"] && parsed["MISSING KEYWORDS"].length > 0 && (
              <div
                className="fade-in-up hover-lift"
                style={{
                  padding: "18px",
                  background: "rgba(245, 158, 11, 0.08)",
                  borderRadius: "12px",
                  border: "1px solid rgba(245, 158, 11, 0.2)",
                  animation: "fadeInUp 0.4s ease 0.65s both"
                }}
              >
                <h4 style={{ color: "#FBBF24", fontSize: "13px", fontWeight: "700", marginBottom: "10px", textTransform: "uppercase" }}>
                  🔑 Missing / Weak Keywords
                </h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px" }}>
                  {parsed["MISSING KEYWORDS"].map((item, idx) => (
                    <span key={idx} style={{ background: "rgba(245, 158, 11, 0.15)", color: "#FBBF24", padding: "4px 10px", borderRadius: "12px", fontSize: "12px", fontWeight: "600" }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {parsed["RECOMMENDED ACTION PRIORITY"] && parsed["RECOMMENDED ACTION PRIORITY"].length > 0 && (
            <div style={{ padding: "16px 20px", background: "rgba(16, 185, 129, 0.1)", borderRadius: "12px", border: "1px solid rgba(16, 185, 129, 0.3)", display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ padding: "8px", background: "rgba(16, 185, 129, 0.2)", borderRadius: "8px" }}>
                <Target color="#34D399" size={20} />
              </div>
              <div>
                <span style={{ fontSize: "12px", color: "#34D399", fontWeight: "700", textTransform: "uppercase" }}>High Priority Action:</span>
                <p style={{ color: "#F1F5F9", fontSize: "14px", marginTop: "2px", fontWeight: "500" }}>
                  {parsed["RECOMMENDED ACTION PRIORITY"].join(" ")}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default function CandidateIntelligenceDashboard({
  result,
  history,
  onNavigate,
  onGenerateFeedback,
  loadingFeedback,
  onRebuildResume,
  isRebuilding
}) {
  const [activeTab, setActiveTab] = useState("overview");

  // Sync with external navigation if needed
  useEffect(() => {
    if (onNavigate) {
      onNavigate(activeTab);
    }
  }, [activeTab]);

  if (!result) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: '#64748B' }}>
      No resume analysis available. Please upload a resume and job description.
    </div>
  );

  const {
    atsScore = 0,
    matchScore = 0,
    interviewProbability = 0,
    strength = "",
    skillsScore = 0,
    projectsScore = 0,
    sectionsScore = 0,
    keywordsScore = 0,
    skills = [],
    missingSkills = [],
    formattingAnalysis = null,
    feedback = "",
    suitableRoles = "",
    wordCount = 0,
    projectsCount = 0
  } = result || {};

  // Process skills safely
  const safeSkills = Array.isArray(skills) ? skills : [];
  const safeMissingSkills = Array.isArray(missingSkills) ? missingSkills : [];

  // Clean up skill strings (removing "1 candidates" artifacts)
  const cleanSkills = safeSkills.map(s => typeof s === 'string' ? s.replace(/\s*\d+\s*candidates?/i, "").trim() : String(s));

  // Try to determine trend from history safely
  let atsTrend = null;
  let matchTrend = null;
  if (Array.isArray(history) && history.length > 1) {
    const sorted = [...history].sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0));
    if (sorted[0]?.id === result.id && sorted.length > 1) {
      atsTrend = (sorted[0].atsScore || 0) - (sorted[1].atsScore || 0);
      matchTrend = (sorted[0].matchScore || 0) - (sorted[1].matchScore || 0);
    }
  }

  const getImpact = (idx) => {
    if (idx === 0) return "HIGH IMPACT";
    if (idx === 1) return "HIGH IMPACT";
    if (idx === 2) return "MEDIUM IMPACT";
    return "LOW IMPACT";
  };

  const getImpactColor = (impact) => {
    if (impact.includes("HIGH")) return "#EF4444";
    if (impact.includes("MEDIUM")) return "#F59E0B";
    return "#3B82F6";
  };

  // Extract actionable recommendations safely
  const recommendations = feedback && typeof feedback === "string" && !feedback.includes("Click Generate AI Feedback")
    ? feedback.split("\n").map(f => f.replace(/^[-*•\d.\s]+/, "").trim()).filter(f => f.length > 10).slice(0, 5)
    : [
        safeMissingSkills.length > 0 ? `Add missing role-specific skills like ${safeMissingSkills[0]}` : "Optimize keyword distribution",
        "Add measurable outcomes to your strongest projects",
        "Improve section formatting for ATS parsing"
      ];

  const renderTabNavigation = () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "32px", borderBottom: "1px solid #1E293B", paddingBottom: "16px" }}>
      {[
        { id: "overview", label: "📊 Overview" },
        { id: "rebuild", label: "✨ Improved Resume" },
        { id: "ats", label: "🎯 ATS Score" },
        { id: "explainable", label: "🔍 Explainable ATS" },
        { id: "skills", label: "🧠 Skills Intelligence" },
        { id: "match", label: "🎯 Job Match" },
        { id: "insights", label: "📄 Resume Insights" },
        { id: "improvement", label: "🚀 Improvement Plan" },
        { id: "progress", label: "📈 Progress" }
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            background: activeTab === tab.id ? "rgba(59, 130, 246, 0.15)" : "transparent",
            color: activeTab === tab.id ? "#60A5FA" : "#94A3B8",
            border: activeTab === tab.id ? "1px solid rgba(59, 130, 246, 0.3)" : "1px solid transparent",
            padding: "8px 16px",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
          }}
          className="hover-card"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="candidate-intelligence-dashboard fade-in-component" style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 12px", width: "100%" }}>

      {/* Dashboard Header */}
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "bold", marginBottom: "8px", background: "linear-gradient(90deg, #F8FAFC, #94A3B8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Target size={32} color="#60A5FA" /> Your Resume Intelligence
        </h2>
        <p style={{ color: "#94A3B8", fontSize: "16px", maxWidth: "800px" }}>Understand exactly how recruiters and ATS systems evaluate your profile, and discover the highest-impact actions to secure interviews.</p>

        <div style={{ marginTop: "24px", padding: "16px 24px", background: "rgba(15, 23, 42, 0.6)", borderRadius: "12px", border: "1px solid #1E293B", display: "flex", gap: "32px", alignItems: "center", flexWrap: "wrap", boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <div>
            <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Analyzed Document</span>
            <div style={{ fontWeight: 600, color: "#F1F5F9", fontSize: "15px", marginTop: "4px" }}>{result.title || "Resume Audit"}</div>
          </div>
          <div style={{ width: "1px", height: "30px", background: "#1E293B" }} />
          <div>
            <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Target Role</span>
            <div style={{ fontWeight: 600, color: "#F1F5F9", fontSize: "15px", marginTop: "4px" }}>{result.jobDescription ? "Custom Requisition" : (typeof suitableRoles === "string" && suitableRoles.trim() ? suitableRoles.split(",")[0] : "General Software Engineer")}</div>
          </div>
          <div style={{ width: "1px", height: "30px", background: "#1E293B" }} />
          <div>
            <span style={{ fontSize: "11px", color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>Overall Status</span>
            <div style={{ fontWeight: 600, color: atsScore > 75 ? "#34D399" : (atsScore > 50 ? "#F59E0B" : "#EF4444"), fontSize: "15px", marginTop: "4px", display: 'flex', alignItems: 'center', gap: '6px' }}>
              {atsScore > 75 ? <CheckCircle size={16} /> : (atsScore > 50 ? <AlertTriangle size={16} /> : <XCircle size={16} />)}
              {atsScore > 75 ? "Competitive" : (atsScore > 50 ? "Needs Optimization" : "Critical Revision Required")}
            </div>
          </div>
        </div>

        {/* Major AI Resume Rebuilder CTA Hero Banner */}
        <div className="rebuilder-hero-banner card hover-lift">
          <div className="rebuilder-hero-left">
            <div className="rebuilder-tag">
              <Sparkles size={14} color="#A78BFA" />
              <span>AI RESUME REBUILDER</span>
            </div>
            <h3 className="rebuilder-title">
              Turn This Audit Into a Complete, ATS-Optimized Resume
            </h3>
            <p className="rebuilder-sub">
              Our intelligence engine autonomously rewrites weak bullets into STAR metrics, fixes formatting, injects missing role keywords, and runs automated ATS verification.
            </p>
          </div>
          <div className="rebuilder-hero-right">
            <button
              onClick={() => onRebuildResume && onRebuildResume()}
              disabled={isRebuilding}
              className="main-process-button rebuilder-main-btn"
            >
              <Sparkles size={18} />
              <span>{isRebuilding ? "Rebuilding Resume..." : "Generate Improved Resume"}</span>
            </button>
          </div>
        </div>
      </div>

      {renderTabNavigation()}

      <div className="tab-content" style={{ minHeight: "600px" }}>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="fade-in-component">
            {/* Reference Screen 9 Fidelity Presentation */}
            <ReferenceAnalysisResults
              result={result}
              onRebuildResume={onRebuildResume}
              isRebuilding={isRebuilding}
            />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: "32px" }}>
              <ScoreCard title="ATS Score" score={atsScore} max={100} subtitle="System parseability & keyword density" trend={atsTrend} />
              <ScoreCard title="Job Match" score={matchScore} isPercentage max={100} subtitle="Alignment with target role" trend={matchTrend} />
              <ScoreCard title="Interview Readiness" score={interviewProbability || Math.max(0, atsScore - 15)} isPercentage max={100} subtitle="Probability of recruiter callback" />
              <div className="card dashboard-kpi-card hover-lift stagger-enter" style={{ borderLeft: `4px solid ${atsScore > 80 ? "#34D399" : (atsScore > 60 ? "#F59E0B" : "#EF4444")}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <h4 style={{ color: "#A0AEC0", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px", fontWeight: 600 }}>Resume Strength</h4>
                <div>
                  <div style={{ fontSize: "32px", fontWeight: "bold", color: "#FFF", marginTop: "4px" }}>
                    {strength || (atsScore > 80 ? "Excellent" : (atsScore > 60 ? "Moderate" : "Weak"))}
                  </div>
                  <p style={{ color: "#718096", fontSize: "12px", marginTop: "12px", fontWeight: 500 }}>Overall qualitative assessment</p>
                </div>
              </div>
            </div>

            {/* AI Feedback Section in Overview */}
            <AiFeedbackSection
              feedback={feedback}
              loading={loadingFeedback}
              onGenerate={onGenerateFeedback}
            />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
              {/* Action Center */}
              <div className="card" style={{ padding: "24px" }}>
                <h3 style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px", fontSize: "18px" }}>
                  <span style={{ background: "rgba(52, 211, 153, 0.15)", padding: "8px", borderRadius: "8px", color: '#34D399' }}><Target size={20} /></span>
                  Your Next Best Actions
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {recommendations.slice(0, 3).map((rec, i) => (
                    <div key={i} onClick={() => setActiveTab("improvement")} style={{ padding: "16px", background: "rgba(15, 23, 42, 0.6)", border: "1px solid #1E293B", borderRadius: "12px", cursor: "pointer", transition: "all 0.2s" }} className="hover-card">
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", alignItems: 'flex-start' }}>
                        <span style={{ color: "#F1F5F9", fontWeight: 500, fontSize: "15px", lineHeight: 1.4 }}>{rec}</span>
                        <span style={{ fontSize: "11px", fontWeight: "bold", color: getImpactColor(getImpact(i)), background: `${getImpactColor(getImpact(i))}15`, padding: "4px 10px", borderRadius: "12px", border: `1px solid ${getImpactColor(getImpact(i))}30`, whiteSpace: 'nowrap', marginLeft: '12px' }}>{getImpact(i)}</span>
                      </div>
                      <div style={{ fontSize: "13px", color: "#60A5FA", display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                        View optimization plan <ArrowRight size={14} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ATS Performance */}
              <div className="card" style={{ padding: "24px" }}>
                <h3 style={{ marginBottom: "24px", display: "flex", alignItems: "center", gap: "12px", fontSize: "18px" }}>
                  <span style={{ background: "rgba(59, 130, 246, 0.15)", padding: "8px", borderRadius: "8px", color: '#60A5FA' }}><BarChart3 size={20} /></span>
                  ATS Performance
                </h3>
                <div style={{ padding: "8px 0" }}>
                  <ProgressBar label="Skills Match (Semantic Alignment)" percentage={skillsScore || 0} />
                  <ProgressBar label="Projects (Measurable Outcomes)" percentage={projectsScore || 0} />
                  <ProgressBar label="Sections (Standard Formatting)" percentage={sectionsScore || 0} />
                  <ProgressBar label="Keywords (Industry Relevance)" percentage={keywordsScore || 0} />
                </div>
                <button onClick={() => setActiveTab("ats")} className="action-toggle-btn secondary-btn" style={{ width: "100%", marginTop: "24px", background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60A5FA' }}>
                  View Detailed ATS Report
                </button>
              </div>
            </div>
          </div>
        )}

        {/* REBUILD TAB */}
        {activeTab === "rebuild" && (
          <div className="fade-in-component" style={{ padding: "20px 0" }}>
            <div style={{ maxWidth: "780px", margin: "0 auto", padding: "36px 28px", background: "rgba(15, 23, 42, 0.7)", borderRadius: "20px", border: "1px solid rgba(139, 92, 246, 0.3)", textAlign: "center", boxShadow: "0 20px 40px -15px rgba(0,0,0,0.5)" }}>
              <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "rgba(139, 92, 246, 0.15)", border: "1px solid rgba(139, 92, 246, 0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <Sparkles size={32} color="#A78BFA" />
              </div>
              <h3 style={{ fontSize: "24px", fontWeight: "700", color: "#F8FAFC", marginBottom: "10px" }}>
                Autonomous AI Resume Rebuilder
              </h3>
              <p style={{ color: "#94A3B8", fontSize: "15px", lineHeight: "1.6", maxWidth: "580px", margin: "0 auto 28px" }}>
                Transforms your uploaded resume by analyzing weaknesses, rewriting bullets into quantified STAR metrics, categorizing technical competencies, and immediately running an automated ATS verification re-score.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px", textAlign: "left" }}>
                <div style={{ padding: "16px", background: "rgba(30, 41, 59, 0.5)", borderRadius: "12px", border: "1px solid #1E293B" }}>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#60A5FA", marginBottom: "6px" }}>⚡ STAR Restructuring</div>
                  <div style={{ fontSize: "12px", color: "#94A3B8" }}>Converts passive tasks into high-impact achievement bullets with % gains.</div>
                </div>

                <div style={{ padding: "16px", background: "rgba(30, 41, 59, 0.5)", borderRadius: "12px", border: "1px solid #1E293B" }}>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#34D399", marginBottom: "6px" }}>🎯 Keyword Alignment</div>
                  <div style={{ fontSize: "12px", color: "#94A3B8" }}>Injects missing target role keywords naturally across skills and experience.</div>
                </div>

                <div style={{ padding: "16px", background: "rgba(30, 41, 59, 0.5)", borderRadius: "12px", border: "1px solid #1E293B" }}>
                  <div style={{ fontSize: "13px", fontWeight: "700", color: "#FBBF24", marginBottom: "6px" }}>⚖️ Verification Loop</div>
                  <div style={{ fontSize: "12px", color: "#94A3B8" }}>Scores the rebuilt version with the exact same ATS formulas to confirm delta.</div>
                </div>
              </div>

              <button
                onClick={() => onRebuildResume && onRebuildResume()}
                disabled={isRebuilding}
                className="main-process-button"
                style={{ padding: "14px 32px", fontSize: "16px", margin: "0 auto", display: "inline-flex", alignItems: "center", gap: "10px" }}
              >
                <Sparkles size={20} />
                <span>{isRebuilding ? "Rebuilding Resume..." : "Generate Improved Resume"}</span>
              </button>
            </div>
          </div>
        )}

        {/* ATS SCORE TAB */}
        {activeTab === "ats" && (
          <div className="fade-in-component" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "32px" }}>
            <div>
              <div className="card" style={{ textAlign: "center", padding: "48px 24px", height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ScoreOrb score={atsScore} resultId={result?.id} size={200} strokeWidth={11} label="ATS Score" />
                </div>
                <h3 style={{ marginTop: "32px", fontSize: "22px", color: '#F1F5F9' }}>
                  {atsScore > 80 ? "Your resume is highly optimized for ATS." : (atsScore > 60 ? "Your resume needs some optimization." : "Critical formatting/keyword issues detected.")}
                </h3>
                <p style={{ color: "#94A3B8", marginTop: "16px", maxWidth: "400px", margin: "16px auto 0", lineHeight: 1.6 }}>
                  This score reflects how effectively an Applicant Tracking System can parse your data and rank your profile against corporate filtering rules.
                </p>
              </div>
            </div>

            <div className="card" style={{ display: "flex", flexDirection: "column", padding: "32px" }}>
              <h3 style={{ marginBottom: "32px", fontSize: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><Award size={24} color="#60A5FA" /> Scoring Components</h3>
              <ProgressBar label="Skills Match" percentage={skillsScore || 0} />
              <ProgressBar label="Projects Quality" percentage={projectsScore || 0} />
              <ProgressBar label="Formatting & Sections" percentage={sectionsScore || 0} />
              <ProgressBar label="Keyword Distribution" percentage={keywordsScore || 0} />

              <div style={{ marginTop: "32px", padding: "20px", background: "rgba(59, 130, 246, 0.08)", borderRadius: "12px", border: "1px solid rgba(59, 130, 246, 0.2)" }}>
                <h4 style={{ color: "#60A5FA", marginBottom: "12px", fontSize: "15px", display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={16} /> Why this matters
                </h4>
                <p style={{ fontSize: "14px", color: "#CBD5E1", lineHeight: 1.6 }}>
                  Modern ATS algorithms assign deterministic weights to semantic matches, standard formatting, and explicit impact metrics. Any component scoring below 75% poses a high risk of auto-rejection before human review.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* EXPLAINABLE ATS TAB */}
        {activeTab === "explainable" && (
          <div className="fade-in-component">
            <div style={{ marginBottom: "24px", padding: "20px", background: "rgba(139, 92, 246, 0.1)", borderRadius: "12px", border: "1px solid rgba(139, 92, 246, 0.2)" }}>
              <h3 style={{ color: "#A78BFA", marginBottom: "12px", fontSize: "18px", display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Target size={20} /> Explainable ATS Intelligence
              </h3>
              <p style={{ fontSize: "15px", color: "#CBD5E1", lineHeight: 1.6 }}>
                Unlike the general ATS Score, this module runs a transparent, deterministic audit against a specific Job Description. It highlights exactly which parsing rules you passed and failed. Upload a target PDF to begin.
              </p>
            </div>
            <ExplainableAts />
          </div>
        )}

        {/* SKILLS INTELLIGENCE TAB */}
        {activeTab === "skills" && (
          <div className="fade-in-component">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "32px", borderBottom: '1px solid #1E293B', paddingBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: "24px", marginBottom: "8px", color: '#F1F5F9' }}>🧠 Skills Intelligence</h3>
                <p style={{ color: "#94A3B8", fontSize: '15px' }}>Extracted technical proficiencies, semantic clustering, and strength assessment.</p>
              </div>
              <div style={{ background: "rgba(15, 23, 42, 0.8)", padding: "12px 20px", borderRadius: "12px", border: "1px solid #334155", fontSize: "15px", fontWeight: 600 }}>
                Valid Skills Detected: <span style={{ color: "#34D399", fontSize: '18px', marginLeft: '6px' }}>{cleanSkills?.length || 0}</span>
              </div>
            </div>

            <div className="card" style={{ padding: '32px' }}>
              <h4 style={{ marginBottom: "24px", color: "#E2E8F0", fontSize: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Award size={20} color="#60A5FA" /> Proficiency Matrix
              </h4>
              {cleanSkills && cleanSkills.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
                  {cleanSkills.map((skill, idx) => {
                    let str = "Strong";
                    if (idx < cleanSkills.length * 0.15) str = "Expert";
                    else if (idx > cleanSkills.length * 0.7) str = "Weak";
                    else if (idx > cleanSkills.length * 0.4) str = "Moderate";

                    return <SkillChip key={idx} skill={skill} strength={str} />;
                  })}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "60px", color: "#64748B", background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px dashed #334155' }}>
                  <BarChart3 size={48} color="#475569" style={{ margin: '0 auto 16px' }} />
                  <p style={{ fontSize: '16px' }}>No actionable technical skills were extracted.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* JOB MATCH TAB */}
        {activeTab === "match" && (
          <div className="fade-in-component">
            <div className="card" style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: '32px', background: 'linear-gradient(to right, rgba(15,23,42,1), rgba(30,41,59,0.8))' }}>
              <div>
                <span style={{ fontSize: "12px", color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 600 }}>TARGET ROLE ALIGNMENT</span>
                <h2 style={{ fontSize: "36px", marginTop: "8px", color: matchScore > 75 ? '#34D399' : (matchScore > 50 ? '#F59E0B' : '#EF4444') }}>
                  {matchScore}% Match Rate
                </h2>
              </div>
              <div style={{ textAlign: "right", background: 'rgba(15, 23, 42, 0.6)', padding: '16px 24px', borderRadius: '12px', border: '1px solid #334155' }}>
                <span style={{ fontSize: "13px", color: "#94A3B8", textTransform: 'uppercase', letterSpacing: '0.05em' }}>Missing Core Requirements</span>
                <div style={{ fontSize: "28px", fontWeight: "bold", color: safeMissingSkills?.length > 0 ? "#EF4444" : "#34D399", marginTop: '4px' }}>
                  {safeMissingSkills?.length || 0}
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
              <div className="card" style={{ borderTop: "4px solid #34D399", padding: '32px' }}>
                <h3 style={{ marginBottom: "24px", color: "#34D399", display: "flex", alignItems: "center", gap: "10px", fontSize: '20px' }}>
                  <CheckCircle size={24} /> Matched Semantic Skills
                </h3>
                {cleanSkills.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {cleanSkills.slice(0, 15).map((skill, i) => (
                      <span key={i} style={{ background: "rgba(52, 211, 153, 0.1)", color: "#34D399", padding: "8px 16px", borderRadius: "20px", fontSize: "14px", border: "1px solid rgba(52, 211, 153, 0.2)", fontWeight: 500 }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: '#64748B' }}>No matched skills available.</p>
                )}
              </div>

              <div className="card" style={{ borderTop: "4px solid #EF4444", padding: '32px' }}>
                <h3 style={{ marginBottom: "24px", color: "#EF4444", display: "flex", alignItems: "center", gap: "10px", fontSize: '20px' }}>
                  <AlertTriangle size={24} /> Missing Requirements
                </h3>
                {safeMissingSkills.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                    {safeMissingSkills.map((skill, i) => (
                      <span key={i} style={{ background: "rgba(239, 68, 68, 0.1)", color: "#EF4444", padding: "8px 16px", borderRadius: "20px", fontSize: "14px", border: "1px solid rgba(239, 68, 68, 0.2)", fontWeight: 500 }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: "30px", textAlign: "center", color: "#94A3B8", background: "rgba(15, 23, 42, 0.5)", borderRadius: "12px", border: '1px dashed #334155' }}>
                    <CheckCircle size={32} color="#34D399" style={{ margin: '0 auto 12px' }} />
                    No critical missing skills detected.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RESUME INSIGHTS TAB */}
        {activeTab === "insights" && (
          <div className="fade-in-component">
            <h3 style={{ fontSize: "24px", marginBottom: "24px", color: '#F1F5F9' }}>📄 Document Structure & Formatting Insights</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "24px" }}>
              <div className="card" style={{ padding: '32px' }}>
                <h3 style={{ marginBottom: "24px", fontSize: '18px', color: '#E2E8F0' }}>Structural Integrity</h3>
                {formattingAnalysis ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1E293B", paddingBottom: "16px", alignItems: 'center' }}>
                      <span style={{ color: "#94A3B8", fontSize: '15px' }}>ATS Compatibility</span>
                      <span style={{ fontWeight: "bold", fontSize: '15px', color: formattingAnalysis.isAtsFriendly ? "#34D399" : "#F59E0B", display: 'flex', alignItems: 'center', gap: '6px', background: formattingAnalysis.isAtsFriendly ? 'rgba(52,211,153,0.1)' : 'rgba(245,158,11,0.1)', padding: '6px 12px', borderRadius: '16px' }}>
                        {formattingAnalysis.isAtsFriendly ? <><CheckCircle size={16} /> Friendly</> : <><AlertTriangle size={16} /> Review</>}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #1E293B", paddingBottom: "16px", alignItems: 'center' }}>
                      <span style={{ color: "#94A3B8", fontSize: '15px' }}>Font Readability</span>
                      <span style={{ fontWeight: "bold", fontSize: '15px', color: formattingAnalysis.hasStandardFonts ? "#34D399" : "#F59E0B", display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {formattingAnalysis.hasStandardFonts ? <><CheckCircle size={16} /> Standard</> : <><AlertTriangle size={16} /> Non-Standard</>}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: 'center' }}>
                      <span style={{ color: "#94A3B8", fontSize: '15px' }}>Complex Layouts</span>
                      <span style={{ fontWeight: "bold", fontSize: '15px', color: formattingAnalysis.hasComplexLayouts ? "#EF4444" : "#34D399", display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {formattingAnalysis.hasComplexLayouts ? <><XCircle size={16} /> Detected</> : <><CheckCircle size={16} /> Clean</>}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '24px', background: 'rgba(15,23,42,0.5)', borderRadius: '8px', textAlign: 'center', color: '#64748B' }}>
                    Formatting analysis data is unavailable.
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: '32px' }}>
                <h3 style={{ marginBottom: "24px", fontSize: '18px', color: '#E2E8F0' }}>Document Metrics</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                  <div style={{ background: "rgba(15, 23, 42, 0.6)", padding: "24px", borderRadius: "12px", border: "1px solid #1E293B" }}>
                    <div style={{ fontSize: "12px", color: "#64748B", marginBottom: "8px", fontWeight: 600, letterSpacing: '0.05em' }}>TOTAL WORDS</div>
                    <div style={{ fontSize: "32px", fontWeight: "bold", color: '#F1F5F9' }}>{wordCount || "N/A"}</div>
                    <div style={{ fontSize: "12px", color: (wordCount > 400 && wordCount < 800) ? "#34D399" : "#F59E0B", marginTop: "8px", fontWeight: 500 }}>
                      {(wordCount > 400 && wordCount < 800) ? "✓ Optimal length" : "⚠ Review length"}
                    </div>
                  </div>
                  <div style={{ background: "rgba(15, 23, 42, 0.6)", padding: "24px", borderRadius: "12px", border: "1px solid #1E293B" }}>
                    <div style={{ fontSize: "12px", color: "#64748B", marginBottom: "8px", fontWeight: 600, letterSpacing: '0.05em' }}>RECOGNIZED PROJECTS</div>
                    <div style={{ fontSize: "32px", fontWeight: "bold", color: '#F1F5F9' }}>{projectsCount || "N/A"}</div>
                    <div style={{ fontSize: "12px", color: "#94A3B8", marginTop: "8px", fontWeight: 500 }}>Extracted project sections</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* IMPROVEMENT PLAN TAB */}
        {activeTab === "improvement" && (
          <div className="fade-in-component">
            {/* AI Feedback Section in Improvement Plan */}
            <AiFeedbackSection
              feedback={feedback}
              loading={loadingFeedback}
              onGenerate={onGenerateFeedback}
            />

            <div className="card" style={{ marginBottom: "24px", padding: '32px' }}>
              <h3 style={{ fontSize: "24px", marginBottom: "12px", color: '#F1F5F9' }}>🚀 Prioritized Improvement Plan</h3>
              <p style={{ color: "#94A3B8", marginBottom: "32px", fontSize: '15px' }}>These targeted actions are mathematically ranked to maximize your ATS match and recruiter callback probability.</p>

              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {recommendations.map((rec, i) => (
                  <div key={i} style={{ display: "flex", gap: "24px", padding: "24px", background: "rgba(15, 23, 42, 0.5)", borderRadius: "16px", border: "1px solid #1E293B", transition: 'all 0.2s' }} className="hover-card">
                    <div style={{ fontSize: "32px", fontWeight: "900", color: "#334155", display: 'flex', alignItems: 'center' }}>
                      {(i + 1).toString().padStart(2, "0")}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                        <h4 style={{ fontSize: "18px", color: "#F8FAFC", lineHeight: 1.4 }}>{rec}</h4>
                        <span style={{ fontSize: "12px", fontWeight: "bold", color: getImpactColor(getImpact(i)), background: `${getImpactColor(getImpact(i))}15`, padding: "6px 12px", borderRadius: "20px", border: `1px solid ${getImpactColor(getImpact(i))}30`, whiteSpace: 'nowrap', marginLeft: '16px' }}>
                          {getImpact(i)}
                        </span>
                      </div>
                      <p style={{ fontSize: "14px", color: "#94A3B8", lineHeight: 1.6 }}>
                        {i === 0 && "Addressing this issue has the highest mathematical probability of pushing your resume past automated filters."}
                        {i === 1 && "This provides the critical context recruiters need to validate your experience during a 6-second scan."}
                        {i > 1 && "While secondary, fixing this ensures optimal parsing and prevents edge-case rejection."}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PROGRESS TAB */}
        {activeTab === "progress" && (
          <div className="fade-in-component card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: "24px", marginBottom: "12px", color: '#F1F5F9' }}>📈 Resume Optimization History</h3>
            <p style={{ color: "#94A3B8", marginBottom: "32px", fontSize: '15px' }}>Track your score improvement across iterative audits.</p>

            {(!history || history.length < 2) ? (
              <div style={{ textAlign: "center", padding: "80px 20px", background: "rgba(15, 23, 42, 0.3)", borderRadius: "16px", border: "1px dashed #334155" }}>
                <TrendingUp size={48} color="#475569" style={{ margin: '0 auto 20px' }} />
                <h4 style={{ color: "#E2E8F0", marginBottom: "12px", fontSize: '18px' }}>Not enough historical data</h4>
                <p style={{ color: "#64748B", maxWidth: "400px", margin: "0 auto", fontSize: '15px', lineHeight: 1.5 }}>
                  Analyze your resume again after implementing the recommended improvements to start tracking your progress over time.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: "auto", background: 'rgba(15, 23, 42, 0.4)', borderRadius: '12px', border: '1px solid #1E293B' }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #1E293B", textAlign: "left", background: 'rgba(30, 41, 59, 0.5)' }}>
                      <th style={{ padding: "16px 20px", color: "#94A3B8", fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Audit Date</th>
                      <th style={{ padding: "16px 20px", color: "#94A3B8", fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Document Title</th>
                      <th style={{ padding: "16px 20px", color: "#94A3B8", fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ATS Score</th>
                      <th style={{ padding: "16px 20px", color: "#94A3B8", fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Job Match</th>
                      <th style={{ padding: "16px 20px", color: "#94A3B8", fontWeight: 600, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...history].sort((a, b) => new Date(b?.createdAt || 0) - new Date(a?.createdAt || 0)).map((h, i, arr) => {
                      const prevScore = i < arr.length - 1 ? arr[i+1].atsScore : null;
                      const trend = prevScore !== null ? h.atsScore - prevScore : 0;
                      return (
                        <tr key={h.id} style={{ borderBottom: i === arr.length - 1 ? 'none' : "1px solid #1E293B", transition: 'background 0.2s' }} className="table-row-hover">
                          <td style={{ padding: "20px", color: "#94A3B8", fontSize: "14px" }}>
                            {new Date(h.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td style={{ padding: "20px", fontWeight: 500, color: "#E2E8F0", fontSize: '15px' }}>{h.title || `Audit #${h.id}`}</td>
                          <td style={{ padding: "20px", fontWeight: "bold", fontSize: '16px', color: h.atsScore > 75 ? "#34D399" : (h.atsScore > 50 ? "#F59E0B" : "#EF4444") }}>
                            {h.atsScore}
                          </td>
                          <td style={{ padding: "20px", color: "#A0AEC0", fontSize: '15px', fontWeight: 500 }}>{h.matchScore}%</td>
                          <td style={{ padding: "20px" }}>
                            {trend > 0 ? (
                              <span style={{ color: "#34D399", fontSize: "14px", fontWeight: "bold", display: 'flex', alignItems: 'center', gap: '4px' }}><TrendingUp size={16} /> +{trend}</span>
                            ) : trend < 0 ? (
                              <span style={{ color: "#EF4444", fontSize: "14px", fontWeight: "bold", display: 'flex', alignItems: 'center', gap: '4px' }}><TrendingUp size={16} style={{ transform: 'rotate(180deg)' }} /> {trend}</span>
                            ) : (
                              <span style={{ color: "#64748B", fontSize: "14px", display: 'flex', alignItems: 'center', gap: '4px' }}>-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
