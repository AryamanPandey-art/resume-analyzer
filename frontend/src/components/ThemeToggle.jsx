import React from "react";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle({ theme, toggleTheme }) {
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle-btn"
      title={`Switch to ${isDark ? "Light (Document Intelligence)" : "Dark (Glassmorphism)"} Mode`}
      aria-label={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        background: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.06)",
        color: isDark ? "#F8FAFC" : "#0F172A",
        border: isDark ? "1px solid rgba(255, 255, 255, 0.15)" : "1px solid rgba(15, 23, 42, 0.15)",
        padding: "6px 12px",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "12px",
        fontWeight: "600",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
      }}
    >
      {isDark ? (
        <>
          <Sun size={15} color="#FBBF24" />
          <span className="theme-toggle-label">Light Mode</span>
        </>
      ) : (
        <>
          <Moon size={15} color="#3B82F6" />
          <span className="theme-toggle-label">Dark Mode</span>
        </>
      )}
    </button>
  );
}
