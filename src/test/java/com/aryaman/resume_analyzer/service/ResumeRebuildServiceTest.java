package com.aryaman.resume_analyzer.service;

import com.aryaman.resume_analyzer.dto.ResumeRebuildRequestDTO;
import com.aryaman.resume_analyzer.dto.ResumeRebuildResponseDTO;
import com.aryaman.resume_analyzer.v2.parser.StructuredResumeParser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.*;

public class ResumeRebuildServiceTest {

    private ResumeService resumeService;
    private StructuredResumeParser structuredResumeParser;
    private ResumeRebuildService rebuildService;

    @BeforeEach
    void setUp() {
        AIService mockAiService = Mockito.mock(AIService.class);
        resumeService = new ResumeService(mockAiService);
        structuredResumeParser = new StructuredResumeParser();
        FactIntegrityValidator factIntegrityValidator = new FactIntegrityValidator();
        rebuildService = new ResumeRebuildService(resumeService, structuredResumeParser, factIntegrityValidator);
    }

    @Test
    void testRebuildResumePreservesTemplateAndImprovesScore() {
        String sampleResume = """
                JOHN DOE
                john.doe@email.com | +1 555-0199 | San Francisco, CA
                linkedin.com/in/johndoe | github.com/johndoe

                EDUCATION
                Bachelor of Science in Computer Science, State University, 2024. CGPA: 3.8

                SKILLS
                Java, SQL, Git

                EXPERIENCE
                Software Engineer Intern - Acme Corp
                • Worked on backend services and wrote SQL queries.
                • Assisted team with bug fixing and testing.

                PROJECTS
                Task Manager App
                • Built web application with Java and MySQL.
                """;

        String sampleJd = """
                Looking for a Software Engineer skilled in Java, Spring Boot, React, Docker, SQL, and REST API.
                Must have experience designing scalable architectures and writing unit tests.
                """;

        ResumeRebuildRequestDTO request = ResumeRebuildRequestDTO.builder()
                .resumeText(sampleResume)
                .jobDescription(sampleJd)
                .originalAtsScore(55)
                .templatePreference("preserve")
                .build();

        ResumeRebuildResponseDTO response = rebuildService.rebuildResume(request);

        assertNotNull(response);
        assertNotNull(response.getImprovedResumeText());
        assertTrue(response.getGeneratedAtsScore() >= response.getOriginalAtsScore(), "Generated ATS score should be >= original");
        assertTrue(response.getScoreDelta() >= 0);
        assertTrue(response.isImproved());

        // Verify template diagnostics
        assertNotNull(response.getTemplateDiagnostics());
        assertEquals("preserve", response.getTemplateDiagnostics().getActiveTemplate());

        // Verify improvements made
        assertFalse(response.getImprovementsMade().isEmpty());

        // Verify keywords and sections in improved text
        String improvedText = response.getImprovedResumeText();
        assertTrue(improvedText.contains("Spring Boot") || improvedText.contains("Docker") || improvedText.contains("REST API"), "Should inject target skills");
        assertTrue(improvedText.contains("PROFESSIONAL SUMMARY") || improvedText.contains("SUMMARY"));
        assertTrue(improvedText.contains("EXPERIENCE"));
        assertTrue(improvedText.contains("PROJECTS"));
    }

    @Test
    void testRebuildResumeAtsOptimizedMode() {
        String sampleResume = """
                JANE ROE
                jane.roe@email.com | 555-123-4567 | New York, NY
                linkedin.com/in/janeroe | github.com/janeroe

                Skills: Python, Machine Learning, Git
                Experience: Developer at Alpha Corp. Worked on ML models.
                Education: BS Computer Science, 2023, CGPA 3.9
                """;

        ResumeRebuildRequestDTO request = ResumeRebuildRequestDTO.builder()
                .resumeText(sampleResume)
                .jobDescription("Seeking Python developer with AWS, Docker, REST API, MySQL")
                .templatePreference("ats-optimized")
                .build();

        ResumeRebuildResponseDTO response = rebuildService.rebuildResume(request);

        assertNotNull(response);
        assertEquals("ats-optimized", response.getTemplateDiagnostics().getActiveTemplate());
        assertTrue(response.getGeneratedAtsScore() > 40);
        assertTrue(response.getImprovedResumeText().contains("TECHNICAL SKILLS"));
        assertTrue(response.getImprovedResumeText().contains("PROFESSIONAL EXPERIENCE"));
    }
}
