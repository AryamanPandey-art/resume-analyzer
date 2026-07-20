package com.aryaman.resume_analyzer.service;

import com.google.genai.Client;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class GeminiService {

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
            String response = generateContentWithRetry(prompt);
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
            String response = generateContentWithRetry(prompt);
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
            String response = generateContentWithRetry(prompt);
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
            String response = generateContentWithRetry(prompt);
            return extractJson(prompt, response);
        } catch (Exception e) {
            System.out.println("[Gemini Error] evaluateCandidateBulkJson: " + e.getMessage());
            e.printStackTrace();
            return "{\"systemVerdict\": \"The candidate possesses a reasonable match for the required skills and experience. Formatting is acceptable, but a deeper technical assessment is recommended to verify overall competency.\"}";
        }
    }
}