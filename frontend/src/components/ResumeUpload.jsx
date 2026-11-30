import React, { useState } from "react";
import PremiumFileDropzone from "./PremiumFileDropzone";

const ResumeUpload = ({
  resumeUploaded,
  uploadingResume,
  resumeFileName,
  resumeText,
  result,
  resumeExtractionData,
  uploadResume,
  onRemoveResume
}) => {
  const [showText, setShowText] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!resumeText) return;
    navigator.clipboard.writeText(resumeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const calculateMetrics = (text) => {
    if (!text) return { characters: 0, words: 0 };
    const cleanedText = text.trim();
    return {
      characters: text.length,
      words: cleanedText ? cleanedText.split(/\s+/).length : 0
    };
  };

  const resumeMetrics = calculateMetrics(resumeText);
  const sectionsCount = result?.detectedSections?.length ?? resumeExtractionData?.detectedSections?.length ?? null;
  const skillsCount = result?.skills?.length ?? resumeExtractionData?.skills?.length ?? null;

  return (
    <div className="resume-upload-wrapper">
      <PremiumFileDropzone
        title="Candidate Resume"
        subtitle="Upload Candidate PDF to analyze"
        accept=".pdf"
        multiple={false}
        onUpload={uploadResume}
        files={resumeFileName ? { name: resumeFileName } : null}
        onRemove={onRemoveResume}
        isProcessing={uploadingResume}
        extractedSectionsCount={sectionsCount}
        extractedSkillsCount={skillsCount}
      />

      {resumeText && (
        <div className="score-card extracted-wrapper smooth-expand">
          <div className="extraction-summary-bar">
            <div className="summary-item">
              <span className="summary-val">{resumeMetrics.words}</span>
              <span className="summary-lbl">Words</span>
            </div>
            <div className="summary-item">
              <span className="summary-val">{resumeMetrics.characters}</span>
              <span className="summary-lbl">Characters</span>
            </div>
            <div className="summary-item">
              <span className="summary-val">
                {sectionsCount !== null ? sectionsCount : "-"}
              </span>
              <span className="summary-lbl">Sections</span>
            </div>
          </div>
          <div className="viewer-actions">
            <button
              onClick={() => setShowText(!showText)}
              className="action-toggle-btn"
            >
              {showText ? "Hide Text Log" : "View Extracted Text"}
            </button>
            {showText && (
              <button
                onClick={handleCopy}
                className="action-copy-btn"
              >
                {copied ? "Copied!" : "Copy Raw Text"}
              </button>
            )}
          </div>
          {showText && (
            <div className="document-view-pane">
              <pre className="monospace-text">{resumeText}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
