import SavedAnalysisHistory from "./components/SavedAnalysisHistory";
import ResumeUpload from "./components/ResumeUpload";
import JobUpload from "./components/JobUpload";
import CandidateIntelligenceDashboard from "./components/CandidateIntelligenceDashboard";
import ActionButtons from "./components/ActionButtons";
import Login from "./components/Login";
import Register from "./components/Register";
import ResumeVsResume from "./components/ResumeVsResume";
import ResumeVsJds from "./components/ResumeVsJds";
import MultipleResumesVsJd from "./components/MultipleResumesVsJd";
import AuthLayout from "./components/AuthLayout";
import RecruiterDashboard from "./components/RecruiterDashboard";
import ExplainableAts from "./components/ExplainableAts";
import KnowledgeGraphView from "./components/KnowledgeGraphView";
import RecruiterInsightsView from "./components/RecruiterInsightsView";
import ThemeToggle from "./components/ThemeToggle";
import AnalysisProgressModal from "./components/AnalysisProgressModal";
import GenerationProgressModal from "./components/GenerationProgressModal";
import GeneratedResumeStudio from "./components/GeneratedResumeStudio";
import HeroIntelligenceScene from "./components/motion/HeroIntelligenceScene";
import SingleResumeVisualWorkspace from "./components/motion/SingleResumeVisualWorkspace";
import ModeTransitionScene from "./components/motion/ModeTransitionScene";
import ModeSelectionModal from "./components/ModeSelectionModal";
import LandingPage from "./components/LandingPage";
import ErrorBoundary from "./components/ErrorBoundary";
import AIIntelligencePipeline from "./components/motion/AIIntelligencePipeline";
import { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import { downloadAtsReportPdf } from "./utils/pdf/downloadAtsReportPdf.js";
import { calculateAtsGrade } from "./utils/scoring.js";
import { extractItemsAsCleanStrings, generatePersonalizedSuggestion } from "./utils/textHelpers.js";
import "./App.css";

// Configure global Axios request interceptor to attach JWT token to all requests
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      if (localStorage.getItem("token")) {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        localStorage.removeItem("email");
      }
    }
    return Promise.reject(error);
  }
);

// Set default API base URL
axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL || "";

// Helper to fetch history from the API
const fetchHistoryApi = async (setHistory, setHistoryLoading) => {
  if (!localStorage.getItem("token")) return;
  setHistoryLoading(true);
  try {
    const response = await axios.get("/api/resume/history");
    setHistory(response.data);
  } catch (error) {
    console.error("Failed to load historical analyses:", error);
  } finally {
    setHistoryLoading(false);
  }
};

