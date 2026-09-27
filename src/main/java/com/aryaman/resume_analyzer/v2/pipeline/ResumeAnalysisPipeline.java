package com.aryaman.resume_analyzer.v2.pipeline;

import com.aryaman.resume_analyzer.service.PdfService;
import com.aryaman.resume_analyzer.v2.ats.ATSAggregator;
import com.aryaman.resume_analyzer.v2.ats.ExplanationService;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import com.aryaman.resume_analyzer.v2.dto.ExplainableATSReport;
import com.aryaman.resume_analyzer.v2.dto.RecruiterInsightsDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import com.aryaman.resume_analyzer.v2.insights.RecruiterInsightsService;
import com.aryaman.resume_analyzer.v2.parser.StructuredResumeParser;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResumeAnalysisPipeline {

    private final PdfService pdfService;
    private final StructuredResumeParser resumeParser;
    private final ATSAggregator atsAggregator;
    private final ExplanationService explanationService;
    private final RecruiterInsightsService recruiterInsightsService;

    public ResumeAnalysisPipeline(
            PdfService pdfService,
            StructuredResumeParser resumeParser,
            ATSAggregator atsAggregator,
            ExplanationService explanationService,
            RecruiterInsightsService recruiterInsightsService) {
        this.pdfService = pdfService;
        this.resumeParser = resumeParser;
        this.atsAggregator = atsAggregator;
        this.explanationService = explanationService;
        this.recruiterInsightsService = recruiterInsightsService;
    }

    /**
     * Parses a MultipartFile PDF into a StructuredResumeDTO.
     */
    public StructuredResumeDTO parse(MultipartFile file) throws Exception {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File must not be empty");
        }
        String text = pdfService.extractText(file);
        return resumeParser.parse(text);
    }

    /**
     * Calculates ATS score and explainable report based on parsed resume DTO.
     */
    public ExplainableATSReport explain(StructuredResumeDTO resume, String jobDescription) {
        ATSReport atsReport = atsAggregator.generateReport(resume, jobDescription);
        return explanationService.explain(atsReport);
    }

    /**
     * Generates end-to-end Recruiter Insights based on parsed resume DTO.
     */
    public RecruiterInsightsDTO generateInsights(StructuredResumeDTO resume, String jobDescription) {
        return recruiterInsightsService.generateInsights(resume, jobDescription);
    }
}
