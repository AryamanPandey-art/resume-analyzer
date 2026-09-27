package com.aryaman.resume_analyzer.v2.analytics;

import com.aryaman.resume_analyzer.service.AIService;
import com.aryaman.resume_analyzer.v2.dto.*;
import com.aryaman.resume_analyzer.v2.pipeline.ResumeAnalysisPipeline;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

class RecruitmentAnalyticsServiceTest {

    private ResumeAnalysisPipeline pipeline;
    private AIService aiService;
    private RecruitmentAnalyticsService analyticsService;

    @BeforeEach
    void setUp() {
        pipeline = Mockito.mock(ResumeAnalysisPipeline.class);
        aiService = Mockito.mock(AIService.class);
        analyticsService = new RecruitmentAnalyticsService(pipeline, aiService);
    }

    @Test
    void testGenerateDashboardWithMultipleCandidates() throws Exception {
        // Construct 2 mock candidate parsed resumes
        StructuredResumeDTO resume1 = StructuredResumeDTO.builder()
                .name(new FieldConfidenceDTO<>("Candidate Alpha", 1.0, "MOCK"))
                .skills(new FieldConfidenceDTO<>(Arrays.asList("Java", "Spring Boot"), 1.0, "MOCK"))
                .experience(new FieldConfidenceDTO<>(Arrays.asList("Exp 1", "Exp 2"), 1.0, "MOCK"))
                .build();

        StructuredResumeDTO resume2 = StructuredResumeDTO.builder()
                .name(new FieldConfidenceDTO<>("Candidate Beta", 1.0, "MOCK"))
                .skills(new FieldConfidenceDTO<>(Arrays.asList("Java", "Docker"), 1.0, "MOCK"))
                .experience(new FieldConfidenceDTO<>(Arrays.asList("Exp 1"), 1.0, "MOCK"))
                .build();

        // Construct mock recruiter insights
        RecruiterInsightsDTO insights1 = RecruiterInsightsDTO.builder()
                .atsImprovementSimulator(Map.of("Current ATS", 80.0))
                .interviewReadiness(InterviewReadinessDTO.builder()
                        .technicalReadiness(80.0).dsaReadiness(70.0).backendReadiness(80.0)
                        .frontendReadiness(60.0).systemDesignReadiness(70.0).communicationReadiness(90.0)
                        .overallInterviewReadinessScore(75.0)
                        .build())
                .hiringRecommendation(RecommendationDTO.builder().verdict("Strong Hire").build())
                .missingSkills(Arrays.asList("Docker"))
                .missingTechnologies(Arrays.asList("Docker"))
                .build();

        RecruiterInsightsDTO insights2 = RecruiterInsightsDTO.builder()
                .atsImprovementSimulator(Map.of("Current ATS", 60.0))
                .interviewReadiness(InterviewReadinessDTO.builder()
                        .technicalReadiness(60.0).dsaReadiness(60.0).backendReadiness(60.0)
                        .frontendReadiness(60.0).systemDesignReadiness(60.0).communicationReadiness(60.0)
                        .overallInterviewReadinessScore(60.0)
                        .build())
                .hiringRecommendation(RecommendationDTO.builder().verdict("Consider").build())
                .missingSkills(Arrays.asList("Spring Boot"))
                .missingTechnologies(Arrays.asList("Spring Boot"))
                .build();

        when(pipeline.parse(any())).thenReturn(resume1).thenReturn(resume2);
        when(pipeline.generateInsights(any(), anyString())).thenReturn(insights1).thenReturn(insights2);
        when(aiService.generateFeedback(anyString())).thenReturn("AI Trend assessment summary text");

        MockMultipartFile file1 = new MockMultipartFile("files", "alpha.pdf", "application/pdf", "dummy1".getBytes());
        MockMultipartFile file2 = new MockMultipartFile("files", "beta.pdf", "application/pdf", "dummy2".getBytes());
        MultipartFile[] files = new MultipartFile[]{file1, file2};

        // Act
        AnalyticsDashboardDTO dashboard = analyticsService.generateDashboard(files, "Senior Java Developer");

        // Assert
        assertNotNull(dashboard);
        assertNotNull(dashboard.getCandidateStats());
        assertEquals(2, dashboard.getCandidateStats().getTotalCandidates());

        // Assert math computations: ATS average = (80 + 60)/2 = 70.0. Max = 80. Min = 60. Std dev = 10.0
        assertEquals(70.0, dashboard.getCandidateStats().getAverageAts());
        assertEquals(70.0, dashboard.getCandidateStats().getMedianAts());
        assertEquals(80.0, dashboard.getCandidateStats().getHighestAts());
        assertEquals(60.0, dashboard.getCandidateStats().getLowestAts());
        assertEquals(10.0, dashboard.getCandidateStats().getAtsStandardDeviation());
        assertEquals(67.5, dashboard.getCandidateStats().getAverageInterviewReadiness());

        // Assert verdict counts: 1 Strong Hire, 1 Consider
        assertEquals(1, dashboard.getHiringDistribution().getStrongHireCount());
        assertEquals(1, dashboard.getHiringDistribution().getConsiderCount());
        assertEquals(0, dashboard.getHiringDistribution().getRejectCount());

        // Assert frequencies lists
        // "Java" appears in both resumes, so its frequency count should be 2
        assertTrue(dashboard.getSkillStats().getTopSkills().stream()
                .anyMatch(m -> "Java".equals(m.get("name")) && (int) m.get("count") == 2));

        // Assert charts payloads
        assertNotNull(dashboard.getCharts());
        assertTrue(dashboard.getCharts().containsKey("atsDistributionBar"));
        assertTrue(dashboard.getCharts().containsKey("verdictPie"));
        assertTrue(dashboard.getCharts().containsKey("readinessRadar"));
        assertTrue(dashboard.getCharts().containsKey("scoreAtsVsReadinessLine"));
        assertTrue(dashboard.getCharts().containsKey("experienceVsAtsScatter"));

        assertEquals("AI Trend assessment summary text", dashboard.getTrends().getRecruiterTrendSummary());
    }

    @Test
    void testGenerateDashboardWithEmptyFiles() {
        AnalyticsDashboardDTO dashboard = analyticsService.generateDashboard(new MultipartFile[]{}, "jdDesc");
        assertNotNull(dashboard);
        assertEquals(0, dashboard.getCandidateStats().getTotalCandidates());
        assertTrue(dashboard.getCharts().isEmpty());
    }
}
