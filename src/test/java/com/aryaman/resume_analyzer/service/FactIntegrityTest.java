package com.aryaman.resume_analyzer.service;

import com.aryaman.resume_analyzer.dto.ResumeRebuildRequestDTO;
import com.aryaman.resume_analyzer.dto.ResumeRebuildResponseDTO;
import com.aryaman.resume_analyzer.v2.parser.StructuredResumeParser;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

import java.io.File;
import java.nio.file.Files;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

public class FactIntegrityTest {

    private ResumeService resumeService;
    private StructuredResumeParser structuredResumeParser;
    private FactIntegrityValidator factIntegrityValidator;
    private ResumeRebuildService rebuildService;

    @BeforeEach
    public void setUp() {
        AIService mockAiService = org.mockito.Mockito.mock(AIService.class);
        resumeService = new ResumeService(mockAiService);
        structuredResumeParser = new StructuredResumeParser();
        factIntegrityValidator = new FactIntegrityValidator();
        rebuildService = new ResumeRebuildService(resumeService, structuredResumeParser, factIntegrityValidator);
    }

    private String loadPdfText(String relativePath) throws Exception {
        File file = new File(relativePath);
        assertTrue(file.exists(), "Sample resume file must exist: " + relativePath);
        byte[] bytes = Files.readAllBytes(file.toPath());
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(doc);
        }
    }

    @Test
    public void testMaitriResumeFactIntegrity() throws Exception {
        String sourceText = loadPdfText("sample data/resumes/Maitri_Tyagi_Resume_Crowded.pdf");
        assertNotNull(sourceText);
        assertTrue(sourceText.contains("Maitri Tyagi"));

        ResumeRebuildRequestDTO request = ResumeRebuildRequestDTO.builder()
                .resumeText(sourceText)
                .jobDescription("Seeking Software Engineer Intern with expertise in Java, Spring Boot, React, SQL, and REST APIs.")
                .templatePreference("preserve")
                .originalAtsScore(75)
                .build();

        ResumeRebuildResponseDTO response = rebuildService.rebuildResume(request);
        assertNotNull(response);

        String generatedText = response.getImprovedResumeText();
        assertNotNull(generatedText);

        // 1. No hallucinated metrics
        assertFalse(generatedText.contains("28%"), "Must not contain hallucinated '28%' metric");
        assertFalse(generatedText.contains("32%"), "Must not contain hallucinated '32%' metric");
        assertFalse(generatedText.contains("38%"), "Must not contain hallucinated '38%' metric");

        // 2. No hallucinated employers
        assertFalse(generatedText.contains("Engineering Organization"), "Must not invent 'Engineering Organization' employer");
        assertFalse(generatedText.contains("Tech Solutions Inc."), "Must not invent 'Tech Solutions Inc.' employer");

        // 3. No date changes
        assertFalse(generatedText.contains("2023 - Present"), "Must not invent '2023 - Present' dates for intern");

        // 4. No contact changes
        assertTrue(generatedText.contains("maitrityagi71@gmail.com"), "Must preserve exact email");
        assertTrue(generatedText.contains("+91-9258680635") || generatedText.contains("9258680635"), "Must preserve exact phone number");
        assertTrue(generatedText.contains("github.com/maitrityagi03"), "Must preserve GitHub URL");
        assertTrue(generatedText.contains("linkedin.com/in/maitri-tyagi-111394324"), "Must preserve LinkedIn URL");

        // 5. No project duplication & 6. No lost projects
        assertTrue(generatedText.contains("PeerSwap"), "Must preserve PeerSwap project");
        assertTrue(generatedText.contains("Campus Placement"), "Must preserve Campus Placement project");
        assertTrue(generatedText.contains("Interactive DSA Algorithm Visualizer"), "Must preserve DSA Visualizer project");

        // 7. No malformed URLs
        assertFalse(generatedText.contains("https://B.Tech"), "Must not corrupt B.Tech into malformed URL");
        assertFalse(generatedText.contains("http://B.Tech"), "Must not corrupt B.Tech into malformed URL");

        // 8. No repeated bullet suffixes
        int countEfficiency = (generatedText.length() - generatedText.replace("operational efficiency", "").length()) / "operational efficiency".length();
        assertEquals(0, countEfficiency, "Must have zero repeated operational efficiency suffixes");

        // 9. Fact integrity validation pass
        FactIntegrityValidator.FactValidationResult val = factIntegrityValidator.validate(
                sourceText,
                structuredResumeParser.parse(sourceText),
                generatedText,
                request.getJobDescription()
        );
        assertTrue(val.isValid(), "Fact integrity validator must pass: " + String.join("; ", val.getViolations()));

        // 10. Generated text extraction validation (PDF Box read simulation)
        assertTrue(generatedText.contains("Maitri Tyagi".toUpperCase()));
        assertTrue(generatedText.contains("EDUCATION"));
        assertTrue(generatedText.contains("B.Tech CSE"));
    }

    @Test
    public void testAryamanResumeFactIntegrity() throws Exception {
        File f = new File("/Users/Yurirain/Downloads/Aryaman_Demo_Resume.pdf");
        if (!f.exists()) return;

        String sourceText = loadPdfText("/Users/Yurirain/Downloads/Aryaman_Demo_Resume.pdf");
        ResumeRebuildRequestDTO request = ResumeRebuildRequestDTO.builder()
                .resumeText(sourceText)
                .jobDescription("Java Backend Developer position.")
                .templatePreference("ats-optimized")
                .originalAtsScore(82)
                .build();

        ResumeRebuildResponseDTO response = rebuildService.rebuildResume(request);
        assertNotNull(response);

        String gen = response.getImprovedResumeText();
        assertFalse(gen.contains("https://B.Tech"));
        assertFalse(gen.contains("Engineering Organization"));

        FactIntegrityValidator.FactValidationResult val = factIntegrityValidator.validate(
                sourceText,
                structuredResumeParser.parse(sourceText),
                gen,
                request.getJobDescription()
        );
        assertTrue(val.isValid(), "Aryaman resume rebuild must pass fact validation");
    }
}
