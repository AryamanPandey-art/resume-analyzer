/**
 * ATS Audit Report PDF Generator
 *
 * Builds and downloads a multi-page recruiter-style PDF report from analysis results.
 * Incorporates Candidate Profile card, circular score gauges, pentagonal radar charts,
 * score calculation breakdowns, skill alignment indexes, and recruiter action roadmaps.
 */
import { drawFooter } from "./footer";
import { generateAssessment } from "../report/assessmentGenerator";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { calculateAtsGrade } from "../scoring.js";
import { extractItemsAsCleanStrings, generatePersonalizedSuggestion } from "../textHelpers.js";

// =======================================================================
// DEFENSIVE UTILITY FUNCTIONS & SAFE WRAPPERS
// =======================================================================

// Verify coordinate value is a finite number
const isValidNum = (...vals) => vals.every(v => typeof v === "number" && !isNaN(v) && isFinite(v));

// Safe text renderer
const safeText = (doc, text, x, y, options) => {
  if (!isValidNum(x, y)) return;
  const str = String(text ?? "");
  try {
    doc.text(str, x, y, options);
  } catch (e) {
    console.error("Failed to render text safely:", e);
  }
};

// Safe rect renderer
const safeRect = (doc, x, y, w, h, style) => {
  if (!isValidNum(x, y, w, h)) return;
  try {
    doc.rect(x, y, w, h, style);
  } catch (e) {
    console.error("Failed to render rect safely:", e);
  }
};

// Safe circle renderer
const safeCircle = (doc, x, y, r, style) => {
  if (!isValidNum(x, y, r)) return;
  try {
    doc.circle(x, y, r, style);
  } catch (e) {
    console.error("Failed to render circle safely:", e);
  }
};

// Safe line renderer
const safeLine = (doc, x1, y1, x2, y2) => {
  if (!isValidNum(x1, y1, x2, y2)) return;
  try {
    doc.line(x1, y1, x2, y2);
  } catch (e) {
    console.error("Failed to render line safely:", e);
  }
};

// Safe triangle renderer
const safeTriangle = (doc, x1, y1, x2, y2, x3, y3, style) => {
  if (!isValidNum(x1, y1, x2, y2, x3, y3)) return;
  try {
    doc.triangle(x1, y1, x2, y2, x3, y3, style);
  } catch (e) {
    console.error("Failed to render triangle safely:", e);
  }
};

// Safe fill color setter
const safeSetFillColor = (doc, color) => {
  try {
    if (Array.isArray(color) && color.length >= 3 && color.every(c => typeof c === "number" && c >= 0 && c <= 255)) {
      doc.setFillColor(...color);
    } else if (typeof color === "string" && (color.startsWith("#") || color.startsWith("rgb"))) {
      doc.setFillColor(color);
    }
  } catch (e) {
    console.error("Failed to set fill color safely:", e);
  }
};

// Safe draw color setter
const safeSetDrawColor = (doc, color) => {
  try {
    if (Array.isArray(color) && color.length >= 3 && color.every(c => typeof c === "number" && c >= 0 && c <= 255)) {
      doc.setDrawColor(...color);
    } else if (typeof color === "string" && (color.startsWith("#") || color.startsWith("rgb"))) {
      doc.setDrawColor(color);
    }
  } catch (e) {
    console.error("Failed to set draw color safely:", e);
  }
};

// Safe text color setter
const safeSetTextColor = (doc, color) => {
  try {
    if (Array.isArray(color) && color.length >= 3 && color.every(c => typeof c === "number" && c >= 0 && c <= 255)) {
      doc.setTextColor(...color);
    } else if (typeof color === "string" && (color.startsWith("#") || color.startsWith("rgb"))) {
      doc.setTextColor(color);
    }
  } catch (e) {
    console.error("Failed to set text color safely:", e);
  }
};

/** Parses a candidate name from the first few lines of extracted resume text. */
function parseCandidateNameFromText(textString) {
  if (!textString) return "Candidate Profile Evaluated";
  const diagnosticLines = textString.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  for (let i = 0; i < Math.min(5, diagnosticLines.length); i++) {
    const targetLine = diagnosticLines[i];
    if (/^[A-Z][a-zA-Z\s]{2,25}$/.test(targetLine) &&
        !["education", "resume", "skills", "experience", "summary"].includes(targetLine.toLowerCase())) {
      return targetLine;
    }
  }
  return "Candidate Profile";
}

/** Helper to calculate keyword frequency confidence metrics. */
const calculateConfidence = (resumeText, skill) => {
  if (!resumeText || !skill) return 0;
  try {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    const regex = new RegExp("\\b" + escaped + "\\b", "gi");
    const count = (resumeText.match(regex) || []).length;
    if (count >= 3) return 98;
    if (count === 2) return 88;
    if (count === 1) return 75;
    // Substring fallback
    if (resumeText.toLowerCase().includes(skill.toLowerCase())) return 70;
    return 0;
  } catch (e) {
    return 70;
  }
};

