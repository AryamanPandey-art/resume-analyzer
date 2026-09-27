import React from 'react';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const FormattingAnalysis = ({ formatting }) => {
  if (!formatting) return null;

  const checks = [
    { key: 'logicalSectionOrder', label: 'Logical Section Order', pass: formatting.logicalSectionOrder, desc: 'Education, Experience, and Skills sections are clearly defined and ordered logically.' },
    { key: 'adequateSpacing', label: 'Adequate Spacing', pass: formatting.adequateSpacing, desc: 'Avoids excessive empty lines and maintains clean vertical rhythm.' },
    { key: 'consistentMargins', label: 'Consistent Margins', pass: formatting.consistentMargins, desc: 'Standard margins detected, optimizing readability for ATS parsers.' },
    { key: 'clearHeadings', label: 'Clear Headings', pass: formatting.clearHeadings, desc: 'Section headers are distinct and easily identifiable.' },
    { key: 'consistentBullets', label: 'Consistent Bullets', pass: formatting.consistentBullets, desc: 'Standard bullet points are used for listing accomplishments.' },
    { key: 'standardFonts', label: 'Standard Fonts', pass: formatting.standardFonts, desc: 'Uses ATS-safe standard fonts without complex ligatures.' },
    { key: 'containsHyperlinks', label: 'Functional Hyperlinks', pass: formatting.containsHyperlinks, desc: 'Includes clickable links to portfolios, GitHub, or LinkedIn.' },
    { key: 'atsCompatibleLayout', label: 'ATS Compatible Layout', pass: formatting.atsCompatibleLayout, desc: 'Maintains a 1-2 page length with single-column structural integrity.' },
  ];

  return (
    <div className="score-card formatting-analysis-card">
      <div className="formatting-header-row">
        <h2>Formatting Diagnostics</h2>
        <div className="formatting-score-meta">
          <span className={`formatting-score-text ${formatting.formattingScore >= 70 ? 'text-success' : 'text-warning'}`}>
            Score: {formatting.formattingScore}%
          </span>
          <span className="formatting-page-count">| Page Count: {formatting.pageCount || 1}</span>
        </div>
      </div>

      <p className="formatting-subtitle">
        A detailed breakdown of how applicant tracking systems parse your document's layout and structure.
      </p>

      <div className="formatting-grid">
        {checks.map((check) => (
          <div
            key={check.key}
            className="formatting-check-card"
            style={{
              borderLeft: `4px solid ${check.pass ? '#10b981' : '#ef4444'}`
            }}
          >
            <div style={{ marginTop: '2px' }}>
              {check.pass ? (
                <CheckCircle2 color="#10b981" size={20} />
              ) : (
                <XCircle color="#ef4444" size={20} />
              )}
            </div>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem', color: '#f3f4f6' }}>{check.label}</h4>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#9ca3af', lineHeight: '1.4' }}>
                {check.desc}
              </p>
              {!check.pass && (
                <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <AlertCircle size={12} /> Needs Improvement
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {formatting.deductions && formatting.deductions.length > 0 && (
        <div style={{ marginTop: '24px', background: 'rgba(239, 68, 68, 0.05)', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
          <h3 style={{ color: '#ef4444', marginBottom: '12px', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={20} /> Targeted Formatting Fixes
          </h3>
          <ul style={{ paddingLeft: '20px', margin: 0, color: '#f3f4f6', fontSize: '0.9rem', lineHeight: '1.6' }}>
            {formatting.deductions.map((deduction, idx) => (
              <li key={idx} style={{ marginBottom: '8px' }}>
                <strong>Issue:</strong> {deduction.issue} <br/>
                <span style={{ color: '#10b981' }}><strong>Fix:</strong> {deduction.fix}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FormattingAnalysis;
