package com.aryaman.resume_analyzer.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.aryaman.resume_analyzer.dto.ExtractedPdf;

@Service
public class PdfService {

    public String extractText(MultipartFile file) throws Exception {
        return extractData(file).getText();
    }

    public ExtractedPdf extractData(MultipartFile file) throws Exception {
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper pdfStripper = new PDFTextStripper();
            
            String text = pdfStripper.getText(document);
            int pageCount = document.getNumberOfPages();
            
            return ExtractedPdf.builder()
                    .text(text)
                    .pageCount(pageCount)
                    .build();
        }
        
    }
}