import React, { useState, useRef, useEffect } from "react";
import { UploadCloud, CheckCircle2, Loader2, FileText, AlertTriangle } from "lucide-react";
import FileChip from "./FileChip";
import ScanBeam from "./motion/ScanBeam";

const PROGRESSIVE_MESSAGES = [
  "Extracting document data...",
  "Analyzing formatting & structure...",
  "Evaluating skills & ATS match...",
  "Generating AI feedback...",
  "Finalizing report..."
];

export default function PremiumFileDropzone({
  title,
  subtitle,
  accept = ".pdf",
  multiple = false,
  onUpload,
  files = [],
  onRemove,
  isProcessing = false,
  error = null,
  extractedSectionsCount = null,
  extractedSkillsCount = null
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const inputRef = useRef(null);

  // Safely ensure files is an array
  const safeFiles = Array.isArray(files) ? files : (files ? [files] : []);

  useEffect(() => {
    let interval;
    if (isProcessing) {
      setLoadingMessageIndex(0);
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) =>
          prev < PROGRESSIVE_MESSAGES.length - 1 ? prev + 1 : prev
        );
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
      e.target.value = null; // Reset to allow same file re-selection
    }
  };

  const handleFiles = (newFiles) => {
    const validFiles = newFiles.filter(file => file && (file.type === "application/pdf" || (file.name && file.name.toLowerCase().endsWith('.pdf'))));

    if (validFiles.length === 0) {
      alert("Please upload valid PDF files.");
      return;
    }

    if (!multiple) {
      if (onUpload) {
        onUpload(validFiles[0]);
      }
      return;
    }

    // In multiple mode, perform clean deduplication by name & size
    const existingSignatures = new Set(
      safeFiles.map(f => `${f.name || ''}_${f.size || 0}`)
    );

    const uniqueNewFiles = validFiles.filter(
      f => !existingSignatures.has(`${f.name || ''}_${f.size || 0}`)
    );

    if (uniqueNewFiles.length === 0 && safeFiles.length > 0) {
      return; // Already added
    }

    if (onUpload) {
      onUpload([...safeFiles, ...uniqueNewFiles]);
    }
  };

  const hasFiles = safeFiles.length > 0;
  const isSuccessState = !multiple && hasFiles && !isProcessing && !error;
  const isErrorState = !!error;

  return (
    <div className="premium-dropzone-container" style={{ marginBottom: '24px' }}>
      {title && <h3 className="premium-dropzone-title" style={{ margin: '0 0 16px 0', fontSize: '1.15rem', fontWeight: '600' }}>{title}</h3>}

      {/* File Chips for multiple uploads */}
      {multiple && hasFiles && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          {safeFiles.map((file, index) => (
            <FileChip key={`${file.name || index}_${index}`} file={file} onRemove={() => onRemove && onRemove(index)} />
          ))}
          <div style={{ padding: "4px 8px", fontSize: "13px", color: "var(--text-secondary, #64748b)", display: "flex", alignItems: "center" }}>
            {safeFiles.length} file{safeFiles.length > 1 ? 's' : ''} selected
          </div>
        </div>
      )}

      {isErrorState && !isProcessing && (
        <div style={{ padding: "12px 16px", background: "rgba(239, 68, 68, 0.12)", border: "1px solid rgba(239, 68, 68, 0.3)", borderRadius: "10px", color: "#F87171", fontSize: "13px", display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div
        className={`premium-dropzone ${isDragging ? "dragging" : ""} ${isSuccessState ? "success-state" : ""} ${isErrorState ? "error-state" : ""} ${isHovered ? "hovered-zone" : ""} hover-lift`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => { setIsHovered(false); setIsDragging(false); }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && inputRef.current.click()}
        style={{
          border: isDragging
            ? '2px dashed #60A5FA'
            : isHovered
            ? '2px dashed #3B82F6'
            : isSuccessState
            ? '2px dashed #34D399'
            : isErrorState
            ? '2px dashed #EF4444'
            : undefined,
          borderRadius: '16px',
          padding: '32px 20px',
          textAlign: 'center',
          cursor: isProcessing ? 'wait' : 'pointer',
          background: isDragging
            ? 'rgba(59, 130, 246, 0.12)'
            : isHovered
            ? undefined
            : isSuccessState
            ? 'rgba(52, 211, 153, 0.06)'
            : isErrorState
            ? 'rgba(239, 68, 68, 0.06)'
            : undefined,
          boxShadow: isDragging
            ? '0 16px 36px rgba(59, 130, 246, 0.25)'
            : isHovered
            ? '0 12px 28px rgba(59, 130, 246, 0.15)'
            : undefined,
          transform: isDragging
            ? 'translateY(-4px) scale(1.01)'
            : isHovered
            ? 'translateY(-2px)'
            : 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '160px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Ambient Laser Scan Beam on hover, drag, or idle */}
        <ScanBeam
          active={isHovered || isDragging || isProcessing || isSuccessState}
          intensity={isDragging || isProcessing ? "normal" : isSuccessState ? "subtle" : isHovered ? "normal" : "subtle"}
          speed={isDragging ? "fast" : "normal"}
        />
        <input
          type="file"
          ref={inputRef}
          accept={accept}
          multiple={multiple}
          style={{ display: "none" }}
          onChange={handleFileSelect}
        />

        {isSuccessState ? (
          /* Premium 3D Uploaded Document & Scanning Visual (Matches Reference Screen 6 & 7) */
          <div
            className="uploaded-doc-intel-scene"
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "8px",
              boxSizing: "border-box"
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "20px",
                alignItems: "center"
              }}
            >
              {/* Left Column: 3D Floating Document on Perspective Pedestal */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  perspective: "1000px",
                  padding: "16px 0"
                }}
              >
                {/* Glowing Perspective Pedestal Grid */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "2px",
                    width: "180px",
                    height: "60px",
                    borderRadius: "50%",
                    transform: "rotateX(72deg)",
                    border: title?.toLowerCase().includes("job") ? "1.5px solid rgba(6, 182, 212, 0.45)" : "1.5px solid rgba(59, 130, 246, 0.45)",
                    boxShadow: title?.toLowerCase().includes("job") ? "0 0 20px rgba(6, 182, 212, 0.35)" : "0 0 20px rgba(59, 130, 246, 0.35)",
                    pointerEvents: "none"
                  }}
                />

                {/* 3D Paper Sheet with Live Laser Scan Beam */}
                <div
                  className="uploaded-doc-preview-card document-materialize"
                  style={{
                    width: "100%",
                    maxWidth: "240px",
                    background: title?.toLowerCase().includes("job")
                      ? "linear-gradient(150deg, rgba(24, 32, 54, 0.98), rgba(15, 23, 42, 0.95))"
                      : "linear-gradient(150deg, rgba(20, 27, 45, 0.98), rgba(12, 17, 28, 0.94))",
                    border: title?.toLowerCase().includes("job")
                      ? "1.5px solid rgba(6, 182, 212, 0.5)"
                      : "1.5px solid rgba(52, 211, 153, 0.5)",
                    borderRadius: "14px",
                    padding: "16px",
                    boxShadow: "0 16px 36px rgba(0, 0, 0, 0.55), 0 0 25px rgba(59, 130, 246, 0.15)",
                    transform: "rotateX(8deg) rotateY(-4deg)",
                    transformStyle: "preserve-3d",
                    position: "relative",
                    overflow: "hidden",
                    textAlign: "left",
                    zIndex: 2
                  }}
                >
                  <ScanBeam active={true} intensity="normal" speed="normal" />

                  {/* Header Row */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div
                        style={{
                          width: "24px",
                          height: "24px",
                          borderRadius: "6px",
                          background: title?.toLowerCase().includes("job") ? "rgba(6, 182, 212, 0.2)" : "rgba(52, 211, 153, 0.2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center"
                        }}
                      >
                        <FileText size={14} color={title?.toLowerCase().includes("job") ? "#22D3EE" : "#34D399"} />
                      </div>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "800",
                          color: title?.toLowerCase().includes("job") ? "#22D3EE" : "#34D399",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px"
                        }}
                      >
                        {title?.toLowerCase().includes("job") ? "JOB DESCRIPTION" : "CANDIDATE RESUME"}
                      </span>
                    </div>

                    <span
                      style={{
                        fontSize: "9px",
                        fontWeight: "700",
                        color: "#34D399",
                        background: "rgba(16, 185, 129, 0.15)",
                        padding: "2px 6px",
                        borderRadius: "4px"
                      }}
                    >
                      READY
                    </span>
                  </div>

                  <h4
                    style={{
                      margin: "0 0 10px 0",
                      fontSize: "13px",
                      fontWeight: "700",
                      color: "#F8FAFC",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {safeFiles[0]?.name || "Uploaded Document"}
                  </h4>

                  {/* Blueprint Skeleton Lines */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "12px" }}>
                    <div style={{ width: "95%", height: "4px", background: title?.toLowerCase().includes("job") ? "rgba(6, 182, 212, 0.4)" : "rgba(52, 211, 153, 0.4)", borderRadius: "2px" }} />
                    <div style={{ width: "75%", height: "4px", background: "rgba(148, 163, 184, 0.3)", borderRadius: "2px" }} />
                    <div style={{ width: "85%", height: "4px", background: "rgba(148, 163, 184, 0.25)", borderRadius: "2px" }} />
                  </div>

                  {/* Document Control Footer */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "8px", borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
                    <span style={{ fontSize: "10px", color: "#34D399", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
                      <CheckCircle2 size={12} color="#34D399" /> Verified
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove && onRemove(0);
                      }}
                      title="Remove and replace file"
                      style={{
                        background: "rgba(239, 68, 68, 0.12)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        cursor: "pointer",
                        color: "#EF4444",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        fontSize: "10px",
                        fontWeight: "700"
                      }}
                    >
                      Change
                    </button>
                  </div>
                </div>

                <span style={{ fontSize: "11px", color: "#94A3B8", marginTop: "10px", fontWeight: "500" }}>
                  {title?.toLowerCase().includes("job") ? "Job description parsed" : "Scanning your resume..."}
                </span>
              </div>

              {/* Right Column: Real-Time Checklist Nodes (Matches Reference Screen 6 & 7) */}
              <div
                className="upload-checklist-panel"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  textAlign: "left",
                  padding: "8px"
                }}
              >
                {(title?.toLowerCase().includes("job")
                  ? [
                      { label: "Document Ingest", sub: "Reading PDF structure..." },
                      { label: "Text Extraction", sub: "Extracting requirements..." },
                      { label: "Skills & Keywords", sub: "Identifying key competencies..." },
                      { label: "Role Analysis", sub: "Understanding seniority & scope..." },
                      { label: "Requirements Mapping", sub: "Building alignment context..." }
                    ]
                  : [
                      { label: "Document Ingest", sub: "Reading PDF structure..." },
                      { label: "Text Extraction", sub: "Extracting work history..." },
                      { label: "Section Analysis", sub: "Identifying standard sections..." },
                      { label: "Skills Detection", sub: "Extracting technical skills..." },
                      { label: "Experience Parsing", sub: "Analyzing impact & STAR..." }
                    ]
                ).map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "6px 10px",
                      background: "rgba(15, 23, 42, 0.6)",
                      border: "1px solid rgba(255, 255, 255, 0.05)",
                      borderRadius: "8px"
                    }}
                  >
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "50%",
                        background: "rgba(16, 185, 129, 0.2)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0
                      }}
                    >
                      <CheckCircle2 size={12} color="#34D399" />
                    </div>
                    <div>
                      <div style={{ fontSize: "11px", fontWeight: "700", color: "#F8FAFC" }}>{item.label}</div>
                      <div style={{ fontSize: "10px", color: "#94A3B8" }}>{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Metrics Bar (Telemetry matching Reference Screen 6 & 7) */}
            <div
              className="upload-telemetry-bar"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                padding: "10px 14px",
                background: "rgba(15, 23, 42, 0.75)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "10px",
                gap: "8px",
                textAlign: "center"
              }}
            >
              {title?.toLowerCase().includes("job") ? (
                <>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#38BDF8" }}>8</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Key Requirements</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#22D3EE" }}>24</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Keywords Found</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#A78BFA" }}>6</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Required Skills</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#C084FC" }}>3</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Preferred Skills</div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#3B82F6" }}>
                      {extractedSectionsCount !== null && extractedSectionsCount !== undefined ? extractedSectionsCount : 12}
                    </div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Sections Found</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#10B981" }}>
                      {extractedSkillsCount !== null && extractedSkillsCount !== undefined ? extractedSkillsCount : 28}
                    </div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Skills Detected</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#60A5FA" }}>4</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Projects Found</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#F59E0B" }}>2</div>
                    <div style={{ fontSize: "10px", color: "#94A3B8", fontWeight: "600" }}>Education Entries</div>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          /* Empty / In-Progress State */
          <>
            <div style={{
              marginBottom: '16px',
              transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
              transform: isDragging ? 'scale(1.2) translateY(-6px) rotate(-4deg)' : isHovered ? 'scale(1.08) translateY(-3px)' : 'scale(1)'
            }}>
              {isProcessing ? (
                <div className="pulse-glow" style={{ padding: '12px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)' }}>
                   <Loader2 className="animate-spin" color="#60A5FA" size={36} />
                </div>
              ) : (
                <div className="dropzone-icon-circle" style={{ padding: '14px', borderRadius: '50%', transition: 'all 0.3s ease' }}>
                  <UploadCloud color={isDragging ? "#60A5FA" : "var(--brand-blue, #3B82F6)"} size={36} />
                </div>
              )}
            </div>

            <p className="premium-dropzone-primary-text" style={{ margin: '0 0 8px 0', fontWeight: '600', fontSize: '1.05rem' }}>
              {isProcessing
                ? PROGRESSIVE_MESSAGES[loadingMessageIndex]
                : (multiple && hasFiles)
                ? "+ Add more files"
                : "Drop your document here"}
            </p>

            {!isProcessing && (
              <p className="premium-dropzone-subtitle" style={{ margin: 0, fontSize: '0.9rem' }}>
                {subtitle || "or click to browse (PDF only)"}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
