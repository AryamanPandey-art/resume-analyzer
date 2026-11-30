import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="error-boundary-fallback card"
          style={{
            margin: "24px auto",
            maxWidth: "700px",
            padding: "32px",
            background: "rgba(15, 23, 42, 0.9)",
            border: "1px solid rgba(239, 68, 68, 0.4)",
            borderRadius: "16px",
            textAlign: "center",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
            color: "#F8FAFC"
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "rgba(239, 68, 68, 0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px"
            }}
          >
            <AlertTriangle size={28} color="#F87171" />
          </div>

          <h3 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "8px", color: "#F8FAFC" }}>
            Something went wrong while rendering this analysis.
          </h3>

          <p style={{ color: "#94A3B8", fontSize: "14px", maxWidth: "500px", margin: "0 auto 24px" }}>
            {this.state.error?.message || "An unexpected error occurred in this workspace component."}
          </p>

          <button
            onClick={this.handleReset}
            style={{
              padding: "10px 24px",
              borderRadius: "10px",
              background: "linear-gradient(90deg, #3B82F6, #2563EB)",
              color: "#FFFFFF",
              border: "none",
              fontSize: "14px",
              fontWeight: "600",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
            }}
          >
            <RefreshCw size={16} />
            <span>Reload Analysis</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
