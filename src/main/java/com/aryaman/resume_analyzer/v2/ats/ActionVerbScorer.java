package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.*;

@Component
public class ActionVerbScorer implements ATSScorer {

    @Value("${ats.weights.actionVerbs:5}")
    private double weight = 5.0;

    private static final Set<String> ACTION_VERBS = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
    static {
        ACTION_VERBS.addAll(Arrays.asList(
                "led", "developed", "designed", "built", "architected", "implemented", "optimized",
                "created", "managed", "improved", "directed", "formulated", "established", "engineered",
                "authored", "automated", "redesigned", "pioneered", "coordinated", "leveraged"
        ));
    }

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        StringBuilder resumeText = new StringBuilder();
        if (resume.getSummary() != null && resume.getSummary().getValue() != null) {
            resumeText.append(resume.getSummary().getValue()).append(" ");
        }
        if (resume.getExperience() != null && resume.getExperience().getValue() != null) {
            resumeText.append(String.join(" ", resume.getExperience().getValue())).append(" ");
        }
        if (resume.getProjects() != null && resume.getProjects().getValue() != null) {
            resumeText.append(String.join(" ", resume.getProjects().getValue())).append(" ");
        }

        String lowerResume = resumeText.toString().toLowerCase();
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();
        int matchedCount = 0;

        for (String verb : ACTION_VERBS) {
            // Check for full word match to prevent partial matching (e.g. "led" matching "scheduled")
            if (lowerResume.matches(".*\\b" + verb + "\\b.*")) {
                matchedCount++;
                positiveReasons.add("+10 Action Verb: Used impact word '" + verb + "'");
            }
        }

        // 10 points per matched action verb, capped at 100
        double score = Math.min(matchedCount * 10, 100.0);

        if (score < 40) {
            negativeReasons.add("-20 Weak Action Verbs: Resume style is passive, use more impact words like Led, Built, or Optimized");
        } else if (score < 80) {
            negativeReasons.add("-10 Moderate Action Verbs: Consider replacing generic verbs (e.g. helped, worked) with active synonyms");
        }

        return ScoreResult.builder()
                .score(score)
                .maxScore(100.0)
                .weight(weight)
                .positiveReasons(positiveReasons)
                .negativeReasons(negativeReasons)
                .build();
    }
}