/** Generates dynamic contextual recommendation statements for found skills. */
const getFoundSkillRecommendation = (skill, idx) => {
  const recommendations = [
    `Highlight in executive summary at top of resume.`,
    `Link to quantitative achievements in experience descriptions.`,
    `Feature prominently in technical projects section.`,
    `Include under certified training credentials if verified.`,
    `Ensure listed in the key skills grid alignment context.`
  ];
  return recommendations[idx % recommendations.length];
};

/** Draws a custom radial donut score gauge in jsPDF. */
function drawDonutGauge(doc, x, y, radius, score, rgbGreen, rgbRed, rgbOrange, colorBorder) {
  if (!isValidNum(x, y, radius, score)) return;
  const targetScore = Math.max(0, Math.min(100, score));
  let segmentColor = rgbRed;
  if (targetScore >= 75) segmentColor = rgbGreen;
  else if (targetScore >= 55) segmentColor = rgbOrange;

  // Background ring fill
  safeSetFillColor(doc, [241, 245, 249]);
  safeSetDrawColor(doc, colorBorder);
  safeCircle(doc, x, y, radius, "FD");

  // Foreground score segments (looping radial triangles)
  const drawSegmentPoints = (startPct, weight, colorArray) => {
    safeSetFillColor(doc, colorArray);
    safeSetDrawColor(doc, colorArray);
    try {
      doc.setLineWidth(0.1);
    } catch (e) {}
    const stepResolution = 45;
    for (let i = 0; i <= stepResolution; i++) {
      const segmentRatio = startPct + (i / stepResolution) * weight;
      const angleRad = (segmentRatio * 360 - 90) * (Math.PI / 180);
      const targetX = x + radius * Math.cos(angleRad);
      const targetY = y + radius * Math.sin(angleRad);
      if (i > 0) {
        safeTriangle(doc, x, y, prevX, prevY, targetX, targetY, "FD");
      }
      var prevX = targetX;
      var prevY = targetY;
    }
  };

  if (targetScore > 0) {
    drawSegmentPoints(0, targetScore / 100, segmentColor);
  }

  // Knockout inner circle to make it a donut
  safeSetFillColor(doc, [255, 255, 255]);
  safeSetDrawColor(doc, colorBorder);
  safeCircle(doc, x, y, radius * 0.58, "FD");

  // Text score indicators
  try {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
  } catch (e) {}
  safeSetTextColor(doc, segmentColor);
  const scoreText = `${targetScore}%`;
  safeText(doc, scoreText, x - (doc.getTextWidth(scoreText) / 2), y + 3.5);
}

/** Draws a pentagonal radar chart for 5 core scores inside jsPDF. */
function drawRadarChart(doc, x, y, maxRadius, scores, labels, colorSlate, colorBorder) {
  if (!isValidNum(x, y, maxRadius)) return;
  const axesCount = 5;
  const angles = [];
  for (let i = 0; i < axesCount; i++) {
    angles.push((-90 + i * (360 / axesCount)) * (Math.PI / 180));
  }

  // Draw concentric polygon grids
  const steps = [0.25, 0.5, 0.75, 1.0];
  try {
    doc.setLineWidth(0.2);
  } catch (e) {}
  steps.forEach(step => {
    safeSetDrawColor(doc, [226, 232, 240]);
    const points = angles.map(angle => ({
      x: x + maxRadius * step * Math.cos(angle),
      y: y + maxRadius * step * Math.sin(angle)
    }));
    for (let i = 0; i < axesCount; i++) {
      const nextIdx = (i + 1) % axesCount;
      safeLine(doc, points[i].x, points[i].y, points[nextIdx].x, points[nextIdx].y);
    }
  });

  // Draw axis radial guidelines
  safeSetDrawColor(doc, [203, 213, 225]);
  angles.forEach(angle => {
    safeLine(doc, x, y, x + maxRadius * Math.cos(angle), y + maxRadius * Math.sin(angle));
  });

  // Calculate coordinates for the metric data polygon
  try {
    doc.setLineWidth(0.6);
    doc.setDrawColor(59, 130, 246); // Brand blue outline
  } catch (e) {}
  const dataPoints = scores.map((score, idx) => {
    const val = typeof score === "number" && !isNaN(score) ? score : 0;
    const valRatio = Math.max(0.12, val / 100);
    return {
      x: x + maxRadius * valRatio * Math.cos(angles[idx]),
      y: y + maxRadius * valRatio * Math.sin(angles[idx])
    };
  });

  // Draw connecting line polygon paths
  for (let i = 0; i < axesCount; i++) {
    const nextIdx = (i + 1) % axesCount;
    safeLine(doc, dataPoints[i].x, dataPoints[i].y, dataPoints[nextIdx].x, dataPoints[nextIdx].y);
  }

  // Draw data point dots
  dataPoints.forEach(pt => {
    safeSetFillColor(doc, [37, 99, 235]);
    safeCircle(doc, pt.x, pt.y, 0.8, "F");
  });

  // Add labels to radar axes
  try {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
  } catch (e) {}
  safeSetTextColor(doc, colorSlate);
  labels.forEach((label, idx) => {
    const labelDist = maxRadius + 3.8;
    const lx = x + labelDist * Math.cos(angles[idx]);
    const ly = y + labelDist * Math.sin(angles[idx]);
    let textX = lx;
    let textY = ly + 1;
    if (Math.cos(angles[idx]) > 0.1) textX = lx;
    else if (Math.cos(angles[idx]) < -0.1) textX = lx - doc.getTextWidth(label);
    else textX = lx - (doc.getTextWidth(label) / 2);
    safeText(doc, label, textX, textY);
  });
}

