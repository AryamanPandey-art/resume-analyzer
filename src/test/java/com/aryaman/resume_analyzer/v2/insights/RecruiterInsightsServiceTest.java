package com.aryaman.resume_analyzer.v2.insights;

import com.aryaman.resume_analyzer.service.AIService;
import com.aryaman.resume_analyzer.v2.ats.*;
import com.aryaman.resume_analyzer.v2.dto.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

class RecruiterInsightsServiceTest {

    private ATSAggregator atsAggregator;
    private ExplanationService explanationService;
    private RecommendationEngine recommendationEngine;
    private CareerRoadmapService careerRoadmapService;
    private HiringRecommendationService hiringRecommendationService;
    private AIService aiService;

    private RecruiterInsightsService recruiterInsightsService;

    @BeforeEach
    void setUp() {
        // We'll instantiate real/mock services to make a highly thorough hybrid unit test
        // 1. Instantiating real scorers for the aggregator
        SkillsScorer skillsScorer = new SkillsScorer();
        ExperienceScorer experienceScorer = new ExperienceScorer();
        EducationScorer educationScorer = new EducationScorer();
        ProjectScorer projectScorer = new ProjectScorer();
        FormattingScorer formattingScorer = new FormattingScorer();
        KeywordDensityScorer keywordDensityScorer = new KeywordDensityScorer();
        ActionVerbScorer actionVerbScorer = new ActionVerbScorer();
        CompletenessScorer completenessScorer = new CompletenessScorer();
        atsAggregator = new ATSAggregator(
                skillsScorer,
                experienceScorer,
                educationScorer,
                projectScorer,
                formattingScorer,
                keywordDensityScorer,
                actionVerbScorer,
                completenessScorer
        );
        explanationService = new ExplanationService();
        recommendationEngine = new RecommendationEngine();
        careerRoadmapService = new CareerRoadmapService();
        hiringRecommendationService = new HiringRecommendationService();
        aiService = Mockito.mock(AIService.class);

        recruiterInsightsService = new RecruiterInsightsService(
                atsAggregator,
                explanationService,
                recommendationEngine,
                careerRoadmapService,
                hiringRecommendationService,
                aiService
        );
    }

