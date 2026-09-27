package com.aryaman.resume_analyzer.v2.pipeline;

import com.aryaman.resume_analyzer.service.PdfService;
import com.aryaman.resume_analyzer.v2.ats.ATSAggregator;
import com.aryaman.resume_analyzer.v2.ats.ExplanationService;
import com.aryaman.resume_analyzer.v2.dto.ExplainableATSReport;
import com.aryaman.resume_analyzer.v2.dto.RecruiterInsightsDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import com.aryaman.resume_analyzer.v2.insights.RecruiterInsightsService;
import com.aryaman.resume_analyzer.v2.parser.StructuredResumeParser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

class ResumeAnalysisPipelineTest {

    private PdfService pdfService;
    private StructuredResumeParser resumeParser;
    private ATSAggregator atsAggregator;
    private ExplanationService explanationService;
    private RecruiterInsightsService recruiterInsightsService;

    private ResumeAnalysisPipeline pipeline;

    @BeforeEach
    void setUp() {
        pdfService = Mockito.mock(PdfService.class);
        resumeParser = Mockito.mock(StructuredResumeParser.class);
        atsAggregator = Mockito.mock(ATSAggregator.class);
        explanationService = Mockito.mock(ExplanationService.class);
        recruiterInsightsService = Mockito.mock(RecruiterInsightsService.class);

        pipeline = new ResumeAnalysisPipeline(
                pdfService,
                resumeParser,
                atsAggregator,
                explanationService,
                recruiterInsightsService
        );
    }

    @Test
    void testPipelineParseFlow() throws Exception {
        MockMultipartFile file = new MockMultipartFile("file", "resume.pdf", "application/pdf", "dummy pdf content".getBytes());
        StructuredResumeDTO mockDto = StructuredResumeDTO.builder().build();

        when(pdfService.extractText(any())).thenReturn("dummy text");
        when(resumeParser.parse(anyString())).thenReturn(mockDto);

        StructuredResumeDTO result = pipeline.parse(file);
        assertNotNull(result);
        assertEquals(mockDto, result);
    }

    @Test
    void testPipelineExplainFlow() {
        StructuredResumeDTO resume = StructuredResumeDTO.builder().build();
        ExplainableATSReport mockExplain = ExplainableATSReport.builder().build();

        when(atsAggregator.generateReport(any(), anyString())).thenReturn(null);
        when(explanationService.explain(any())).thenReturn(mockExplain);

        ExplainableATSReport result = pipeline.explain(resume, "jobDesc");
        assertNotNull(result);
        assertEquals(mockExplain, result);
    }

    @Test
    void testPipelineInsightsFlow() {
        StructuredResumeDTO resume = StructuredResumeDTO.builder().build();
        RecruiterInsightsDTO mockInsights = RecruiterInsightsDTO.builder().build();

        when(recruiterInsightsService.generateInsights(any(), anyString())).thenReturn(mockInsights);

        RecruiterInsightsDTO result = pipeline.generateInsights(resume, "jobDesc");
        assertNotNull(result);
        assertEquals(mockInsights, result);
    }
}
