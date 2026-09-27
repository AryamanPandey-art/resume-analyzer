package com.aryaman.resume_analyzer.controller;

import com.aryaman.resume_analyzer.dto.ATSResponseDTO;
import com.aryaman.resume_analyzer.service.PdfService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;

import java.io.File;
import java.nio.file.Files;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class ResumeUploadEndpointTest {

    @Autowired
    private ResumeController resumeController;

    @Autowired
    private PdfService pdfService;

    @Test
    public void testAryamanResumeUploadFlow() throws Exception {
        File file = new File("/Users/Yurirain/Downloads/Aryaman_Demo_Resume.pdf");
        assertTrue(file.exists(), "Aryaman_Demo_Resume.pdf must exist");

        byte[] content = Files.readAllBytes(file.toPath());
        MockMultipartFile multipartFile = new MockMultipartFile(
                "file",
                "Aryaman_Demo_Resume.pdf",
                "application/pdf",
                content
        );

        ATSResponseDTO response = resumeController.uploadResume(multipartFile);
        assertNotNull(response);
        assertNotNull(response.getResumeText());
        assertTrue(response.getResumeText().length() > 500, "Resume text length should be > 500 chars, got: " + response.getResumeText().length());
        assertTrue(response.getWordCount() > 100, "Word count should be > 100, got: " + response.getWordCount());
        assertFalse(response.getSkills().isEmpty(), "Skills should not be empty");
        assertFalse(response.getDetectedSections().isEmpty(), "Detected sections should not be empty");
        assertTrue(response.getAtsScore() > 0, "ATS score should be > 0, got: " + response.getAtsScore());

        System.out.println("=== UPLOAD TEST RESULTS ===");
        System.out.println("Extracted chars: " + response.getResumeText().length());
        System.out.println("Word count: " + response.getWordCount());
        System.out.println("ATS Score: " + response.getAtsScore());
        System.out.println("Skills: " + response.getSkills());
        System.out.println("Sections: " + response.getDetectedSections());
    }
}
