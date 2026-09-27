import React, { useState, useRef, useEffect } from "react";
import { UploadCloud, CheckCircle2, Loader2, FileText, AlertTriangle } from "lucide-react";
import FileChip from "./FileChip";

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
  error = null
}) {
  const [isDragging, setIsDragging] = useState(false);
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
      {title && <h3 style={{ margin: '0 0 16px 0', fontSize: '1.15rem', color: '#f8fafc', fontWeight: '600' }}>{title}</h3>}

      {/* File Chips for multiple uploads */}
      {multiple && hasFiles && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          {safeFiles.map((file, index) => (
            <FileChip key={`${file.name || index}_${index}`} file={file} onRemove={() => onRemove && onRemove(index)} />
          ))}
          <div style={{ padding: "4px 8px", fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center" }}>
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
        className={`premium-dropzone ${isDragging ? "dragging" : ""} ${isSuccessState ? "success-state" : ""} ${isErrorState ? "error-state" : ""} hover-lift`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && inputRef.current.click()}
        style={{
          border: isDragging ? '2px dashed #60A5FA' : isSuccessState ? '2px dashed #34D399' : isErrorState ? '2px dashed #EF4444' : '2px dashed rgba(148, 163, 184, 0.3)',
          borderRadius: '16px',
          padding: '32px 20px',
          textAlign: 'center',
          cursor: isProcessing ? 'wait' : 'pointer',
          background: isDragging ? 'rgba(59, 130, 246, 0.08)' : isSuccessState ? 'rgba(52, 211, 153, 0.05)' : isErrorState ? 'rgba(239, 68, 68, 0.05)' : 'rgba(15, 23, 42, 0.4)',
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
        <input
          type="file"
          ref={inputRef}
          accept={accept}
          multiple={multiple}
          style={{ display: "none" }}
          onChange={handleFileSelect}
        />

        <div style={{ marginBottom: '16px', transition: 'transform 0.3s ease', transform: isDragging ? 'scale(1.15) translateY(-5px)' : 'scale(1)' }}>
          {isProcessing ? (
            <div className="pulse-glow" style={{ padding: '12px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)' }}>
               <Loader2 className="animate-spin" color="#60A5FA" size={36} />
            </div>
          ) : isSuccessState ? (
            <div style={{ background: 'rgba(52, 211, 153, 0.15)', padding: '14px', borderRadius: '50%', boxShadow: '0 0 20px rgba(52, 211, 153, 0.2)' }}>
              <CheckCircle2 color="#34D399" size={36} />
            </div>
          ) : (
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '14px', borderRadius: '50%' }}>
              <UploadCloud color={isDragging ? "#60A5FA" : "#94A3B8"} size={36} />
            </div>
          )}
        </div>

        <p style={{ margin: '0 0 8px 0', color: isSuccessState ? '#34D399' : '#E2E8F0', fontWeight: '600', fontSize: '1.05rem' }}>
          {isProcessing
            ? PROGRESSIVE_MESSAGES[loadingMessageIndex]
            : isSuccessState
            ? "Ready for analysis"
            : (multiple && hasFiles)
            ? "+ Add more files"
            : "Drop your document here"}
        </p>

        {!isProcessing && !isSuccessState && (
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
            {subtitle || "or click to browse (PDF only)"}
          </p>
        )}

        {/* Single File Replacement UI */}
        {!multiple && hasFiles && !isProcessing && (
          <div className="fade-in" style={{
            marginTop: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(15, 23, 42, 0.8)',
            padding: '10px 18px',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
             <FileText size={18} color="#60A5FA" />
             <span style={{ fontSize: '0.95rem', color: '#F8FAFC', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: '500' }}>
               {safeFiles[0].name}
             </span>
             <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove && onRemove(0);
                }}
                style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', cursor: 'pointer', color: '#EF4444', marginLeft: '6px', padding: '6px', borderRadius: '50%', display: 'flex', transition: 'all 0.2s ease' }}
                title="Remove and replace"
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
             >
                <AlertTriangle size={14} style={{display: 'none'}} /> {/* Preload icon just in case */}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
