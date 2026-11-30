import React, { useState } from "react";
import PremiumFileDropzone from "./PremiumFileDropzone";

const JobUpload = ({
  jobUploaded,
  uploadingJob,
  jobFileName,
  jobDescription,
  result,
  uploadJobDescription,
  onRemoveJob
}) => {
  const [showText, setShowText] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!jobDescription) return;
    navigator.clipboard.writeText(jobDescription);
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

  const jobMetrics = calculateMetrics(jobDescription);

  return (
    <div className="job-upload-wrapper">
      <PremiumFileDropzone
        title="Job Description PDF"
        subtitle="Upload JD PDF or paste text manually"
        accept=".pdf"
        multiple={false}
        onUpload={uploadJobDescription}
        files={jobFileName ? { name: jobFileName } : null}
        onRemove={onRemoveJob}
        isProcessing={uploadingJob}
        extractedSectionsCount={null}
        extractedSkillsCount={result?.skills?.length ?? null}
      />

      {/* Extraction Summary & Viewer Section */}
      {jobDescription && (
        <div className="score-card extracted-wrapper smooth-expand">
          <div className="extraction-summary-bar">
            <div className="summary-item">
              <span className="summary-val">{jobMetrics.words}</span>
              <span className="summary-lbl">Words</span>
            </div>
            <div className="summary-item">
              <span className="summary-val">{jobMetrics.characters}</span>
              <span className="summary-lbl">Characters</span>
            </div>
            <div className="summary-item">
              <span className="summary-val">
                {result && result.skills ? result.skills.length : "-"}
              </span>
              <span className="summary-lbl">Target Skills</span>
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
              <pre className="monospace-text">{jobDescription}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobUpload;
