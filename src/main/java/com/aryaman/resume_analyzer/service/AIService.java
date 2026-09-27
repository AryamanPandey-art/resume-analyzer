package com.aryaman.resume_analyzer.service;

import java.util.Map;

public interface AIService {
    String extractTextFromPdf(byte[] pdfBytes) throws Exception;
    String generateFeedback(String resumeText);
    String compareResumesJson(String resumeA, String resumeB, String jobDescription);
    String analyzeFormattingJson(String resumeText);
    String evaluateCandidateBulkJson(String jdText, String candidateName, String resumeText);
    String evaluateMultipleJdsJson(Map<String, String> jdTexts, String candidateName, String resumeText);
    String evaluateMultipleCandidatesJson(String jdText, Map<String, String> candidateTexts);
    String generateRecruiterInsightsJson(String resumeJson, String atsReportJson, String explainableReportJson, String jobDescription);
}