    @Test
    void testRecruiterInsightsGenerationAndSimulationPipeline() {
        // Construct mock parsed structured DTO
        StructuredResumeDTO resume = StructuredResumeDTO.builder()
                .name(new FieldConfidenceDTO<>("Jane Doe", 0.99, "REGEX"))
                .email(new FieldConfidenceDTO<>("jane@example.com", 0.99, "REGEX"))
                .phone(new FieldConfidenceDTO<>("+1-123-456-7890", 0.99, "REGEX"))
                .location(new FieldConfidenceDTO<>("Mountain View, CA", 0.99, "REGEX"))
                .linkedin(new FieldConfidenceDTO<>("https://linkedin.com/in/janedoe", 0.99, "REGEX"))
                .github(new FieldConfidenceDTO<>("https://github.com/janedoe", 0.99, "REGEX"))
                .portfolio(new FieldConfidenceDTO<>("https://janedoe.com", 0.99, "REGEX"))
                .summary(new FieldConfidenceDTO<>("Experienced software engineer with deep Java background.", 0.99, "REGEX"))
                .skills(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Java", "SQL", "Git")), 0.9, "HEURISTICS"))
                .experience(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Software Engineer Intern at Google")), 0.9, "HEURISTICS"))
                .projects(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Built REST API for user manager")), 0.9, "HEURISTICS"))
                .education(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Bachelor of Science in Computer Science at Stanford, GPA 3.9")), 0.99, "REGEX"))
                .certifications(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("AWS Certified Developer")), 0.99, "REGEX"))
                .achievements(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Hackathon winner")), 0.99, "REGEX"))
                .languages(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("English")), 0.99, "REGEX"))
                .build();

        String jobDescription = "We are seeking a Senior Java developer with SQL, Docker, and AWS knowledge.";

        // Mock the AI json output for recruiter insights
        String aiResponseJson = "{\n" +
                "  \"executiveRecruiterSummary\": \"Fabulous candidate with strong backend coding alignment.\",\n" +
                "  \"overallResumeQuality\": \"High\",\n" +
                "  \"technicalSkillsAssessment\": \"Deep Java skills, lacking AWS container deployment experience.\",\n" +
                "  \"candidateStrengths\": [\"Google experience\", \"Strong core Java background\"],\n" +
                "  \"candidateWeaknesses\": [\"Missing AWS production credentials\"],\n" +
                "  \"missingSoftSkills\": [\"Technical Leadership\"],\n" +
                "  \"missingCertifications\": [\"AWS Certified Solutions Architect\"],\n" +
                "  \"resumeImprovements\": [\"Add AWS Cloud metrics\"],\n" +
                "  \"projectImprovements\": [\"Detail scaling indicators in Google REST API project\"],\n" +
                "  \"experienceImprovements\": [\"Include numbers for system uptime optimization\"],\n" +
                "  \"educationImprovements\": [\"Mention software engineering courses explicitly\"],\n" +
                "  \"interviewReadiness\": {\n" +
                "    \"technicalReadiness\": 80.0,\n" +
                "    \"dsaReadiness\": 75.0,\n" +
                "    \"backendReadiness\": 85.0,\n" +
                "    \"frontendReadiness\": 50.0,\n" +
                "    \"systemDesignReadiness\": 70.0,\n" +
                "    \"communicationReadiness\": 90.0\n" +
                "  },\n" +
                "  \"hiringRecommendation\": {\n" +
                "    \"verdict\": \"Strong Hire\",\n" +
                "    \"reasoning\": \"Highly recommended due to Google engineering internship background.\"\n" +
                "  },\n" +
                "  \"careerRoadmap\": {\n" +
                "    \"next2Weeks\": [\n" +
                "      {\n" +
                "        \"suggestion\": \"Learn Docker basics\",\n" +
                "        \"difficulty\": \"Easy\",\n" +
                "        \"priority\": \"High\",\n" +
                "        \"estimatedLearningTime\": \"1 week\",\n" +
                "        \"expectedCareerImpact\": \"Solves modern container deployment requirements\"\n" +
                "      }\n" +
                "    ],\n" +
                "    \"nextMonth\": [],\n" +
                "    \"next3Months\": [],\n" +
                "    \"next6Months\": []\n" +
                "  }\n" +
                "}";

        when(aiService.generateRecruiterInsightsJson(anyString(), anyString(), anyString(), anyString()))
                .thenReturn(aiResponseJson);

        // Act
        RecruiterInsightsDTO insights = recruiterInsightsService.generateInsights(resume, jobDescription);

        // Assert DTO contents
        assertNotNull(insights);
        assertEquals("Fabulous candidate with strong backend coding alignment.", insights.getExecutiveRecruiterSummary());
        assertEquals("High", insights.getOverallResumeQuality());
        assertTrue(insights.getCandidateStrengths().contains("Google experience"));
        assertTrue(insights.getCandidateWeaknesses().contains("Missing AWS production credentials"));

        // Assert deterministic check calculations
        // Skills matched vs checklist: Missing Docker and AWS since they are in Jd but not in Jane's resume
        assertTrue(insights.getMissingSkills().contains("Docker"));
        assertTrue(insights.getMissingSkills().contains("AWS"));
        assertFalse(insights.getMissingSkills().contains("Java")); // Jane already has Java

        // Assert simulation outputs
        assertNotNull(insights.getAtsImprovementSimulator());
        assertTrue(insights.getAtsImprovementSimulator().containsKey("Current ATS"));
        assertTrue(insights.getAtsImprovementSimulator().containsKey("If candidate adds Docker"));
        assertTrue(insights.getAtsImprovementSimulator().containsKey("If candidate adds AWS"));

        // Assert mathematical average check for overall readiness score
        // Average: (80 + 75 + 85 + 50 + 70 + 90) / 6 = 75.0
        assertEquals(75.0, insights.getInterviewReadiness().getOverallInterviewReadinessScore());

        // Assert simulated gains mappings inside roadmap suggestions
        ImprovementSuggestionDTO roadmapSuggestion = insights.getCareerRoadmap().getNext2Weeks().get(0);
        assertEquals("Learn Docker basics", roadmapSuggestion.getSuggestion());
        // Since it matched "Docker", it should map the calculated Docker simulator gain
        double dockerGain = insights.getAtsImprovementSimulator().get("If candidate adds Docker") - insights.getAtsImprovementSimulator().get("Current ATS");
        assertEquals(Math.round(dockerGain * 10.0) / 10.0, roadmapSuggestion.getEstimatedAtsGain());

        // Assert hiring recommendation & safe guards
        assertEquals("Strong Hire", insights.getHiringRecommendation().getVerdict());
    }

    @Test
    void testRecruiterInsightsWithNullResume() {
        assertNull(recruiterInsightsService.generateInsights(null, "jobDesc"));
    }
}
