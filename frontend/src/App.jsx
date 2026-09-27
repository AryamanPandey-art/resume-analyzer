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
  // Authentication & View states
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    const email = localStorage.getItem("email");
    return token ? { token, username, email } : null;
  });

  const [view, setView] = useState(() => {
    return localStorage.getItem("token") ? "dashboard" : "login";
  });

  // Active dashboard tab state (audit, compare-resumes, compare-jds, leaderboard)
  const [tab, setTab] = useState("audit");

  // Recruiter Dashboard View and tabs
  const [mode, setMode] = useState("candidate"); // candidate, recruiter
  const [recruiterTab, setRecruiterTab] = useState("dashboard"); // dashboard, explain, graph, insights

  // History tracking state
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Resume Analyzer primary states
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");

  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [jobUploaded, setJobUploaded] = useState(false);

  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingJob, setUploadingJob] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState("");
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
    setShow3DTransition(true);
    setTimeout(() => {
      setShow3DTransition(false);
      setView("dashboard");
    }, 4000);
  };

  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setShow3DTransition(true);
    setTimeout(() => {
      setShow3DTransition(false);
      setView("dashboard");
    }, 4000);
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
    setHistory([]);
  };

  // History action handlers
  const handleSelectAnalysis = (analysis) => {
    setResult(analysis);
    setResumeText(analysis.resumeText);
    setJobDescription(analysis.jobDescription || "");
    setResumeUploaded(true);
    setJobUploaded(!!analysis.jobDescription);
    setResumeFileName("");
    setJobFileName("");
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

      const extractedJobText = response.data.jobDescription || response.data;
      setJobDescription(extractedJobText);
      setJobUploaded(true);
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

    if (!jobDescription) {
      alert("Upload Job Description First");
      return;
    }

    setAnalyzing(true);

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
          jobDescription
        }
      );

      setResult(response.data);

      // Auto-save: sync history if user is logged in
      if (user) {
        fetchHistory();
      }
    } catch (error) {
      console.error(error);
      alert("Analysis Failed");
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

  return (
    <div className="app-root">
      {/* Universal Navigation Header */}
      <nav className="app-nav">
        <div className="nav-content">
          <div className="nav-brand" onClick={() => user ? setView("dashboard") : setView("login")}>
            🚀 AI Resume Analyzer & ATS Optimizer
          </div>
          <div className="nav-menu">
            {user ? (
              <>
                <span className="nav-user-greeting" style={{ marginRight: "16px" }}>
                  Welcome, <span className="nav-user-name">{user.username}</span>
                </span>
                <button
                  onClick={() => setMode(prev => prev === "candidate" ? "recruiter" : "candidate")}
                  className="action-toggle-btn"
                  style={{ marginRight: "16px", background: "rgba(59, 130, 246, 0.15)", color: "#3B82F6", border: "1px solid rgba(59, 130, 246, 0.3)", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}
                >
                  {mode === "candidate" ? "💼 Recruiter Mode" : "👤 Candidate Mode"}
                </button>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setView("login")}
                  className="auth-link-btn"
                  style={{ marginRight: "16px", textDecoration: view === "login" ? "underline" : "none" }}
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

      {/* Route protection & View switcher */}
      {view === "login" && !show3DTransition && (
        <AuthLayout>
          <Login
            onLoginSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setView("register")}
          />
        </AuthLayout>
      )}

      {view === "register" && !show3DTransition && (
        <AuthLayout>
          <Register
            onRegisterSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setView("login")}
          />
        </AuthLayout>
      )}

      {view === "dashboard" && mode === "candidate" && (
        <div className="container">
          <header className="app-header">
            <h1>🚀 AI Resume Analyzer</h1>
            <p className="app-subtitle">Optimize your professional positioning against automated corporate filters</p>
          </header>

          <div className="dashboard-layout fade-in-component">
            {/* Sidebar Column: Saved Reports */}
            <SavedAnalysisHistory
              history={history}
              loading={historyLoading}
              onSelectAnalysis={handleSelectAnalysis}
              onDeleteAnalysis={handleDeleteAnalysis}
              currentAnalysisId={result?.id}
            />

            {/* Main Column: Analyzer Interface & Navigation Tabs */}
            <div className="dashboard-main">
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

              <div className="content-container" style={{ display: tab === "audit" ? "block" : "none", marginTop: "24px" }}>
                <div className="upload-grid">
                  <ResumeUpload
                    resumeUploaded={resumeUploaded}
                    uploadingResume={uploadingResume}
                    resumeFileName={resumeFileName}
                    resumeText={resumeText}
                    result={result}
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
                      }}
                      className="action-toggle-btn"
                      style={{ background: "rgba(239, 68, 68, 0.15)", color: "#ef4444", border: "1px solid rgba(239, 68, 68, 0.3)" }}
                    >
                      Clear Audit Results
                    </button>
                  )}
                </div>

                {result && (
                  <div className="content-container" style={{ marginTop: '24px' }}>
                    <CandidateIntelligenceDashboard
                      result={result}
                      history={history}
                      onGenerateFeedback={generateFeedback}
                      loadingFeedback={loadingFeedback}
                    />
                  </div>
                )}
              </div>

              <div style={{ display: tab === "compare-resumes" ? "block" : "none" }}>
                <ResumeVsResume />
              </div>
              <div style={{ display: tab === "compare-jds" ? "block" : "none" }}>
                <ResumeVsJds />
              </div>
              <div style={{ display: tab === "leaderboard" ? "block" : "none" }}>
                <MultipleResumesVsJd />
              </div>
            </div>
          </div>
        </div>
      )}

      {view === "dashboard" && mode === "recruiter" && (
        <div className="container">
          <header className="app-header">
            <h1>💼 Recruiter Intelligence Portal</h1>
            <p className="app-subtitle">Enterprise talent acquisition metrics and semantic pipeline analysis</p>
          </header>

          <div className="dashboard-layout fade-in-component">
            {/* Sidebar Column: Recruiter Navigation */}
            <div className="dashboard-sidebar card" style={{ flex: "0 0 260px" }}>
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
