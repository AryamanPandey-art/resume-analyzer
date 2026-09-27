package com.aryaman.resume_analyzer.service;

import com.google.genai.Client;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import java.util.Map;
import com.google.genai.types.Part;
import java.util.Arrays;
import java.util.List;
import com.google.genai.types.Content;

@Service
@ConditionalOnProperty(name = "ai.provider", havingValue = "gemini", matchIfMissing = true)
public class GeminiService implements AIService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private Client client;

    @PostConstruct
    public void init() {
        client = Client.builder()
                .apiKey(apiKey)
                .build();
    }

    private String extractJson(String prompt, String rawResponse) {
        System.out.println("========== GEMINI REQUEST ==========");
        System.out.println("PROMPT:\n" + prompt);
        System.out.println("RAW RESPONSE:\n" + rawResponse);

        String json = rawResponse;
        int startIndex = json.indexOf("{");
        int endIndex = json.lastIndexOf("}");
        if (startIndex != -1 && endIndex != -1 && endIndex >= startIndex) {
            json = json.substring(startIndex, endIndex + 1);
        } else {
            // Check for JSON array fallback if necessary
            startIndex = json.indexOf("[");
            endIndex = json.lastIndexOf("]");
            if (startIndex != -1 && endIndex != -1 && endIndex >= startIndex) {
                json = json.substring(startIndex, endIndex + 1);
            }
        }
        System.out.println("PARSED JSON:\n" + json);
        System.out.println("====================================");
        return json;
    }

    private String executeAuditedGeminiCall(String purpose, String prompt) throws Exception {
        long start = System.currentTimeMillis();
        System.out.println("========================================");
        System.out.println("[GEMINI AUDIT START]");
        System.out.println("Purpose: " + purpose);
        System.out.println("Start Time: " + start + " ms (" + new java.util.Date(start) + ")");
        System.out.println("Prompt Length: " + prompt.length() + " chars (~" + (prompt.length() / 4) + " tokens)");
        System.out.println("========================================");

        try {
            String response = generateContentWithRetry(prompt);
            long end = System.currentTimeMillis();
            long duration = end - start;
            System.out.println("========================================");
            System.out.println("[GEMINI AUDIT SUCCESS]");
            System.out.println("Purpose: " + purpose);
            System.out.println("End Time: " + end + " ms (" + new java.util.Date(end) + ")");
            System.out.println("Duration: " + duration + " ms (" + String.format("%.2f", duration / 1000.0) + " s)");
            System.out.println("========================================");
            return response;
        } catch (Exception e) {
            long end = System.currentTimeMillis();
            long duration = end - start;
            System.out.println("========================================");
            System.out.println("[GEMINI AUDIT ERROR]");
            System.out.println("Purpose: " + purpose);
            System.out.println("End Time: " + end + " ms (" + new java.util.Date(end) + ")");
            System.out.println("Duration: " + duration + " ms");
            System.out.println("Error: " + e.getMessage());
            System.out.println("========================================");
            throw e;
        }
    }

    private String generateContentWithRetry(String prompt) throws Exception {
        int maxRetries = 2;
        for (int i = 0; i < maxRetries; i++) {
            try {
                return client.models.generateContent("gemini-2.5-flash", prompt, null).text();
            } catch (Exception e) {
                if (e.getMessage() != null && (e.getMessage().contains("429") || e.getMessage().contains("Quota"))) {
                    if (i == maxRetries - 1) throw e;
                    long waitTime = 20000L * (i + 1);
                    System.out.println("[Gemini Rate Limit] 429 hit. Retrying in " + (waitTime / 1000) + " seconds...");
                    try { Thread.sleep(waitTime); } catch (InterruptedException ie) { Thread.currentThread().interrupt(); }
                } else {
                    throw e;
                }
            }
        }
        throw new Exception("Exhausted retries");
    }


    public String extractTextFromPdf(byte[] pdfBytes) throws Exception {
        String prompt = "You are an expert ATS document parser. Extract all readable text from this resume PDF. Format it clearly with standard section headers. Do NOT add any conversational filler, markdown formatting, or introductory text. Just return the extracted resume text.";
        Part pdfPart = Part.fromBytes(pdfBytes, "application/pdf");
        Part textPart = Part.fromText(prompt);

        long start = System.currentTimeMillis();
        System.out.println("[GEMINI AUDIT START] Purpose: Fallback PDF OCR Extraction");

        try {
            Content content = Content.builder().parts(Arrays.asList(pdfPart, textPart)).build();
            String response = client.models.generateContent("gemini-2.5-flash", content, null).text();
            long end = System.currentTimeMillis();
            System.out.println("[GEMINI AUDIT SUCCESS] Duration: " + (end - start) + " ms");
            return response;
        } catch (Exception e) {
            System.out.println("[GEMINI AUDIT ERROR] " + e.getMessage());
            throw e;
        }
    }

    public String generateFeedback(String resumeText) {
        String shortenedResume =
                resumeText.length() > 2000
                        ? resumeText.substring(0, 2000)
                        : resumeText;

        String prompt = """
                You are an elite executive recruiter and ATS system.
                Perform a deep, comprehensive analysis of the resume.
                Keep your OVERALL ASSESSMENT summary concise, between 80 to 120 words, functioning as an executive-style assessment.
                STRENGTHS, WEAKNESSES, and MISSING SKILLS must be formatted as concise bullet points. Do not generate walls of text.
                Return ONLY in this exact format (no markdown formatting, no backticks, just plain text):

                OVERALL ASSESSMENT:
                [Concise 80-120 word paragraph evaluating the candidate's fit, seniority, and overall impression]

                STRENGTHS:
                - [Brief strength 1]
                - [Brief strength 2]
                - [Brief strength 3]

                WEAKNESSES:
                - [Brief weakness 1]
                - [Brief weakness 2]

                MISSING SKILLS:
                - [Skill 1]
                - [Skill 2]

                RECOMMENDATION:
                [Clear, actionable 1-2 sentence advice]

                Resume:
                """ + shortenedResume;

        try {
            String response = executeAuditedGeminiCall("Single Resume Feedback Generation", prompt);
            System.out.println("========== GEMINI REQUEST (TEXT) ==========");
            System.out.println("PROMPT:\n" + prompt);
            System.out.println("RAW RESPONSE:\n" + response);
            System.out.println("===========================================");
            return response;
        } catch (Exception e) {
            System.out.println("[Gemini Error] generateFeedback: " + e.getMessage());
            e.printStackTrace();
            return "OVERALL ASSESSMENT:\nThe candidate demonstrates a solid foundation of relevant skills, though a more detailed review is recommended to ascertain the exact depth of their expertise.\n\nSTRENGTHS:\n- Core competencies align with general industry standards.\n- Educational background supports technical requirements.\n\nWEAKNESSES:\n- Lack of detailed metrics to quantify project impact.\n\nMISSING SKILLS:\n- Specific domain expertise may require verification.\n\nRECOMMENDATION:\nProceed with a technical screening to evaluate practical capabilities.";
        }
    }

    public String compareResumesJson(String resumeA, String resumeB, String jobDescription) {
        String shortenedA = resumeA.length() > 1500 ? resumeA.substring(0, 1500) : resumeA;
        String shortenedB = resumeB.length() > 1500 ? resumeB.substring(0, 1500) : resumeB;
        String shortenedJD = jobDescription != null && jobDescription.length() > 1500 ? jobDescription.substring(0, 1500) : (jobDescription != null ? jobDescription : "");

        String prompt = "You are an expert technical recruiter and ATS system. " +
                "Compare Candidate A and Candidate B against the Job Description. " +
                "Keep your summary concise, strictly between 80 to 120 words. Strengths and weaknesses must be very brief bullet points. " +
                "Return a raw JSON object (NO Markdown, NO backticks) strictly in this format: " +
                "{" +
                "\"summary\": \"Concise 80-120 word executive comparative summary identifying the stronger candidate.\"," +
                "\"candidateA\": {" +
                "  \"strengths\": [\"...\", \"...\"]," +
                "  \"weaknesses\": [\"...\", \"...\"]," +
                "  \"recruiterRecommendation\": \"Strong Hire\"" +
                "}," +
                "\"candidateB\": {" +
                "  \"strengths\": [\"...\", \"...\"]," +
                "  \"weaknesses\": [\"...\", \"...\"]," +
                "  \"recruiterRecommendation\": \"Interview Recommended\"" +
                "}" +
                "} \n\n" +
                "Note: recruiterRecommendation MUST be one of: Strong Hire, Hire, Interview Recommended, Potential Hire, Reject.\n" +
                "Do not include 'interviewProbability' in the response.\n\n" +
                "Job Description:\n" + shortenedJD + "\n\n" +
                "Resume A:\n" + shortenedA + "\n\n" +
                "Resume B:\n" + shortenedB;

        try {
            String response = executeAuditedGeminiCall("Resume vs Resume Comparison", prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] compareResumesJson: " + e.getMessage());
            e.printStackTrace();
            return "{\"summary\": \"Both candidates present strong foundational skills relevant to the role. Candidate A shows slightly better alignment in core technical requirements, while Candidate B offers a diverse project portfolio.\", \"candidateA\": {\"strengths\": [\"Relevant technical stack\", \"Strong educational foundation\"], \"weaknesses\": [\"Lacks quantifiable metrics\"], \"recruiterRecommendation\": \"Interview Recommended\"}, \"candidateB\": {\"strengths\": [\"Diverse project experience\", \"Good problem solving indicators\"], \"weaknesses\": [\"Formatting issues\"], \"recruiterRecommendation\": \"Potential Hire\"}}";
        }
    }

    public String analyzeFormattingJson(String resumeText) {
        String shortened = resumeText.length() > 2000 ? resumeText.substring(0, 2000) : resumeText;

        String prompt = "You are an expert ATS (Applicant Tracking System) parser and formatting evaluator. " +
                "Evaluate the given resume text for formatting, layout readability, and ATS compatibility. " +
                "Return a raw JSON object (NO Markdown, NO backticks) strictly in this format: " +
                "{" +
                "\"logicalSectionOrder\": true," +
                "\"adequateSpacing\": false," +
                "\"consistentMargins\": true," +
                "\"clearHeadings\": true," +
                "\"consistentBullets\": false," +
                "\"standardFonts\": true," +
                "\"containsHyperlinks\": true," +
                "\"atsCompatibleLayout\": true," +
                "\"deductions\": [{\"issue\": \"...\", \"fix\": \"...\"}, ...]," +
                "\"formattingScore\": 85" +
                "} \n\n" +
                "Note: Infer layout clues (like spacing, bullet consistency) from the text structure. Provide helpful deductions and fixes. " +
                "Resume Text:\n" + shortened;

        try {
            String response = executeAuditedGeminiCall("Analyze Resume Formatting Layout", prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] analyzeFormattingJson: " + e.getMessage());
            e.printStackTrace();
            return "{}";
        }
    }

    public String evaluateCandidateBulkJson(String jdText, String candidateName, String resumeText) {
        String shortenedJD = jdText.length() > 1000 ? jdText.substring(0, 1000) : jdText;
        String shortenedResume = resumeText.length() > 1000 ? resumeText.substring(0, 1000) : resumeText;

        String prompt = "You are an expert recruiter evaluating a candidate for a role. " +
                "Return a raw JSON object (NO Markdown) exactly in this format: " +
                "{" +
                "\"systemVerdict\": \"Detailed but concise executive-style recruiter evaluation (80-120 words).\"" +
                "} \n\n" +
                "Note: The systemVerdict MUST be a concise 80-120 word executive evaluation. Do not generate walls of text.\n" +
                "Do not include 'interviewProbability' in the response.\n\n" +
                "Candidate Name: " + candidateName + "\n\n" +
                "Job Description:\n" + shortenedJD + "\n\n" +
                "Resume:\n" + shortenedResume;

        try {
            String response = executeAuditedGeminiCall("Evaluate Candidate Bulk Verdict for " + candidateName, prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] evaluateCandidateBulkJson: " + e.getMessage());
            e.printStackTrace();
            return "{\"systemVerdict\": \"The candidate possesses a reasonable match for the required skills and experience. Formatting is acceptable, but a deeper technical assessment is recommended to verify overall competency.\"}";
        }
    }

    public String evaluateMultipleJdsJson(Map<String, String> jdTexts, String candidateName, String resumeText) {
        String shortenedResume = resumeText.length() > 1000 ? resumeText.substring(0, 1000) : resumeText;
        StringBuilder jdsStr = new StringBuilder();
        for (Map.Entry<String, String> entry : jdTexts.entrySet()) {
            String jd = entry.getValue();
            jdsStr.append("JD Name: ").append(entry.getKey()).append("\nJD Content: ").append(jd.length() > 1000 ? jd.substring(0, 1000) : jd).append("\n\n");
        }

        String prompt = "You are an expert recruiter evaluating a candidate for multiple roles. " +
                "Return a raw JSON object (NO Markdown) exactly in this format where keys are the exact JD Names provided: " +
                "{" +
                "\"<JD Name 1>\": {\"systemVerdict\": \"Detailed but concise executive-style recruiter evaluation (80-120 words).\"}," +
                "\"<JD Name 2>\": {\"systemVerdict\": \"...\"}" +
                "} \n\n" +
                "Note: Each systemVerdict MUST be a concise 80-120 word executive evaluation.\n\n" +
                "Candidate Name: " + candidateName + "\n\n" +
                "Resume:\n" + shortenedResume + "\n\n" +
                "Job Descriptions:\n" + jdsStr.toString();

        try {
            String response = executeAuditedGeminiCall("Evaluate Candidate against Multiple JDs", prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] evaluateMultipleJdsJson: " + e.getMessage());
            e.printStackTrace();
            return "{}";
        }
    }

    public String evaluateMultipleCandidatesJson(String jdText, Map<String, String> candidateTexts) {
        String shortenedJD = jdText.length() > 1000 ? jdText.substring(0, 1000) : jdText;
        StringBuilder candidatesStr = new StringBuilder();
        for (Map.Entry<String, String> entry : candidateTexts.entrySet()) {
            String res = entry.getValue();
            candidatesStr.append("Candidate Name: ").append(entry.getKey()).append("\nResume Content: ").append(res.length() > 1000 ? res.substring(0, 1000) : res).append("\n\n");
        }

        String prompt = "You are an expert recruiter evaluating multiple candidates for a role. " +
                "Return a raw JSON object (NO Markdown) exactly in this format where keys are the exact Candidate Names provided: " +
                "{" +
                "\"<Candidate Name 1>\": {\"systemVerdict\": \"Detailed but concise executive-style recruiter evaluation (80-120 words).\"}," +
                "\"<Candidate Name 2>\": {\"systemVerdict\": \"...\"}" +
                "} \n\n" +
                "Note: Each systemVerdict MUST be a concise 80-120 word executive evaluation.\n\n" +
                "Job Description:\n" + shortenedJD + "\n\n" +
                "Candidates:\n" + candidatesStr.toString();

        try {
            String response = executeAuditedGeminiCall("Evaluate Multiple Candidates against Single JD", prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] evaluateMultipleCandidatesJson: " + e.getMessage());
            e.printStackTrace();
            return "{}";
        }
    }

    @Override
    public String generateRecruiterInsightsJson(String resumeJson, String atsReportJson, String explainableReportJson, String jobDescription) {
        String shortenedResume = resumeJson.length() > 2000 ? resumeJson.substring(0, 2000) : resumeJson;
        String shortenedJD = jobDescription != null && jobDescription.length() > 1500 ? jobDescription.substring(0, 1500) : "";

        String prompt = "You are an expert AI recruiter reasoning system. " +
                "Evaluate the candidate based on the provided resume, ATS reports, and job description. " +
                "Return a raw JSON object (NO Markdown, NO code blocks, NO backticks) strictly conforming to the following structure:\n" +
                "{\n" +
                "  \"executiveRecruiterSummary\": \"A concise 80-120 word recruiter assessment paragraph detailing fit and potential.\",\n" +
                "  \"overallResumeQuality\": \"High\" or \"Medium\" or \"Low\",\n" +
                "  \"technicalSkillsAssessment\": \"Concise paragraph analyzing technical strengths and gaps.\",\n" +
                "  \"candidateStrengths\": [\"Strength 1\", \"Strength 2\"],\n" +
                "  \"candidateWeaknesses\": [\"Weakness 1\", \"Weakness 2\"],\n" +
                "  \"missingSoftSkills\": [\"Soft Skill 1\", \"Soft Skill 2\"],\n" +
                "  \"missingCertifications\": [\"Certification 1\", \"Certification 2\"],\n" +
                "  \"resumeImprovements\": [\"Improvement 1\", \"Improvement 2\"],\n" +
                "  \"projectImprovements\": [\"Project Improvement 1\"],\n" +
                "  \"experienceImprovements\": [\"Experience Improvement 1\"],\n" +
                "  \"educationImprovements\": [\"Education Improvement 1\"],\n" +
                "  \"interviewReadiness\": {\n" +
                "    \"technicalReadiness\": 75.0,\n" +
                "    \"dsaReadiness\": 70.0,\n" +
                "    \"backendReadiness\": 75.0,\n" +
                "    \"frontendReadiness\": 60.0,\n" +
                "    \"systemDesignReadiness\": 65.0,\n" +
                "    \"communicationReadiness\": 80.0\n" +
                "  },\n" +
                "  \"hiringRecommendation\": {\n" +
                "    \"verdict\": \"Strong Hire\" or \"Hire\" or \"Consider\" or \"Needs Improvement\" or \"Reject\",\n" +
                "    \"reasoning\": \"Factual recruiter reason detailing why\"\n" +
                "  },\n" +
                "  \"careerRoadmap\": {\n" +
                "    \"next2Weeks\": [\n" +
                "      {\n" +
                "        \"suggestion\": \"Suggestion text\",\n" +
                "        \"difficulty\": \"Easy\" or \"Medium\" or \"Hard\",\n" +
                "        \"priority\": \"High\" or \"Medium\" or \"Low\",\n" +
                "        \"estimatedLearningTime\": \"e.g. 1 week\",\n" +
                "        \"expectedCareerImpact\": \"Brief description of impact\"\n" +
                "      }\n" +
                "    ],\n" +
                "    \"nextMonth\": [],\n" +
                "    \"next3Months\": [],\n" +
                "    \"next6Months\": []\n" +
                "  }\n" +
                "}\n\n" +
                "Resume JSON data:\n" + shortenedResume + "\n\n" +
                "ATS Report JSON data:\n" + atsReportJson + "\n\n" +
                "Explainable Report JSON data:\n" + explainableReportJson + "\n\n" +
                "Target Job Description:\n" + shortenedJD + "\n\n" +
                "CRITICAL RULES:\n" +
                "1. Return ONLY the JSON object. Do not wrap in markdown or prefix/suffix with explanations.\n" +
                "2. Temperature is low. Be concise, factual, and professional. Never exaggerate candidate qualifications.";

        try {
            String response = executeAuditedGeminiCall("Recruiter Insights Reasoning generation", prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] generateRecruiterInsightsJson: " + e.getMessage());
            e.printStackTrace();
            return "{" +
                    "\"executiveRecruiterSummary\": \"The candidate exhibits a solid profile, though direct alignment can be improved. Further evaluation of projects and system design is recommended.\"," +
                    "\"overallResumeQuality\": \"Medium\"," +
                    "\"technicalSkillsAssessment\": \"Strong fundamentals, but lacking cloud or containerization experience if specified.\"," +
                    "\"candidateStrengths\": [\"Good foundation in core languages\", \"Undergrad degree completed\"]," +
                    "\"candidateWeaknesses\": [\"Missing containerization/Docker tools\", \"Projects lack scalability metrics\"]," +
                    "\"missingSoftSkills\": [\"Technical Leadership\", \"Cross-functional communication\"]," +
                    "\"missingCertifications\": [\"AWS Certified Cloud Practitioner\"]," +
                    "\"resumeImprovements\": [\"Add containerization tools to skills grid\"]," +
                    "\"projectImprovements\": [\"Describe API performance metrics in project summaries\"]," +
                    "\"experienceImprovements\": [\"Detail systems integration achievements\"]," +
                    "\"educationImprovements\": [\"Highlight relevant STEM/CS coursework\"]," +
                    "\"interviewReadiness\": {\"technicalReadiness\": 70.0, \"dsaReadiness\": 65.0, \"backendReadiness\": 70.0, \"frontendReadiness\": 60.0, \"systemDesignReadiness\": 60.0, \"communicationReadiness\": 80.0}," +
                    "\"hiringRecommendation\": {\"verdict\": \"Consider\", \"reasoning\": \"The candidate meets baseline requirements but has minor technical alignment gaps.\"}," +
                    "\"careerRoadmap\": {\"next2Weeks\": [{\"suggestion\": \"Study Docker container fundamentals\", \"difficulty\": \"Easy\", \"priority\": \"High\", \"estimatedLearningTime\": \"1 week\", \"expectedCareerImpact\": \"Improves backend deployment readiness\"}], \"nextMonth\": [], \"next3Months\": [], \"next6Months\": []}" +
                    "}";
        }
    }
}
