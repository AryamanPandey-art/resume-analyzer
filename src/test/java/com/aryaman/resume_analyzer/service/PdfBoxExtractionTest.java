package com.aryaman.resume_analyzer.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.junit.jupiter.api.Test;

import java.io.File;
import java.nio.file.Files;
import java.util.List;

public class PdfBoxExtractionTest {

    @Test
    public void testMultiplePdfs() throws Exception {
        List<String> paths = List.of(
            "/Users/Yurirain/Downloads/Aryaman_Demo_Resume.pdf",
            "/Users/Yurirain/Downloads/resume-analyzer/sample data/resumes/Resume (7).pdf",
            "/Users/Yurirain/Downloads/resume-analyzer/sample data/resumes/Maitri_Tyagi_Resume_Crowded.pdf",
            "/Users/Yurirain/Downloads/resume-analyzer/sample data/resumes/Vedaang_Pratap_Singh_Resume.pdf",
            "/Users/Yurirain/Downloads/resume-analyzer/dummy.pdf",
            "/Users/Yurirain/Downloads/resume-analyzer/test.pdf"
        );

        for (String p : paths) {
            File f = new File(p);
            if (!f.exists()) {
                System.out.println("Path does not exist: " + p);
                continue;
            }
            byte[] bytes = Files.readAllBytes(f.toPath());
            try (PDDocument doc = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setSortByPosition(true);
                String text = stripper.getText(doc);
                if (f.getName().contains("Maitri")) {
                    System.out.println("FULL TEXT FOR MAITRI:\n" + text + "\n=================");
                }
            } catch (Exception e) {
                System.out.println("Error reading " + f.getName() + ": " + e.getMessage());
            }
        }
    }
}
