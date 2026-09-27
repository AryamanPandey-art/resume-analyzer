package com.aryaman.resume_analyzer.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.aryaman.resume_analyzer.dto.ExtractedPdf;

@Service
public class PdfService {

    private static final Logger logger = LoggerFactory.getLogger(PdfService.class);

    @Autowired
    private AIService aiService;

    public String extractText(MultipartFile file) throws Exception {
        return extractData(file).getText();
    }

    public ExtractedPdf extractData(MultipartFile file) throws Exception {
        logger.info("Starting PDF extraction...");
        logger.info("Uploaded filename: {}", file.getOriginalFilename());
        logger.info("MIME type: {}", file.getContentType());
        logger.info("File size (bytes): {}", file.getSize());

        byte[] fileBytes = file.getBytes();
        logger.info("Bytes read from MultipartFile: {}", fileBytes.length);

        if (fileBytes.length == 0) {
            logger.error("Error: The uploaded file is empty (0 bytes).");
            throw new IllegalArgumentException("Empty file uploaded");
        }

        try (PDDocument document = Loader.loadPDF(fileBytes)) {
            int pageCount = document.getNumberOfPages();
            logger.info("PDF page count: {}", pageCount);

            PDFTextStripper pdfStripper = new PDFTextStripper();
            pdfStripper.setSortByPosition(true);

            String text = pdfStripper.getText(document);

            logger.info("Extracted text character count: {}", text.length());

            if (text.trim().length() < 50) {
                logger.warn("PDFBox extracted less than 50 characters. Falling back to OCR via AI Service...");
                try {
                    text = aiService.extractTextFromPdf(fileBytes);
                    logger.info("AI OCR extraction character count: {}", text.length());
                } catch (Exception aiEx) {
                    logger.error("AI OCR fallback failed: ", aiEx);
                }
            }

            String[] words = text.trim().split("\\s+");
            logger.info("Extracted text word count: {}", words.length);

            String textSnippet = text.length() > 500 ? text.substring(0, 500) : text;
            logger.info("First 500 characters of extracted text: \n[{}]", textSnippet);

            return ExtractedPdf.builder()
                    .text(text)
                    .pageCount(pageCount)
                    .build();
        } catch (Exception e) {
            logger.error("Exception occurred during PDF extraction: ", e);
            throw e;
        }
    }
}
