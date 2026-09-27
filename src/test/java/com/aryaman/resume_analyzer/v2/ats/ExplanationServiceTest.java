package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ATSBreakdown;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import com.aryaman.resume_analyzer.v2.dto.ExplainableATSReport;
import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class ExplanationServiceTest {

    private ExplanationService explanationService;

    @BeforeEach
    void setUp() {
        explanationService = new ExplanationService();
    }

    @Test
    void testExplanationServiceWithSampleReport() {
        // Mock a ScoreResult for Skills (weight: 30)
        // Score: 80% (24 / 30) -> which maps to result.score: 80, weight: 30
        ScoreResult skillsScore = ScoreResult.builder()
                .score(80.0)
                .maxScore(100.0)
                .weight(30.0)
                .positiveReasons(Arrays.asList("+10 Java: Found in skills", "+10 Spring Boot: Found in skills"))
                .negativeReasons(Arrays.asList("-5 Missing Docker: Technology not found"))
                .build();

        // Mock ScoreResult for Experience (weight: 20)
        ScoreResult expScore = ScoreResult.builder()
                .score(70.0)
                .maxScore(100.0)
                .weight(20.0)
                .positiveReasons(Arrays.asList("+15 Depth: Over 3 years experience"))
                .negativeReasons(Arrays.asList("-10 Missing Senior Experience: No leadership keywords"))
                .build();

        ATSBreakdown breakdown = ATSBreakdown.builder()
                .skillsScore(skillsScore)
                .experienceScore(expScore)
                .educationScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(10.0).build())
                .projectScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(15.0).build())
                .formattingScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(10.0).build())
                .keywordDensityScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(5.0).build())
                .actionVerbScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(5.0).build())
                .completenessScore(ScoreResult.builder().score(100.0).maxScore(100.0).weight(5.0).build())
                .build();

        ATSReport report = ATSReport.builder()
                .candidateName("John Doe")
                .finalScore(88.0)
                .strength("Excellent")
                .breakdown(breakdown)
                .build();

        ExplainableATSReport explainableReport = explanationService.explain(report);

        assertNotNull(explainableReport);
        assertEquals("John Doe", explainableReport.getCandidateName());
        assertEquals(88.0, explainableReport.getFinalScore());
        assertEquals("Excellent", explainableReport.getStrength());

        // Verify categories list contains populated records
        assertNotNull(explainableReport.getCategories());
        assertTrue(explainableReport.getCategories().containsKey("Skills"));
        assertTrue(explainableReport.getCategories().containsKey("Experience"));

        // Verify suggestion extraction & impact mathematics
        // Skills weight = 30.0, AWS/Docker deduction = -5.0. Impact = (5/100)*30 = 1.5.
        assertFalse(explainableReport.getTopImprovements().isEmpty());
        assertTrue(explainableReport.getTopImprovements().stream()
                .anyMatch(s -> s.getSuggestion().contains("Docker") && s.getEstimatedAtsGain() == 1.5));

        // Verify summary contains candidate details
        assertTrue(explainableReport.getOverallRecruiterSummary().contains("John Doe"));
        assertTrue(explainableReport.getOverallRecruiterSummary().contains("88.0"));
    }

    @Test
    void testExplanationServiceWithNullReport() {
        assertNull(explanationService.explain(null));
    }
}
