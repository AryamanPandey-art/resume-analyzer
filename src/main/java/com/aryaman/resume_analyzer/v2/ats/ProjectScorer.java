package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.ArrayList;
import java.util.List;

@Component
public class ProjectScorer implements ATSScorer {

    @Value("${ats.weights.projects:15}")
    private double weight = 15.0;

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        List<String> projects = resume.getProjects() != null && resume.getProjects().getValue() != null
                ? resume.getProjects().getValue()
                : new ArrayList<>();

        double score = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        if (projects.isEmpty()) {
            negativeReasons.add("-20 No Projects Listed: Resume lacks project portfolio section");
            return ScoreResult.builder()
                    .score(0.0)
                    .maxScore(100.0)
                    .weight(weight)
                    .positiveReasons(positiveReasons)
                    .negativeReasons(negativeReasons)
                    .build();
        }

        int count = projects.size();
        // Give 25 points per project line up to 75 points
        double basePoints = Math.min(count * 25, 75);
        score += basePoints;
        positiveReasons.add("+" + (int) basePoints + " Portfolio Size: Listed " + count + " project entries");

        // Heuristics for advanced project terms: API, Cloud, Web, Database, ML, Neural, Deep Learning
        boolean hasComplexProjects = false;
        boolean hasTechStackMention = false;

        for (String proj : projects) {
            String lower = proj.toLowerCase();
            if (lower.contains("api") || lower.contains("microservices") || lower.contains("cloud")
                    || lower.contains("database") || lower.contains("ml") || lower.contains("neural")
                    || lower.contains("full stack") || lower.contains("distributed")) {
                hasComplexProjects = true;
            }
            if (lower.contains("using") || lower.contains("tech:") || lower.contains("stack:")
                    || lower.contains("with") || lower.contains("built on")) {
                hasTechStackMention = true;
            }
        }

        if (hasComplexProjects) {
            score += 15;
            positiveReasons.add("+15 Project Complexity: Project description includes modern system/architecture keywords");
        } else {
            negativeReasons.add("-10 Basic Project Scope: Projects lack keywords like distributed, microservices, or APIs");
        }

        if (hasTechStackMention) {
            score += 10;
            positiveReasons.add("+10 Technical Stack: Explicitly details technologies used inside project summaries");
        } else {
            negativeReasons.add("-10 Missing Technology Context: Technology keywords/stacks not explicitly defined in projects");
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
