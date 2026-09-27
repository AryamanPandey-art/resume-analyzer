package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.*;

@Component
public class KeywordDensityScorer implements ATSScorer {

    @Value("${ats.weights.keywordDensity:5}")
    private double weight = 5.0;

    private static final List<String> DEFAULT_KEYWORDS = Arrays.asList(
            "software", "engineer", "developer", "backend", "frontend", "full stack", "cloud",
            "system", "design", "agile", "architecture", "data", "testing", "ci/cd"
    );

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        List<String> targetKeywords = new ArrayList<>();
        if (jobDescription != null && !jobDescription.trim().isEmpty()) {
            // Tokenize job description, filter out short words, and pick unique nouns/terms
            String[] tokens = jobDescription.toLowerCase().split("[^a-zA-Z0-9+#]+");
            Set<String> uniqueTokens = new HashSet<>(Arrays.asList(tokens));
            for (String token : uniqueTokens) {
                if (token.length() > 3 && !token.equals("this") && !token.equals("with")
                        && !token.equals("that") && !token.equals("from") && !token.equals("have")) {
                    targetKeywords.add(token);
                }
            }
        }

        if (targetKeywords.isEmpty()) {
            targetKeywords.addAll(DEFAULT_KEYWORDS);
        }

        // Build a giant string representation of the resume
        StringBuilder resumeText = new StringBuilder();
        if (resume.getSummary() != null && resume.getSummary().getValue() != null) {
            resumeText.append(resume.getSummary().getValue()).append(" ");
        }
        if (resume.getSkills() != null && resume.getSkills().getValue() != null) {
            resumeText.append(String.join(" ", resume.getSkills().getValue())).append(" ");
        }
        if (resume.getExperience() != null && resume.getExperience().getValue() != null) {
            resumeText.append(String.join(" ", resume.getExperience().getValue())).append(" ");
        }
        if (resume.getProjects() != null && resume.getProjects().getValue() != null) {
            resumeText.append(String.join(" ", resume.getProjects().getValue())).append(" ");
        }

        String lowerResume = resumeText.toString().toLowerCase();
        int matchedCount = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        // Score based on ratio of matched keywords to target keywords
        // Let's cap matching to a max of 20 target keywords to avoid skewing
        List<String> evaluatedKeywords = targetKeywords.subList(0, Math.min(targetKeywords.size(), 20));
        for (String kw : evaluatedKeywords) {
            if (lowerResume.contains(kw.toLowerCase())) {
                matchedCount++;
                positiveReasons.add("+5 Keyword Match: '" + kw + "' found in resume content");
            } else {
                negativeReasons.add("-2 Keyword Missing: '" + kw + "' not found in resume content");
            }
        }

        double score = evaluatedKeywords.isEmpty() ? 0 : ((double) matchedCount / evaluatedKeywords.size()) * 100;

        return ScoreResult.builder()
                .score(score)
                .maxScore(100.0)
                .weight(weight)
                .positiveReasons(positiveReasons)
                .negativeReasons(negativeReasons)
                .build();
    }
}
