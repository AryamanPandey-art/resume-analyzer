package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.ArrayList;
import java.util.List;

@Component
public class ExperienceScorer implements ATSScorer {

    @Value("${ats.weights.experience:20}")
    private double weight = 20.0;

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        List<String> expLines = resume.getExperience() != null && resume.getExperience().getValue() != null
                ? resume.getExperience().getValue()
                : new ArrayList<>();

        double score = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        if (expLines.isEmpty()) {
            negativeReasons.add("-20 No Professional Experience: Resume lacks structured work history");
            return ScoreResult.builder()
                    .score(0.0)
                    .maxScore(100.0)
                    .weight(weight)
                    .positiveReasons(positiveReasons)
                    .negativeReasons(negativeReasons)
                    .build();
        }

        // Base points for having experience items (up to 60 points)
        int itemsCount = expLines.size();
        double itemPoints = Math.min(itemsCount * 15, 60);
        score += itemPoints;
        positiveReasons.add("+" + (int) itemPoints + " Work Experience Depth: Identified " + itemsCount + " experience segments");

        // Heuristics for seniority or leadership roles (up to 40 points)
        boolean hasLeadership = false;
        boolean hasTechFocus = false;

        for (String line : expLines) {
            String lower = line.toLowerCase();
            if (lower.contains("senior") || lower.contains("lead") || lower.contains("architect") || lower.contains("manager")) {
                hasLeadership = true;
            }
            if (lower.contains("developer") || lower.contains("engineer") || lower.contains("programmer") || lower.contains("analyst")) {
                hasTechFocus = true;
            }
        }

        if (hasLeadership) {
            score += 20;
            positiveReasons.add("+20 Leadership/Senior Role: Work experience indicates leadership or senior role responsibilities");
        } else {
            negativeReasons.add("-10 Missing Senior Experience: No senior-level title keywords matched in experience");
        }

        if (hasTechFocus) {
            score += 20;
            positiveReasons.add("+20 Core Role Alignment: Work history aligns with software engineer/technical titles");
        } else {
            negativeReasons.add("-10 Title Relevancy: Titles in experience did not match core developer keyword patterns");
        }

        score = Math.min(score, 100.0);

        return ScoreResult.builder()
                .score(score)
                .maxScore(100.0)
                .weight(weight)
                .positiveReasons(positiveReasons)
                .negativeReasons(negativeReasons)
                .build();
    }
}