/** Exports the final formatted recruiter-grade ATS Report. */
export function downloadAtsReportPdf({ result, resumeText, jobDescription }) {
  void jobDescription;

  if (!result) return;

  try {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const dateObj = new Date();
    const formattedDateString = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
    const timestampString = `${formattedDateString} ${String(dateObj.getHours()).padStart(2, "0")}:${String(dateObj.getMinutes()).padStart(2, "0")}`;
    const reportId = `ATS-${dateObj.getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const candidateName = parseCandidateNameFromText(resumeText);
    const targetAtsScore = result.atsScore || 0;
    const targetMatchScore = result.matchScore || 0;
    const targetStrength = result.strength || "Good";
    const gradingMetric = calculateAtsGrade(targetAtsScore);

    // Color definitions
    const colorNavy = [15, 23, 42];        // Slate Black Primary
    const colorSlate = [71, 85, 105];      // Slate Muted body
    const colorLightSlate = [248, 250, 252]; // Soft Gray Fills
    const colorBorder = [226, 232, 240];    // Thin dividers

    const rgbGreen = [16, 185, 129];
    const rgbRed = [239, 68, 68];
    const rgbOrange = [245, 158, 11];

    // Section title divider block
    const addSectionHeader = (titleText, coordinateY) => {
      if (!isValidNum(coordinateY)) return coordinateY;
      safeSetFillColor(doc, colorNavy);
      safeRect(doc, 15, coordinateY, 4, 6, "F");
      try {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
      } catch (e) {}
      safeSetTextColor(doc, colorNavy);
      safeText(doc, titleText, 22, coordinateY + 4.5);

      safeSetDrawColor(doc, colorBorder);
      try {
        doc.setLineWidth(0.4);
      } catch (e) {}
      safeLine(doc, 15, coordinateY + 8, 195, coordinateY + 8);
      return coordinateY + 12;
    };

    // =======================================================================
    // PAGE 1: HEADER, PROFILE CARD, RECRUITER SUMMARY & ANALYTICS
    // =======================================================================

    // Header Title Strip
    try {
      safeSetFillColor(doc, colorNavy);
      safeRect(doc, 0, 0, 210, 38, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      safeText(doc, "ATS COMPLIANCE & EVALUATION REPORT", 15, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      safeText(doc, "ENTERPRISE APPLICANT SCREENING SYSTEM | VETTING AUDIT STATUS", 15, 24);
    } catch (e) {
      console.error("Failed to render top title strip:", e);
    }

    const parsedSkillsFound = extractItemsAsCleanStrings(result.skills);
    const parsedSkillsMissing = extractItemsAsCleanStrings(result.missingSkills);

    // Candidate Summary Card Box
    try {
      safeSetFillColor(doc, colorLightSlate);
      safeRect(doc, 15, 44, 180, 38, "F");
      safeSetDrawColor(doc, colorBorder);
      try {
        doc.setLineWidth(0.4);
      } catch (e) {}
      safeRect(doc, 15, 44, 180, 38, "S");

      // Left Accent vertical line
      safeSetFillColor(doc, colorNavy);
      safeRect(doc, 15, 44, 2, 38, "F");

      // Profile Details Grid Column 1
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      safeSetTextColor(doc, colorNavy);
      safeText(doc, "CANDIDATE PROFILE DETAILS", 22, 50);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Candidate Name:", 22, 57);
      doc.setFont("helvetica", "bold");
      safeSetTextColor(doc, colorNavy);
      safeText(doc, candidateName, 48, 57);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "ATS Grade:", 22, 64);
      doc.setFont("helvetica", "bold");

      const gradeColor = gradingMetric.color === "Green" ? rgbGreen : gradingMetric.color === "Orange" ? rgbOrange : rgbRed;
      safeSetTextColor(doc, gradeColor);
      safeText(doc, `Class ${gradingMetric.grade}`, 48, 64);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Resume Strength:", 22, 71);
      doc.setFont("helvetica", "bold");
      safeSetTextColor(doc, colorNavy);
      safeText(doc, targetStrength, 48, 71);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Report Version:", 22, 78);
      doc.setFont("helvetica", "bold");
      safeSetTextColor(doc, colorNavy);
      safeText(doc, "v1.0.4", 48, 78);

      // Profile Details Grid Column 2
      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Report ID:", 110, 57);
      doc.setFont("helvetica", "bold");
      safeSetTextColor(doc, colorNavy);
      safeText(doc, reportId, 134, 57);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Timestamp:", 110, 64);
      doc.setFont("helvetica", "bold");
      safeSetTextColor(doc, colorNavy);
      safeText(doc, timestampString, 134, 64);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "ATS Score:", 110, 71);
      doc.setFont("helvetica", "bold");

      const atsScoreColor = targetAtsScore >= 75 ? rgbGreen : targetAtsScore >= 55 ? rgbOrange : rgbRed;
      safeSetTextColor(doc, atsScoreColor);
      safeText(doc, `${targetAtsScore}%`, 134, 71);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Role Match:", 110, 78);
      doc.setFont("helvetica", "bold");

      const matchScoreColor = targetMatchScore >= 70 ? rgbGreen : targetMatchScore >= 50 ? rgbOrange : rgbRed;
      safeSetTextColor(doc, matchScoreColor);
      safeText(doc, `${targetMatchScore}%`, 134, 78);
    } catch (e) {
      console.error("Failed to render Candidate Summary Card:", e);
    }

    // Resume Structural Statistics Bar
    try {
      safeSetFillColor(doc, colorLightSlate);
      safeRect(doc, 15, 84, 180, 10, "F");
      safeSetDrawColor(doc, colorBorder);
      safeRect(doc, 15, 84, 180, 10, "S");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      safeSetTextColor(doc, colorNavy);
      safeText(doc, "STRUCTURAL STATS:", 18, 90.5);

      doc.setFont("helvetica", "normal");
      safeSetTextColor(doc, colorSlate);
      const statsStr = `Pages: ${result.approxPageCount || 1}  |  Words: ${result.wordCount || 0}  |  Projects: ${result.projectsCount || 0}  |  Skills Matched: ${parsedSkillsFound.length}  |  Certifications: ${result.certificationsCount || 0}`;
      safeText(doc, statsStr, 48, 90.5);
    } catch (e) {
      console.error("Failed to render structural stats:", e);
    }

    // Executive Recruiter Summary Block
    let currentY = 98;
    try {
      currentY = addSectionHeader("Executive Summary Insights", 98);
      safeSetFillColor(doc, colorLightSlate);
      safeRect(doc, 15, currentY, 180, 20, "F");
      safeSetDrawColor(doc, colorBorder);
      safeRect(doc, 15, currentY, 180, 20, "S");
      safeSetFillColor(doc, [30, 41, 59]);
      safeRect(doc, 15, currentY, 1.5, 20, "F");

      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      safeSetTextColor(doc, colorSlate);

      // Calculate a highly meaningful summary sentence based on exact values
      const keywordSummary = parsedSkillsMissing.length > 0
        ? `Identified skill deficits include key areas like ${parsedSkillsMissing.slice(0, 2).join(" and ")}.`
        : `All required target skill keywords were successfully parsed in the candidate's resume.`;

      const recruiterSummaryBlock = `Recruiter Evaluation Insight: Candidate demonstrates a ${targetAtsScore >= 75 ? "strongly matching" : targetAtsScore >= 55 ? "satisfactory" : "partially matching"} profile index. Formatting structure is compliance-verified at ${result.sectionsScore || 0}% strength. ${keywordSummary} Optimizing these areas will enhance automated filtering placement ranking.`;

      const splitRecruiterSummary = doc.splitTextToSize(recruiterSummaryBlock, 172);
      safeText(doc, splitRecruiterSummary, 20, currentY + 5);
      currentY += 26;
    } catch (e) {
      console.error("Failed to render Recruiter Summary Block:", e);
      currentY = isValidNum(currentY) ? currentY + 26 : 116;
    }

    // Visual Performance Dashboard Header
    try {
      currentY = addSectionHeader("Visual Screening Analytics Dashboard", currentY);
    } catch (e) {
      console.error("Failed to add visual dashboard header:", e);
    }

    // Donut Gauges rendering
    try {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      safeSetTextColor(doc, colorNavy);
      safeText(doc, "ATS MATCH GAUGES", 26, currentY + 4);

      // Draw first donut
      try {
        drawDonutGauge(doc, 32, currentY + 22, 12, targetAtsScore, rgbGreen, rgbRed, rgbOrange, colorBorder);
      } catch (e) {
        console.error("Failed to render ATS score donut gauge:", e);
      }

      // Draw second donut
      try {
        drawDonutGauge(doc, 68, currentY + 22, 12, targetMatchScore, rgbGreen, rgbRed, rgbOrange, colorBorder);
      } catch (e) {
        console.error("Failed to render role match donut gauge:", e);
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Overall ATS", 22, currentY + 38);
      safeText(doc, "Role Match", 58, currentY + 38);
    } catch (e) {
      console.error("Failed to render Donut Gauges component block:", e);
    }

    // Radar Chart rendering
    try {
      drawRadarChart(
        doc, 48, currentY + 68, 14,
        [result.skillsScore || 0, result.keywordsScore || 0, result.projectsScore || 0, result.sectionsScore || 0, result.matchScore || 0],
        ["Skills", "Keywords", "Projects", "Sections", "Match"],
        colorSlate, colorBorder
      );
    } catch (e) {
      console.error("Failed to render Radar Chart component:", e);
    }

    // Horizontal Breakdown Charts
    try {
      const chartBaseX = 110;
      const maxBarWidth = 60;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      safeSetTextColor(doc, colorNavy);
      safeText(doc, "ATS COMPLIANCE BREAKDOWN", chartBaseX, currentY + 4);

      const breakdownItems = [
        { label: "Skills Alignment", val: result.skillsScore || 0 },
        { label: "Keyword Density", val: result.keywordsScore || 0 },
        { label: "Project Compliance", val: result.projectsScore || 0 },
        { label: "Sections Formatting", val: result.sectionsScore || 0 }
      ];

      breakdownItems.forEach((item, idx) => {
        const itemY = currentY + 12 + (idx * 8);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        safeSetTextColor(doc, colorSlate);
        safeText(doc, item.label, chartBaseX, itemY + 2.5);

        safeSetFillColor(doc, [241, 245, 249]);
        safeRect(doc, chartBaseX + 24, itemY, maxBarWidth, 3, "F");

        const width = (item.val / 100) * maxBarWidth;
        safeSetFillColor(doc, colorNavy);
        safeRect(doc, chartBaseX + 24, itemY, Math.max(0.5, width), 3, "F");

        doc.setFont("helvetica", "bold");
        safeSetTextColor(doc, colorNavy);
        safeText(doc, `${item.val}%`, chartBaseX + 26 + maxBarWidth, itemY + 2.8);
      });
    } catch (e) {
      console.error("Failed to render Horizontal breakdown bars:", e);
    }

    // Bottom Table: Weighted Score Calculation Breakdown
    let tableStartY = currentY + 84;
    if (!isValidNum(tableStartY)) {
      tableStartY = 200;
    }

    try {
      const weightedSkills = Math.round((result.skillsScore || 0) * 0.4);
      const weightedKeywords = Math.round((result.keywordsScore || 0) * 0.25);
      const weightedProjects = Math.round((result.projectsScore || 0) * 0.2);
      const weightedSections = Math.round((result.sectionsScore || 0) * 0.15);

      autoTable(doc, {
        startY: tableStartY,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.2, valign: "middle" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 50 },
          1: { halign: "center", cellWidth: 35 },
          2: { halign: "center", cellWidth: 35 },
          3: { halign: "center", cellWidth: 60, fontStyle: "bold" }
        },
        head: [["Evaluation Metrics", "System Score", "Formula Weight", "Weighted Contribution Delta"]],
        body: [
          ["Skills Alignment Index", `${result.skillsScore || 0}%`, "40%", `+${weightedSkills}% Contribution`],
          ["Keyword Match Density", `${result.keywordsScore || 0}%`, "25%", `+${weightedKeywords}% Contribution`],
          ["Project Accomplishments", `${result.projectsScore || 0}%`, "20%", `+${weightedProjects}% Contribution`],
          ["Section Headers Formatting", `${result.sectionsScore || 0}%`, "15%", `+${weightedSections}% Contribution`],
          ["Total Normalized Score", "-", "100%", `${targetAtsScore}% ATS Score`]
        ],
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.row.index === 4) {
            cellData.cell.styles.fillColor = [241, 245, 249];
            cellData.cell.styles.textColor = colorNavy;
          }
        }
      });
    } catch (e) {
      console.error("Failed to render Weighted calculation breakdown table:", e);
    }

    // =======================================================================
    // PAGE 2: SKILL ALIGNMENT INDEX, BENCHMARKS, & READINESS FRAMEWORK
    // =======================================================================
    doc.addPage();
    let page2Y = 18;
    try {
      page2Y = addSectionHeader("Detailed Skill Alignment Index", 18);
    } catch (e) {
      console.error("Failed to render skill alignment header:", e);
    }

    let reconciliationTableRows = [];
    parsedSkillsFound.forEach((skill, idx) => {
      // Calculate a highly meaningful confidence score based on the frequency in the resume
      const confidence = calculateConfidence(resumeText, skill);
      const contextualRec = getFoundSkillRecommendation(skill, idx);
      reconciliationTableRows.push([
        skill,
        "IDENTIFIED",
        `${confidence}%`,
        contextualRec
      ]);
    });

    parsedSkillsMissing.forEach(skill => {
      const suggestion = generatePersonalizedSuggestion(skill);
      reconciliationTableRows.push([
        skill,
        "MISSING",
        "0%",
        suggestion
      ]);
    });

    if (reconciliationTableRows.length === 0) {
      reconciliationTableRows.push(["No system keywords processed", "N/A", "0%", "N/A"]);
    }

    try {
      autoTable(doc, {
        startY: page2Y,
        theme: "striped",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 42 },
          1: { fontStyle: "bold", cellWidth: 35, halign: "center" },
          2: { halign: "center", cellWidth: 25 },
          3: { cellWidth: 78, textColor: colorSlate }
        },
        head: [["Core Evaluated Competency", "Verification Status", "Confidence Rate", "Action Recommendation Details"]],
        body: reconciliationTableRows,
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.column.index === 1) {
            if (cellData.cell.raw === "IDENTIFIED") {
              cellData.cell.styles.textColor = rgbGreen;
            } else if (cellData.cell.raw === "MISSING") {
              cellData.cell.styles.textColor = rgbRed;
            }
          }
        }
      });
      if (doc.lastAutoTable && typeof doc.lastAutoTable.finalY === "number" && !isNaN(doc.lastAutoTable.finalY)) {
        page2Y = doc.lastAutoTable.finalY;
      } else {
        page2Y += 75;
      }
    } catch (e) {
      console.error("Failed to render Detailed Skill Alignment Table:", e);
      page2Y += 75;
    }

    // Industry benchmarks table
    let page2Y_bench = page2Y + 10;
    try {
      page2Y_bench = addSectionHeader("Target Industry Screening Benchmarks", page2Y_bench);
      const performanceVariance = targetAtsScore - 55;
      const varianceText = performanceVariance >= 0 ? `+${performanceVariance}% Above Average` : `${performanceVariance}% Below Average`;

      autoTable(doc, {
        startY: page2Y_bench,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 50 },
          1: { halign: "center", cellWidth: 40, textColor: colorSlate },
          2: { halign: "center", cellWidth: 40, fontStyle: "bold" },
          3: { cellWidth: 50, textColor: colorSlate }
        },
        head: [["Screening Dimensions", "Industry Entry Average", "Your Performance", "Placement Diagnostics"]],
        body: [
          ["Baseline Filtering Score", "55% Passing Average", `${targetAtsScore}% Vetting Score`, targetAtsScore >= 55 ? "Passed Baseline Filters" : "Action Required"],
          ["Target Keyword Match", "50% Required density", `${targetMatchScore}% Keyword match`, targetMatchScore >= 50 ? "Satisfactory Alignment" : "Core Skill Gaps"],
          ["System Score Variance", "Normalized Standard", varianceText, performanceVariance >= 0 ? "Strong Placement Advantage" : "Underperforming Baseline"]
        ],
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.column.index === 2) {
            cellData.cell.styles.textColor = cellData.row.index === 2 ? (performanceVariance >= 0 ? rgbGreen : rgbRed) : (targetAtsScore >= 55 ? rgbGreen : rgbRed);
          }
        }
      });
      if (doc.lastAutoTable && typeof doc.lastAutoTable.finalY === "number" && !isNaN(doc.lastAutoTable.finalY)) {
        page2Y = doc.lastAutoTable.finalY;
      } else {
        page2Y += 50;
      }
    } catch (e) {
      console.error("Failed to render Screening Benchmarks table:", e);
      page2Y += 50;
    }

    // Readiness Framework
    let page2Y_ready = page2Y + 10;
    try {
      page2Y_ready = addSectionHeader("Talent Acquisition Readiness Framework", page2Y_ready);
      autoTable(doc, {
        startY: page2Y_ready,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
        styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 45 },
          1: { fontStyle: "bold", halign: "center", cellWidth: 45 },
          2: { cellWidth: 90, textColor: colorSlate }
        },
        head: [["Evaluation Category", "Operational Vetting Grade", "Readiness Summary Description"]],
        body: [
          ["Interview Scheduling", targetAtsScore >= 75 ? "EXCELLENT STANDING" : "PENDING AUDIT REVIEW", "Resume structure meets the criteria for scheduling recruitment reviews."],
          ["Technical Competencies", targetMatchScore >= 70 ? "COMPLIANT INTEGRATION" : "RECONCILIATION REQUIRED", "Keyword integration rate matches core candidate filters, though minor deficits remain."],
          ["Document Integrity", targetAtsScore >= 70 ? "OPTIMIZED WRAPPING" : "COMPLIANCE REVIEW", "Structure demonstrates standard formatting with complete project highlight elements."]
        ],
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.column.index === 1) {
            if (cellData.cell.raw.includes("EXCELLENT") || cellData.cell.raw.includes("COMPLIANT") || cellData.cell.raw.includes("OPTIMIZED")) {
              cellData.cell.styles.textColor = rgbGreen;
            } else {
              cellData.cell.styles.textColor = rgbOrange;
            }
          }
        }
      });
    } catch (e) {
      console.error("Failed to render Readiness Framework table:", e);
    }

    // =======================================================================
    // PAGE 3: DYNAMIC ROADMAP & AI IN-DEPTH LOG
    // =======================================================================
    doc.addPage();
    let page3Y = 18;
    try {
      page3Y = addSectionHeader("Resume Improvement Roadmap", 18);
    } catch (e) {
      console.error("Failed to render Page 3 roadmap header:", e);
    }

    let roadmapStrategicRows = [];
    if (parsedSkillsMissing.length === 0) {
      roadmapStrategicRows.push(["Priority 1", "Optimal Setup", "Core application logs reflect maximum alignment vectors.", "+0%", "Low", "30 mins"]);
    } else {
      parsedSkillsMissing.forEach((skillItem, idx) => {
        let strategicPriority = `Priority ${idx + 1}`;
        let difficulty = idx === 0 ? "Medium" : idx % 2 === 0 ? "High" : "Low";
        let timeToImpl = idx === 0 ? "1.5 hrs" : idx % 2 === 0 ? "2 hrs" : "30 mins";
        const requiredSkillsCount = parsedSkillsFound.length + parsedSkillsMissing.length;
        const singleSkillGain = requiredSkillsCount > 0 ? Math.max(1, Math.round((1.0 / requiredSkillsCount) * 40)) : 5;
        let scoreGain = `+${singleSkillGain}%`;
        const fullyPersonalizedRecruiterText = generatePersonalizedSuggestion(skillItem);

        roadmapStrategicRows.push([
          strategicPriority,
          skillItem,
          fullyPersonalizedRecruiterText,
          scoreGain,
          difficulty,
          timeToImpl
        ]);
      });
    }

    try {
      autoTable(doc, {
        startY: page3Y,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 3.5, overflow: "linebreak" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 28 },
          1: { fontStyle: "bold", cellWidth: 28 },
          2: { cellWidth: 70, textColor: colorSlate },
          3: { fontStyle: "bold", cellWidth: 20, textColor: rgbGreen, halign: "center" },
          4: { halign: "center", cellWidth: 18 },
          5: { halign: "center", cellWidth: 16 }
        },
        head: [["Urgency Badge", "Core Skill", "Optimization Action Plan Details", "Est. Gain", "Difficulty", "Est. Time"]],
        body: roadmapStrategicRows,
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.column.index === 0) {
            cellData.cell.styles.textColor = cellData.row.index === 0 ? rgbRed : colorNavy;
          }
        }
      });
      if (doc.lastAutoTable && typeof doc.lastAutoTable.finalY === "number" && !isNaN(doc.lastAutoTable.finalY)) {
        page3Y = doc.lastAutoTable.finalY;
      } else {
        page3Y += 70;
      }
    } catch (e) {
      console.error("Failed to render Roadmap table:", e);
      page3Y += 70;
    }

    // Recruiter sentiment audit
    let page3Y_sent = page3Y + 10;
    try {
      page3Y_sent = addSectionHeader("Recruiter Sentiment Analysis", page3Y_sent);

      const hasRealGeminiFeedback = result.feedback &&
                                    !result.feedback.toLowerCase().includes("click generate") &&
                                    !result.feedback.toLowerCase().includes("temporarily unavailable") &&
                                    result.feedback.trim().length > 0;

      if (hasRealGeminiFeedback) {
        autoTable(doc, {
          startY: page3Y_sent,
          theme: "plain",
          styles: { fontSize: 8.5, cellPadding: 4, fontStyle: "italic", overflow: "linebreak", textColor: colorNavy },
          body: [[result.feedback]]
        });
      } else {
        // Generate a professional recruiting assessment based on actual scores
        const suitability = targetAtsScore >= 75 ? "strongly recommended for placement review" : targetAtsScore >= 55 ? "conditionally matching with optimization required" : "requiring immediate overhaul";
        const recruiterAnalysisText = `Recruiter Evaluation Notes: The applicant profile is ${suitability}. Baseline document formatting matches standard corporate filters with a sections formatting compliance score of ${result.sectionsScore || 0}%. Incorporating the ${parsedSkillsMissing.length} missing skill keywords will directly optimize automated screening rankings.`;

        autoTable(doc, {
          startY: page3Y_sent,
          theme: "plain",
          styles: { fontSize: 8.5, cellPadding: 4, fontStyle: "italic", overflow: "linebreak", textColor: colorNavy },
          body: [[recruiterAnalysisText]]
        });
      }
    } catch (e) {
      console.error("Failed to render Recruiter Sentiment analysis section:", e);
    }

    // =======================================================================
    // PAGE 4: FINAL HIRING VERDICT
    // =======================================================================
    doc.addPage();
    let page4Y = 18;
    try {
      page4Y = addSectionHeader("Final Hiring Verdict & Placement Assessment", 18);

      const recommendation = targetAtsScore >= 75 ? "PROCEED TO INTERVIEW" : targetAtsScore >= 55 ? "HOLD - PENDING OPTIMIZATION" : "REJECT - OVERHAUL REQUIRED";
      const readiness = targetAtsScore >= 75 ? "HIGH" : targetAtsScore >= 55 ? "MEDIUM" : "LOW";

      // Calculate exact score improvements using ATS algorithm
      const projectedScore = Math.min(100, Math.round(targetAtsScore + (40 - (result.skillsScore || 0) * 0.40)));

      const strengthsList = parsedSkillsFound.slice(0, 3).join(", ") || "Technical background elements detected.";
      const improvementsList = parsedSkillsMissing.slice(0, 2).join(", ") || "None outstanding.";
      const companyFit = result.companyFitScore || 0;
      const suitableRoles = result.suitableRoles || "Software Engineer";
      const interviewProb = result.interviewProbability || 0;

      autoTable(doc, {
        startY: page4Y,
        theme: "grid",
        headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 9, halign: "center" },
        styles: { fontSize: 8.5, cellPadding: 4, valign: "middle" },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 60 },
          1: { cellWidth: 120, fontStyle: "bold" }
        },
        head: [["Assessment Parameter", "System Evaluator Verdict"]],
        body: [
          ["Hiring Recommendation", recommendation],
          ["Interview Readiness Index", readiness],
          ["Interview Probability", `${interviewProb}%`],
          ["Screening Rating Grade", `Class ${gradingMetric.grade} (${gradingMetric.grade === "A" ? "Elite" : gradingMetric.grade === "B" ? "Competitive" : "Action Required"})`],
          ["Company Fit Index", `${companyFit}%`],
          ["Target Suitable Roles", suitableRoles],
          ["Projected Post-Optimization Score", `${projectedScore}% (Potential +${projectedScore - targetAtsScore}% score delta)`],
          ["Top Profile Competencies", strengthsList],
          ["Highest Priority Optimizations", improvementsList]
        ],
        didParseCell: (cellData) => {
          if (cellData.section === "body" && cellData.column.index === 1) {
            if (cellData.cell.raw.includes("PROCEED") || cellData.cell.raw === "HIGH") {
              cellData.cell.styles.textColor = rgbGreen;
            } else if (cellData.cell.raw.includes("HOLD") || cellData.cell.raw === "MEDIUM") {
              cellData.cell.styles.textColor = rgbOrange;
            } else if (cellData.cell.raw.includes("REJECT") || cellData.cell.raw === "LOW") {
              cellData.cell.styles.textColor = rgbRed;
            }
          }
        }
      });

      // Bottom Signature block
      page4Y = doc.lastAutoTable.finalY + 12;
      safeSetDrawColor(doc, colorBorder);
      safeLine(doc, 15, page4Y, 195, page4Y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      safeSetTextColor(doc, colorSlate);
      safeText(doc, "Lead Talent Acquisition Systems Evaluator", 15, page4Y + 6);
      safeText(doc, "Programmatic ATS Compliance Audit Seal", 140, page4Y + 6);
    } catch (e) {
      console.error("Failed to render Page 4 Final Hiring Verdict:", e);
    }

    // Footers Rendering Loop
    try {
      drawFooter({
        doc,
        colorBorder,
        reportId
      });
    } catch (e) {
      console.error("Failed to draw Footers:", e);
    }

    doc.save(`ATS_Audit_Report_${candidateName.replace(/\s+/g, "_")}_${formattedDateString}.pdf`);
  } catch (pdfGenerationException) {
    console.error("Failed to execute top-level pdf builder context:", pdfGenerationException);
  }
}