function App() {
  // Theme state: dark (default) or light (Document Intelligence Canvas)
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  // Rebuilder states
  const [rebuilding, setRebuilding] = useState(false);
  const [rebuildData, setRebuildData] = useState(null);
  const [showRebuildStudio, setShowRebuildStudio] = useState(false);

  // Authentication & View states (Default to dashboard for optional guest authentication)
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const email = localStorage.getItem("email");
    return token ? { token, username, email } : null;
  });

  const [view, setView] = useState("dashboard");

  // Sync theme attribute on document root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark");
  };

  const handleContinueAsGuest = () => {
    setView("dashboard");
  };

  // Active dashboard tab state (audit, compare-resumes, compare-jds, leaderboard)
  const [tab, setTab] = useState("audit");

  // Recruiter Dashboard View and tabs
  const [mode, setMode] = useState("candidate"); // candidate, recruiter
  const [modeTransition, setModeTransition] = useState(null); // to-recruiter, to-candidate
  const [recruiterTab, setRecruiterTab] = useState("dashboard"); // dashboard, explain, graph, insights
  const [showModeModal, setShowModeModal] = useState(false);

  const handleToggleMode = () => {
    const nextMode = mode === "candidate" ? "recruiter" : "candidate";
    setModeTransition(nextMode === "recruiter" ? "to-recruiter" : "to-candidate");
    setTimeout(() => {
      setMode(nextMode);
    }, 380);
  };

  // History tracking state
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Resume Analyzer primary states
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [resumeExtractionData, setResumeExtractionData] = useState(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [jobUploaded, setJobUploaded] = useState(false);

  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingJob, setUploadingJob] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState("");
  const [analysisError, setAnalysisError] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const [result, setResult] = useState(null);

  const [resumeFileName, setResumeFileName] = useState("");
  const [jobFileName, setJobFileName] = useState("");
  const [show3DTransition, setShow3DTransition] = useState(false);

  const resumeInputRef = useRef(null);
  const jobInputRef = useRef(null);

  // Fetch History API callback for event handlers
  const fetchHistory = async () => {
    await fetchHistoryApi(setHistory, setHistoryLoading);
  };

  // Sync historical audits on mount/user/view changes
  useEffect(() => {
    if (user && view === "dashboard") {
      fetchHistoryApi(setHistory, setHistoryLoading);
    }
  }, [user, view]);

  // Auth Action handlers
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setView("dashboard");
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("email");
    setUser(null);
    setView("login");
    // Clear analyzer working memory
    setResult(null);
    setResumeText("");
    setJobDescription("");
    setResumeUploaded(false);
    setJobUploaded(false);
    setResumeExtractionData(null);
    setHistory([]);
  };

  // History action handlers
  const handleSelectAnalysis = (analysis) => {
    setResult(analysis);
    setResumeText(analysis.resumeText || "");
    const rawJd = analysis.jobDescription;
    const jdText = typeof rawJd === "string" ? rawJd : (rawJd?.text || "");
    setJobDescription(jdText);
    setResumeUploaded(true);
    setJobUploaded(Boolean(jdText.trim()));
    setResumeFileName(analysis.title ? analysis.title.replace(" Audit", "") + ".pdf" : "");
    setJobFileName("");
    setResumeExtractionData({
      detectedSections: analysis.detectedSections || [],
      skills: analysis.skills || analysis.foundSkills || [],
      wordCount: analysis.wordCount || 0
    });
    setTab("audit"); // Automatically switch back to audit view to preview analysis
  };

  const handleDeleteAnalysis = async (id) => {
    try {
      await axios.delete(`/api/resume/history/${id}`);
      setHistory(history.filter((a) => a.id !== id));
      // If we are currently viewing the deleted report, reset results
      if (result && result.id === id) {
        setResult(null);
        setResumeText("");
        setJobDescription("");
        setResumeUploaded(false);
        setJobUploaded(false);
        setResumeExtractionData(null);
      }
    } catch (error) {
      console.error("Failed to delete analysis:", error);
      alert("Failed to delete analysis record.");
    }
  };

  const getBarColor = (score) => {
    if (score >= 90) return "linear-gradient(90deg, #34D399, #059669)";
    if (score >= 70) return "linear-gradient(90deg, #FBBF24, #D97706)";
    if (score >= 40) return "linear-gradient(90deg, #FB923C, #EA580C)";
    return "linear-gradient(90deg, #F87171, #DC2626)";
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case "Excellent":
        return "var(--color-success)";
      case "Good":
        return "var(--color-primary)";
      case "Average":
        return "var(--color-warning)";
      default:
        return "var(--color-error)";
    }
  };

  const uploadResume = async (file) => {
    if (!file) return;
    setResumeFileName(file.name);
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "/api/resume/upload",
        formData
      );

      setResumeText(response.data.resumeText);
      setResumeUploaded(true);
      setResumeExtractionData({
        detectedSections: response.data.detectedSections || [],
        skills: response.data.skills || [],
        wordCount: response.data.wordCount || 0
      });

      // Auto-save: sync history if user is logged in
      if (user) {
        fetchHistory();
      }
    } catch (error) {
      console.error(error);
      const serverMsg = error.response?.data?.message || error.response?.data;
      if (typeof serverMsg === "string" && serverMsg.includes("readable text")) {
        alert(serverMsg);
      } else {
        alert("Resume upload failed. Please check if the PDF contains readable text.");
      }
      setResumeFileName("");
    } finally {
      setUploadingResume(false);
    }
  };

  const uploadJobDescription = async (file) => {
    if (!file) return;
    setJobFileName(file.name);
    setUploadingJob(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "/api/resume/upload-job",
        formData
      );

      const rawJd = response.data?.jobDescription || response.data?.text || response.data;
      const extractedJobText = typeof rawJd === "string" ? rawJd : (rawJd?.text || (typeof rawJd === "object" ? JSON.stringify(rawJd) : String(rawJd || "")));
      setJobDescription(extractedJobText);
      setJobUploaded(Boolean(extractedJobText.trim()));
    } catch (error) {
      console.error(error);
      alert("Job Description upload failed");
      setJobFileName("");
    } finally {
      setUploadingJob(false);
    }
  };

  const handleRemoveResume = useCallback(() => {
    setResumeText("");
    setResumeFileName("");
    setResumeUploaded(false);
    setResult(null); // Clear result since the input changed
  }, []);

  const handleRemoveJob = useCallback(() => {
    setJobDescription("");
    setJobFileName("");
    setJobUploaded(false);
  }, []);

  const analyzeResume = async () => {
    if (!resumeText) {
      alert("Upload Resume First");
      return;
    }

    const safeJdText = typeof jobDescription === "string" ? jobDescription : (jobDescription?.text || "");
    if (!safeJdText.trim()) {
      alert("Upload Job Description First");
      return;
    }

    setAnalyzing(true);
    setAnalysisError(null);

    const steps = [
      "Extracting Resume text...",
      "Analyzing section formatting...",
      "Matching ATS keywords...",
      "Scoring experience and projects...",
      "Finalizing ATS report..."
    ];
    let currentStep = 0;
    setAnalyzingStep(steps[0]);
    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setAnalyzingStep(steps[currentStep]);
      }
    }, 1500);

    try {
      const response = await axios.post(
        "/api/resume/analyze",
        {
          resumeText,
          resumeFileName,
          jobDescription: safeJdText
        }
      );

      setResult(response.data);

      // Auto-save: sync history if user is logged in
      if (user) {
        fetchHistory();
      }
    } catch (error) {
      console.error("Analysis Error:", error);
      const serverMsg = error.response?.data?.message || (typeof error.response?.data === 'string' ? error.response.data : error.message);
      setAnalysisError(serverMsg || "Analysis Failed. Please check backend connection and try again.");
    } finally {
      clearInterval(stepInterval);
      setAnalyzing(false);
      setAnalyzingStep("");
    }
  };

  const generateFeedback = async () => {
    if (!result) return;

    setLoadingFeedback(true);
    try {
      const response = await axios.post(
        "/api/resume/feedback",
        {
          resumeText,
          jobDescription
        }
      );

      setResult({
        ...result,
        feedback: response.data
      });

      // Auto-save feedback: sync history list
      if (user) {
        fetchHistory();
      }
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.status === 401
        ? "Session expired. Please sign in again to generate AI feedback."
        : (typeof error.response?.data === "string" ? error.response.data : "AI feedback temporarily unavailable. Please try again.");
      setResult({
        ...result,
        feedback: errorMsg
      });
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleDownloadAtsReportPdf = () => {
    if (!result) return;
    setGeneratingPdf(true);
    try {
      downloadAtsReportPdf({ result, resumeText, jobDescription });
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleRebuildResume = async (options = {}) => {
    if (!result || !result.resumeText) {
      alert("Please upload and analyze a resume first before generating an improved version.");
      return;
    }

    setRebuilding(true);
    try {
      const response = await axios.post("/api/resume/rebuild", {
        resumeText: result.resumeText,
        jobDescription: result.jobDescription || jobDescription || "",
        feedback: result.feedback || "",
        originalAtsScore: result.atsScore || 0,
        templatePreference: options.templatePreference || "preserve",
        customRefinementPrompt: options.customRefinementPrompt || ""
      });

      setRebuildData(response.data);
      setShowRebuildStudio(true);
    } catch (error) {
      console.error("Resume rebuild failed:", error);
      alert("Failed to generate improved resume. Please check connection and try again.");
    } finally {
      setRebuilding(false);
    }
  };

  return (
    <div className="app-root">
      {/* Universal Navigation Header */}
      <nav className="app-nav">
        <div className="nav-content">
          <div className="nav-brand" onClick={() => setView("landing")} style={{ cursor: "pointer" }} title="View Landing Page">
            🚀 AI Resume Analyzer & ATS Optimizer
          </div>
          <div className="nav-menu" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              onClick={() => setView(view === "landing" ? "dashboard" : "landing")}
              className="auth-link-btn"
              style={{ fontWeight: "600", color: view === "landing" ? "#38BDF8" : undefined }}
            >
              {view === "landing" ? "📊 Workspace" : "🏠 Landing"}
            </button>

            <button
              onClick={() => setShowModeModal(true)}
              className="mode-pill-btn"
              title="Click to choose Candidate or Recruiter Workspace (Screen 4)"
            >
              <span className="mode-pill-icon">{mode === "candidate" ? "👤" : "💼"}</span>
              <span className="mode-pill-label">{mode === "candidate" ? "Candidate Mode" : "Recruiter Mode"}</span>
              <span className="mode-pill-avatar">
                {user?.username ? user.username.slice(0, 2).toUpperCase() : "AP"}
              </span>
            </button>

            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />

            {user ? (
              <>
                <span className="nav-user-greeting">
                  Welcome, <span className="nav-user-name">{user.username}</span>
                </span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setView("login")}
                  className="auth-link-btn"
                  style={{ textDecoration: view === "login" ? "underline" : "none" }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setView("register")}
                  className="auth-link-btn"
                  style={{ textDecoration: view === "register" ? "underline" : "none" }}
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Reference Screen 4: Mode Selection 3D Modal */}
      <ModeSelectionModal
        isOpen={showModeModal}
        currentMode={mode}
        onSelectMode={(selectedMode) => {
          if (selectedMode !== mode) {
            setModeTransition(selectedMode === "recruiter" ? "to-recruiter" : "to-candidate");
            setTimeout(() => setMode(selectedMode), 380);
          }
        }}
        onClose={() => setShowModeModal(false)}
      />

      {/* 3D Candidate ↔ Recruiter Mode Transition Overlay */}
      {modeTransition && (
        <ModeTransitionScene
          targetMode={modeTransition === "to-recruiter" ? "recruiter" : "candidate"}
          onComplete={() => setModeTransition(null)}
        />
      )}

      {/* Analysis Meaningful Animation Modal */}
      <AnalysisProgressModal
        active={analyzing}
        resumeName={resumeFileName || "Uploaded Resume"}
        jdName={jobFileName || "Target Job Description"}
      />

      {/* Rebuild & Verification Animation Modal */}
      <GenerationProgressModal active={rebuilding} />

      {/* AI Feedback Deep Pipeline Modal */}
      <AIIntelligencePipeline
        active={loadingFeedback}
        mode="feedback"
        resumeName={resumeFileName || "Uploaded Resume"}
        title="Executive AI Recruiter Analysis"
        subtitle="Scanning career accomplishments, detecting weaknesses, and formulating executive evaluation..."
      />

      {/* Generated Resume Studio Screen */}
      {showRebuildStudio && rebuildData && (
        <GeneratedResumeStudio
          rebuildData={rebuildData}
          onClose={() => setShowRebuildStudio(false)}
          onRegenerate={handleRebuildResume}
          isRegenerating={rebuilding}
          candidateName={user?.username || resumeFileName || "Candidate"}
        />
      )}

      {/* 3D Login Transition Overlay */}
      {show3DTransition && (
        <div className="login-transition-wrapper">
          <div className="transition-document">
            <div className="transition-beam"></div>
            <div className="transition-lines">
              <div className="transition-line"></div>
              <div className="transition-line"></div>
              <div className="transition-line"></div>
              <div className="transition-line"></div>
              <div className="transition-line"></div>
              <div className="transition-line"></div>
              <div className="transition-line"></div>
            </div>
            <div className="transition-particles"></div>
          </div>
          <div className="transition-text">Extracting Intelligence...</div>
        </div>
      )}

      {/* Reference Screen 1: Dedicated Landing Page */}
      {view === "landing" && (
        <LandingPage
          onGetStarted={() => setView("dashboard")}
          onSignIn={() => setView("login")}
          onRegister={() => setView("register")}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}

      {/* Route protection & View switcher */}
      {view === "login" && !show3DTransition && (
        <AuthLayout onContinueAsGuest={handleContinueAsGuest}>
          <Login
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setView("register")}
            onContinueAsGuest={handleContinueAsGuest}
          />
        </AuthLayout>
      )}

      {view === "register" && !show3DTransition && (
        <AuthLayout onContinueAsGuest={handleContinueAsGuest}>
          <Register
            onRegisterSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setView("login")}
            onContinueAsGuest={handleContinueAsGuest}
          />
        </AuthLayout>
      )}

      {view === "dashboard" && mode === "candidate" && (
        <div className="container">
          <header className="app-header app-hero-with-scene">
            <div className="hero-text-block">
              <div className="hero-eyebrow-tag">
                <span className="hero-eyebrow-dot" />
                <span>AI-Powered Career Intelligence</span>
              </div>
              <h1>Welcome back{user?.username ? `, ${user.username}` : ", Aryaman"}!</h1>
              <p className="app-subtitle">Let's optimize your resume and unlock new opportunities.</p>
            </div>
            <HeroIntelligenceScene />
          </header>

          <div className="dashboard-layout fade-in-component">
            {/* Sidebar Column: Saved Reports & Navigation */}
            <SavedAnalysisHistory
              history={history}
              loading={historyLoading}
              onSelectAnalysis={handleSelectAnalysis}
              onDeleteAnalysis={handleDeleteAnalysis}
              currentAnalysisId={result?.id}
              isGuest={!user}
              onPromptLogin={() => setView("login")}
              activeTab={tab}
              onSelectTab={(selectedTab) => setTab(selectedTab)}
              onTriggerFeedback={() => {
                if (result) generateFeedback();
                else setTab("audit");
              }}
              onTriggerRebuild={() => {
                if (result) handleRebuildResume();
                else setTab("audit");
              }}
            />

            {/* Main Column: Analyzer Interface & Navigation Tabs */}
            <div className="dashboard-main">
              {/* 4 Interactive Feature Launch Cards (Per Reference Screen 5) */}
              <div className="candidate-quick-launch-grid">
                <div
                  className={`candidate-launch-card ${tab === "audit" ? "active-launch-card" : ""}`}
                  onClick={() => setTab("audit")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="launch-card-content">
                    <span className="launch-card-title">Single Resume Audit</span>
                    <span className="launch-card-desc">Analyze your resume against a job description.</span>
                  </div>
                  <div className="launch-card-preview-doc mini-doc-single">
                    <div className="preview-doc-beam" />
                    <div className="preview-doc-line" />
                    <div className="preview-doc-line short" />
                  </div>
                </div>

                <div
                  className={`candidate-launch-card ${tab === "compare-resumes" ? "active-launch-card" : ""}`}
                  onClick={() => setTab("compare-resumes")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="launch-card-content">
                    <span className="launch-card-title">Resume vs Resume</span>
                    <span className="launch-card-desc">Compare two resumes side by side.</span>
                  </div>
                  <div className="launch-card-preview-doc mini-doc-dual">
                    <div className="preview-doc-sheet sheet-left" />
                    <div className="preview-doc-sheet sheet-right" />
                  </div>
                </div>

                <div
                  className={`candidate-launch-card ${tab === "compare-jds" ? "active-launch-card" : ""}`}
                  onClick={() => setTab("compare-jds")}
                  role="button"
                  tabIndex={0}
                >
                  <div className="launch-card-content">
                    <span className="launch-card-title">Resume vs Multiple JDs</span>
                    <span className="launch-card-desc">Match your resume with multiple job descriptions.</span>
                  </div>
                  <div className="launch-card-preview-doc mini-doc-network">
                    <div className="preview-doc-center" />
                    <div className="preview-sat sat-1" />
                    <div className="preview-sat sat-2" />
                  </div>
                </div>

                <div
                  className="candidate-launch-card rebuilder-launch-card"
                  onClick={() => {
                    if (result) {
                      handleRebuildResume();
                    } else {
                      setTab("audit");
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="launch-card-content">
                    <span className="launch-card-title">AI Resume Rebuilder</span>
                    <span className="launch-card-desc">Generate an improved, ATS-optimized resume.</span>
                  </div>
                  <div className="launch-card-preview-doc mini-doc-rebuilder">
                    <div className="preview-doc-assembled" />
                    <div className="preview-rebuilder-sparkle">★</div>
                  </div>
                </div>
              </div>

              <div className="dashboard-tabs-bar">
                <button
                  onClick={() => setTab("audit")}
                  className={`tab-btn ${tab === "audit" ? "active-tab" : ""}`}
                >
                  Single Resume Audit
                </button>
                <button
                  onClick={() => setTab("compare-resumes")}
                  className={`tab-btn ${tab === "compare-resumes" ? "active-tab" : ""}`}
                >
                  Compare Resumes
                </button>
                <button
                  onClick={() => setTab("compare-jds")}
                  className={`tab-btn ${tab === "compare-jds" ? "active-tab" : ""}`}
                >
                  Resume vs Multiple JDs
                </button>
                <button
                  onClick={() => setTab("leaderboard")}
                  className={`tab-btn ${tab === "leaderboard" ? "active-tab" : ""}`}
                >
                  Leaderboard (Resumes vs JD)
                </button>
              </div>

              <div className="content-container tab-workspace-view" style={{ display: tab === "audit" ? "block" : "none", marginTop: "24px" }}>
                {/* 3D Visual Workspace for Single Resume Audit */}
                <SingleResumeVisualWorkspace
                  resumeFileName={resumeFileName}
                  jobFileName={jobFileName}
                  hasJobDescription={Boolean((typeof jobDescription === "string" ? jobDescription : (jobDescription?.text || "")).trim())}
                  isAnalyzing={analyzing}
                />

                <div className="upload-grid">
                  <ResumeUpload
                    resumeUploaded={resumeUploaded}
                    uploadingResume={uploadingResume}
                    resumeFileName={resumeFileName}
                    resumeText={resumeText}
                    result={result}
                    resumeExtractionData={resumeExtractionData}
                    resumeInputRef={resumeInputRef}
                    uploadResume={uploadResume}
                    onRemoveResume={handleRemoveResume}
                  />

                  <JobUpload
                    jobUploaded={jobUploaded}
                    uploadingJob={uploadingJob}
                    jobFileName={jobFileName}
                    jobDescription={jobDescription}
                    result={result}
                    jobInputRef={jobInputRef}
                    uploadJobDescription={uploadJobDescription}
                    onRemoveJob={handleRemoveJob}
                  />
                </div>

                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <ActionButtons
                    analyzeResume={analyzeResume}
                    analyzing={analyzing}
                    analyzingStep={analyzingStep}
                    hasResult={!!result}
                  />
                  {result && (
                    <button
                      onClick={() => {
                        setResult(null);
                        setResumeText("");
                        setJobDescription("");
                        setResumeUploaded(false);
                        setJobUploaded(false);
                        setResumeFileName("");
                        setJobFileName("");
                        setAnalysisError(null);
                      }}
                      className="action-toggle-btn"
                      style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }}
                    >
                      Clear Audit Results
                    </button>
                  )}
                </div>

                {analysisError && (
                  <div style={{ marginTop: "16px", padding: "16px 20px", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "12px", color: "#F87171", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                    <div>
                      <strong style={{ fontSize: "14px" }}>Analysis Failed:</strong>
                      <span style={{ fontSize: "13px", color: "#CBD5E1", marginLeft: "8px" }}>{analysisError}</span>
                    </div>
                    <button
                      onClick={analyzeResume}
                      style={{ padding: "8px 16px", borderRadius: "8px", background: "#EF4444", color: "#FFF", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap" }}
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {result && (
                  <div className="content-container" style={{ marginTop: '24px' }}>
                    <ErrorBoundary onReset={() => setAnalysisError(null)}>
                      <CandidateIntelligenceDashboard
                        result={result}
                        history={history}
                        onGenerateFeedback={generateFeedback}
                        loadingFeedback={loadingFeedback}
                        onRebuildResume={handleRebuildResume}
                        isRebuilding={rebuilding}
                      />
                    </ErrorBoundary>
                  </div>
                )}
              </div>

              <div className="tab-workspace-view" style={{ display: tab === "compare-resumes" ? "block" : "none" }}>
                <ResumeVsResume />
              </div>
              <div className="tab-workspace-view" style={{ display: tab === "compare-jds" ? "block" : "none" }}>
                <ResumeVsJds />
              </div>
              <div className="tab-workspace-view" style={{ display: tab === "leaderboard" ? "block" : "none" }}>
                <MultipleResumesVsJd />
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "dashboard" && mode === "recruiter" && (
        <div className="container">
          <header className="app-header">
            <h1>💼 Recruiter Intelligence Workspace</h1>
            <p className="app-subtitle">Requisition-driven talent acquisition, semantic candidate matching, and automated pool ranking</p>
          </header>

          <div className="dashboard-layout fade-in-component">
            {/* Sidebar Column: Recruiter Navigation */}
            <div className="dashboard-sidebar card">
              <h3 style={{ marginBottom: "12px", borderBottom: "1px solid #2D3748", paddingBottom: "8px" }}>Navigation</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <button
                  onClick={() => setRecruiterTab("dashboard")}
                  className={`tab-btn ${recruiterTab === "dashboard" ? "active-tab" : ""}`}
                  style={{ textAlign: "left", width: "100%", padding: "10px", borderRadius: "6px", cursor: "pointer", border: "none" }}
                >
                  📊 Pool Analytics Dashboard
                </button>
                <button
                  onClick={() => setRecruiterTab("explain")}
                  className={`tab-btn ${recruiterTab === "explain" ? "active-tab" : ""}`}
                  style={{ textAlign: "left", width: "100%", padding: "10px", borderRadius: "6px", cursor: "pointer", border: "none" }}
                >
                  🔍 Explainable ATS Scorer
                </button>
                <button
                  onClick={() => setRecruiterTab("graph")}
                  className={`tab-btn ${recruiterTab === "graph" ? "active-tab" : ""}`}
                  style={{ textAlign: "left", width: "100%", padding: "10px", borderRadius: "6px", cursor: "pointer", border: "none" }}
                >
                  🕸️ Entity Knowledge Graph
                </button>
                <button
                  onClick={() => setRecruiterTab("insights")}
                  className={`tab-btn ${recruiterTab === "insights" ? "active-tab" : ""}`}
                  style={{ textAlign: "left", width: "100%", padding: "10px", borderRadius: "6px", cursor: "pointer", border: "none" }}
                >
                  🧠 Recruiter Insights
                </button>
              </div>
              <div style={{ marginTop: "24px", fontSize: "11px", color: "#718096", lineHeight: "1.4", borderTop: "1px solid #2D3748", paddingTop: "12px" }}>
                💡 <strong>Notice:</strong> Recruiter analytics and insights are computed dynamically in-memory and are not persisted in Candidate Mode history.
              </div>
            </div>

            {/* Main Column: Tab Views */}
            <div className="dashboard-main" style={{ flex: 1 }}>
              {recruiterTab === "dashboard" && <RecruiterDashboard />}
              {recruiterTab === "explain" && <ExplainableAts />}
              {recruiterTab === "graph" && <KnowledgeGraphView />}
              {recruiterTab === "insights" && <RecruiterInsightsView />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
