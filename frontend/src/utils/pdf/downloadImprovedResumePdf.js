import { jsPDF } from "jspdf";

export function downloadImprovedResumePdf({ resumeText, candidateName = "Optimized_Resume" }) {
  if (!resumeText) return;

  const doc = new jsPDF({
    unit: "pt",
    format: "letter",
    orientation: "portrait"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = margin;

  const lines = resumeText.split("\n");

  doc.setFont("helvetica", "normal");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();

    // Check page overflow
    if (cursorY > pageHeight - margin) {
      doc.addPage();
      cursorY = margin;
    }

    if (!line.trim()) {
      cursorY += 8;
      continue;
    }

    const trimmed = line.trim();

    // Candidate Name (first line or uppercase title)
    if (i === 0 && trimmed.length < 50 && !trimmed.includes("|") && !trimmed.includes(":")) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(20, 30, 45);
      doc.text(trimmed, pageWidth / 2, cursorY, { align: "center" });
      cursorY += 22;
      continue;
    }

    // Contact info header
    if (i <= 2 && (trimmed.includes("|") || trimmed.includes("@"))) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(70, 80, 95);
      doc.text(trimmed, pageWidth / 2, cursorY, { align: "center" });
      cursorY += 14;
      continue;
    }

    // Section Headers
    const isSectionHeader = (
      /^[A-Z\s&]{4,30}$/.test(trimmed) ||
      trimmed.startsWith("PROFESSIONAL SUMMARY") ||
      trimmed.startsWith("TECHNICAL SKILLS") ||
      trimmed.startsWith("PROFESSIONAL EXPERIENCE") ||
      trimmed.startsWith("PROJECTS") ||
      trimmed.startsWith("EDUCATION") ||
      trimmed.startsWith("CERTIFICATIONS") ||
      trimmed.startsWith("SKILLS") ||
      trimmed.startsWith("EXPERIENCE")
    );

    if (isSectionHeader) {
      cursorY += 10;
      if (cursorY > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(trimmed, margin, cursorY);
      cursorY += 4;

      // Underline rule
      doc.setDrawColor(200, 210, 225);
      doc.setLineWidth(0.8);
      doc.line(margin, cursorY, pageWidth - margin, cursorY);
      cursorY += 12;
      continue;
    }

    // Divider line from text like "----"
    if (/^[-=_]{4,}$/.test(trimmed)) {
      continue;
    }

    // Bullet points
    if (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);

      const bulletText = trimmed.replace(/^[-*•\s]+/, "");
      const wrapped = doc.splitTextToSize(bulletText, contentWidth - 16);

      doc.text("•", margin + 4, cursorY);
      doc.text(wrapped, margin + 16, cursorY);
      cursorY += wrapped.length * 12 + 3;
      continue;
    }

    // Role / Title / Company Header line
    if (trimmed.includes("|") || trimmed.includes("—") || trimmed.includes("[")) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(30, 41, 59);
      const wrapped = doc.splitTextToSize(trimmed, contentWidth);
      doc.text(wrapped, margin, cursorY);
      cursorY += wrapped.length * 13 + 3;
      continue;
    }

    // Standard body text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(45, 55, 72);
    const wrapped = doc.splitTextToSize(trimmed, contentWidth);
    doc.text(wrapped, margin, cursorY);
    cursorY += wrapped.length * 12 + 3;
  }

  const safeFilename = candidateName.replace(/[^a-zA-Z0-9_-]/g, "_") + "_ATS_Optimized.pdf";
  doc.save(safeFilename);
}
