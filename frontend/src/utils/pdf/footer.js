export function drawFooter({
    doc,
    colorBorder,
    reportId,
}) {
    const totalPages = doc.internal.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);

        doc.setDrawColor(...colorBorder);
        doc.setLineWidth(0.4);
        doc.line(15, 282, 195, 282);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);

        doc.text(
            `AI Resume Analyzer | Powered by Spring Boot + React + Gemini AI | Report ID: ${reportId}`,
            15,
            287
        );

        doc.text(
            `Page ${page} of ${totalPages}`,
            175,
            287
        );
    }
}
