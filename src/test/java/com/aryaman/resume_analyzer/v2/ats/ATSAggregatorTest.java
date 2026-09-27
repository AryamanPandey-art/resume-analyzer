package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class ATSAggregatorTest {

    private SkillsScorer skillsScorer;
    private ExperienceScorer experienceScorer;
    private EducationScorer educationScorer;
    private ProjectScorer projectScorer;
    private FormattingScorer formattingScorer;
    private KeywordDensityScorer keywordDensityScorer;
    private ActionVerbScorer actionVerbScorer;
    private CompletenessScorer completenessScorer;
    private ATSAggregator aggregator;

    @BeforeEach
    void setUp() {
        skillsScorer = new SkillsScorer();
        experienceScorer = new ExperienceScorer();
        educationScorer = new EducationScorer();
        projectScorer = new ProjectScorer();
        formattingScorer = new FormattingScorer();
        keywordDensityScorer = new KeywordDensityScorer();
        actionVerbScorer = new ActionVerbScorer();
        completenessScorer = new CompletenessScorer();

        aggregator = new ATSAggregator(
                skillsScorer,
                experienceScorer,
                educationScorer,
                projectScorer,
                formattingScorer,
                keywordDensityScorer,
                actionVerbScorer,
                completenessScorer
        );
    }

    @Test
    void testScorersAndAggregatorWithFullResume() {
        StructuredResumeDTO resume = StructuredResumeDTO.builder()
                .name(new FieldConfidenceDTO<>("Jane Doe", 0.95, "HEURISTIC"))
                .email(new FieldConfidenceDTO<>("jane.doe@email.com", 0.99, "REGEX"))
                .phone(new FieldConfidenceDTO<>("+15550199", 0.95, "REGEX"))
                .location(new FieldConfidenceDTO<>("New York, NY", 0.85, "REGEX"))
                .linkedin(new FieldConfidenceDTO<>("https://linkedin.com/in/janedoe", 0.99, "REGEX"))
                .github(new FieldConfidenceDTO<>("https://github.com/janedoe", 0.99, "REGEX"))
                .portfolio(new FieldConfidenceDTO<>("https://janedoe.dev", 0.85, "REGEX"))
                .summary(new FieldConfidenceDTO<>("Experienced Senior Software Engineer specializing in backend APIs.", 0.90, "SECTION_BOUNDED"))
                .skills(new FieldConfidenceDTO<>(Arrays.asList("Java", "Spring Boot", "SQL", "Docker", "AWS", "Git", "REST API"), 0.90, "SECTION_BOUNDED"))
                .projects(new FieldConfidenceDTO<>(Arrays.asList("E-Commerce Microservices project", "Telemetry database dashboard built with Python"), 0.85, "SECTION_BOUNDED"))
                .experience(new FieldConfidenceDTO<>(Arrays.asList("Senior Developer at Tech Co (2020-Present)", "Software Engineer at Startup (2018-2020)"), 0.85, "SECTION_BOUNDED"))
                .education(new FieldConfidenceDTO<>(Arrays.asList("Bachelor in Computer Science, NYU, GPA: 3.8"), 0.85, "SECTION_BOUNDED"))
                .certifications(new FieldConfidenceDTO<>(Arrays.asList("AWS Certified Developer"), 0.85, "SECTION_BOUNDED"))
                .achievements(new FieldConfidenceDTO<>(Arrays.asList("Hackathon winner"), 0.85, "SECTION_BOUNDED"))
                .languages(new FieldConfidenceDTO<>(Arrays.asList("English", "French"), 0.85, "SECTION_BOUNDED"))
                .build();

        String jobDescription = "We are looking for a Senior Java Developer with Spring Boot, SQL, and AWS experience.";

        // 1. Test SkillsScorer
        ScoreResult skillsResult = skillsScorer.score(resume, jobDescription);
        assertTrue(skillsResult.getScore() > 50.0);
        assertEquals(30.0, skillsResult.getWeight());
        assertFalse(skillsResult.getPositiveReasons().isEmpty());

        // 2. Test ExperienceScorer
        ScoreResult expResult = experienceScorer.score(resume, jobDescription);
        assertTrue(expResult.getScore() > 0.0);
        assertEquals(20.0, expResult.getWeight());

        // 3. Test EducationScorer
        ScoreResult eduResult = educationScorer.score(resume, jobDescription);
        assertEquals(90.0, eduResult.getScore()); // 50 (Bachelor) + 20 (CS Major) + 20 (High GPA)
        assertEquals(10.0, eduResult.getWeight());

        // 4. Test ProjectScorer
        ScoreResult projResult = projectScorer.score(resume, jobDescription);
        assertTrue(projResult.getScore() > 0.0);

        // 5. Test FormattingScorer
        ScoreResult formatResult = formattingScorer.score(resume, jobDescription);
        assertEquals(100.0, formatResult.getScore()); // all contacts, standard sections, professional links

        // 6. Test KeywordDensityScorer
        ScoreResult densityResult = keywordDensityScorer.score(resume, jobDescription);
        assertTrue(densityResult.getScore() > 0.0);

        // 7. Test ActionVerbScorer
        ScoreResult verbResult = actionVerbScorer.score(resume, jobDescription);
        assertTrue(verbResult.getScore() >= 0.0);

        // 8. Test CompletenessScorer
        ScoreResult completenessResult = completenessScorer.score(resume, jobDescription);
        assertEquals(100.0, completenessResult.getScore()); // All 15 fields filled

        // 9. Test ATSAggregator
        ATSReport report = aggregator.generateReport(resume, jobDescription);
        assertNotNull(report);
        assertEquals("Jane Doe", report.getCandidateName());
        assertTrue(report.getFinalScore() > 50.0);
        assertNotNull(report.getBreakdown());
    }

    @Test
    void testScorersWithEmptyResume() {
        StructuredResumeDTO resume = StructuredResumeDTO.builder()
                .name(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .email(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .phone(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .location(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .linkedin(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .github(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .portfolio(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .summary(new FieldConfidenceDTO<>("", 0.0, "NONE"))
                .skills(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .projects(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .experience(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .education(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .certifications(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .achievements(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .languages(new FieldConfidenceDTO<>(Collections.emptyList(), 0.0, "NONE"))
                .build();

        String jobDescription = "";

        ScoreResult expResult = experienceScorer.score(resume, jobDescription);
        assertEquals(0.0, expResult.getScore());
        assertFalse(expResult.getNegativeReasons().isEmpty());

        ATSReport report = aggregator.generateReport(resume, jobDescription);
        assertEquals(0.0, report.getFinalScore());
        assertEquals("Needs Improvement", report.getStrength());
    }
}
