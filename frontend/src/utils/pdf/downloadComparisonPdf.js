import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export function downloadComparisonPdf({ candidateA, candidateB, winners, summary, jobDescription }) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const dateObj = new Date();
  const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;

  const colorNavy = [15, 23, 42];
  const colorSlate = [71, 85, 105];
  const colorBorder = [226, 232, 240];

  // Title Strip
  doc.setFillColor(...colorNavy);
  doc.rect(0, 0, 210, 36, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("ATS CANDIDATE COMPARISON REPORT", 15, 15);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`GENERATED ON: ${dateStr} | AUDIT COMPARISON UTILITY`, 15, 23);

  // Job Description snippet
  doc.setFillColor(248, 250, 252);
  doc.rect(15, 42, 180, 20, "F");
  doc.setDrawColor(...colorBorder);
  doc.rect(15, 42, 180, 20, "S");
  doc.setFillColor(30, 41, 59);
  doc.rect(15, 42, 1.5, 20, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...colorNavy);
  doc.text("TARGET JOB REQUIREMENTS SUMMARY:", 18, 47);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(...colorSlate);
  const jdTrunc = jobDescription && jobDescription.length > 220 ? jobDescription.substring(0, 220) + "..." : (jobDescription || "No job requirements specified.");
  const jdSplit = doc.splitTextToSize(jdTrunc, 172);
  doc.text(jdSplit, 18, 51.5);

  // Scores comparison table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...colorNavy);
  doc.text("Metric Comparison Matrix", 15, 72);

  autoTable(doc, {
    startY: 75,
    theme: "grid",
    headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5, halign: "center" },
    styles: { fontSize: 8, cellPadding: 3.5, valign: "middle" },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 50 },
      1: { halign: "center", cellWidth: 40 },
      2: { halign: "center", cellWidth: 40 },
      3: { halign: "center", cellWidth: 50, fontStyle: "bold" }
    },
    head: [["Evaluation Metrics", candidateA.name.toUpperCase(), candidateB.name.toUpperCase(), "Category Winner"]],
    body: [
      ["ATS Optimization Index", `${candidateA.atsScore}%`, `${candidateB.atsScore}%`, winners.atsScore],
      ["Role Keyword Match", `${candidateA.matchScore}%`, `${candidateB.matchScore}%`, winners.matchScore],
      ["Skills Alignment Score", `${candidateA.skillsScore}%`, `${candidateB.skillsScore}%`, winners.skillsScore],
      ["Project Highlight Quality", `${candidateA.projectsScore}%`, `${candidateB.projectsScore}%`, winners.projectsScore],
      ["Sections Formatting Rate", `${candidateA.sectionsScore}%`, `${candidateB.sectionsScore}%`, winners.sectionsScore]
    ],
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 3) {
        if (data.cell.raw === "Tie") {
          data.cell.styles.textColor = [245, 158, 11]; // orange
        } else {
          data.cell.styles.textColor = [16, 185, 129]; // green
        }
      }
    }
  });

  // Skills Found / Missing lists
  let currentY = doc.lastAutoTable.finalY + 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...colorNavy);
  doc.text("Side-by-Side Skills Coverage Alignment", 15, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: "striped",
    headStyles: { fillColor: colorNavy, textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 7.5, cellPadding: 3, valign: "top" },
    columnStyles: {
      0: { cellWidth: 90 },
      1: { cellWidth: 90 }
    },
    head: [[candidateA.name.toUpperCase() + " SKILLS OVERVIEW", candidateB.name.toUpperCase() + " SKILLS OVERVIEW"]],
    body: [
      [
        `Matched Skills:\n${candidateA.skills.slice(0, 8).join(", ") || "None Identified"}\n\nMissing Skills:\n${candidateA.missingSkills.slice(0, 8).join(", ") || "None identified"}`,
        `Matched Skills:\n${candidateB.skills.slice(0, 8).join(", ") || "None Identified"}\n\nMissing Skills:\n${candidateB.missingSkills.slice(0, 8).join(", ") || "None identified"}`
      ]
    ]
  });

  // Recruiter comparison summary notes
  currentY = doc.lastAutoTable.finalY + 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...colorNavy);
  doc.text("AI Comparative Assessment Insights", 15, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    theme: "plain",
    styles: { fontSize: 8.5, cellPadding: 4, fontStyle: "italic", overflow: "linebreak", textColor: colorNavy },
    body: [[summary || "No AI comparative insights generated."]]
  });

  // PAGE 2: Candidate Deep Dives
  doc.addPage();

  doc.setFillColor(...colorNavy);
  doc.rect(0, 0, 210, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("CANDIDATE DEEP DIVE", 15, 18);

  let p2y = 40;
  [candidateA, candidateB].forEach((candidate, index) => {
    if (index > 0) {
      doc.setDrawColor(...colorBorder);
      doc.line(15, p2y, 195, p2y);
      p2y += 15;
    }

    doc.setFontSize(14);
    doc.setTextColor(...colorNavy);
    doc.text(`${candidate.name.toUpperCase()} - Profile Assessment`, 15, p2y);

    // Strengths
    p2y += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Core Strengths:", 15, p2y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...colorSlate);
    const strengthsText = (candidate.strengths && candidate.strengths.length > 0) ? candidate.strengths.join(" • ") : (candidate.strength || "Standard profile fit.");
    const strengthsLines = doc.splitTextToSize(strengthsText, 180);
    doc.text(strengthsLines, 15, p2y + 6);
    p2y += 6 + (strengthsLines.length * 4);

    // Weaknesses
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colorNavy);
    doc.text("Identified Weaknesses:", 15, p2y + 4);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(...colorSlate);
    const weakText = (candidate.weaknesses && candidate.weaknesses.length > 0) ? candidate.weaknesses.join(" • ") : "No major weaknesses identified.";
    const weakLines = doc.splitTextToSize(weakText, 180);
    doc.text(weakLines, 15, p2y + 10);
    p2y += 10 + (weakLines.length * 4);

    // Interview Probability
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colorNavy);
    doc.text("Interview Probability:", 15, p2y + 6);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    let prob = candidate.interviewProbability || Math.round((candidate.atsScore * 0.7) + (candidate.matchScore * 0.3));
    doc.setTextColor(prob >= 70 ? 16 : 245, prob >= 70 ? 185 : 158, prob >= 70 ? 129 : 11);
    doc.text(`${prob}%`, 55, p2y + 6);

    // Recruiter Recommendation
    p2y += 16;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...colorNavy);
    doc.text("Recruiter Recommendation:", 15, p2y);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(...colorSlate);
    const recText = candidate.recruiterRecommendation || "Requires further manual review.";
    const recLines = doc.splitTextToSize(recText, 180);
    doc.text(recLines, 15, p2y + 6);

    p2y += 6 + (recLines.length * 4) + 10;
    if (p2y > 250 && index === 0) {
      doc.addPage();
      p2y = 20;
    }
  });

  // Footer on every page
  const totalPages = doc.internal.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.setDrawColor(...colorBorder);
    doc.setLineWidth(0.4);
    doc.line(15, 282, 195, 282);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`AI Resume Analyzer | Recruiter Candidate Comparison Platform`, 15, 287);
    doc.text(`Page ${page} of ${totalPages}`, 175, 287);
  }

  doc.save(`Candidate_Comparison_${candidateA.name}_vs_${candidateB.name}_${dateStr}.pdf`);
}
