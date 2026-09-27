package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.*;
import java.util.stream.Collectors;

@Component
public class SkillsScorer implements ATSScorer {

    @Value("${ats.weights.skills:30}")
    private double weight = 30.0;

    private static final Map<String, Double> GENERAL_SKILLS_DATABASE = new LinkedHashMap<>();
    static {
        GENERAL_SKILLS_DATABASE.put("Java", 8.0);
        GENERAL_SKILLS_DATABASE.put("Python", 8.0);
        GENERAL_SKILLS_DATABASE.put("C++", 7.0);
        GENERAL_SKILLS_DATABASE.put("SQL", 8.0);
        GENERAL_SKILLS_DATABASE.put("Spring Boot", 10.0);
        GENERAL_SKILLS_DATABASE.put("React", 9.0);
        GENERAL_SKILLS_DATABASE.put("Docker", 9.0);
        GENERAL_SKILLS_DATABASE.put("AWS", 10.0);
        GENERAL_SKILLS_DATABASE.put("Kubernetes", 10.0);
        GENERAL_SKILLS_DATABASE.put("Git", 5.0);
        GENERAL_SKILLS_DATABASE.put("JavaScript", 6.0);
        GENERAL_SKILLS_DATABASE.put("TypeScript", 7.0);
        GENERAL_SKILLS_DATABASE.put("PostgreSQL", 8.0);
        GENERAL_SKILLS_DATABASE.put("MongoDB", 7.0);
        GENERAL_SKILLS_DATABASE.put("Microservices", 10.0);
        GENERAL_SKILLS_DATABASE.put("REST API", 8.0);
    }

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        List<String> resumeSkills = resume.getSkills() != null && resume.getSkills().getValue() != null
                ? resume.getSkills().getValue()
                : new ArrayList<>();

        List<String> targetSkills = new ArrayList<>();
        if (jobDescription != null && !jobDescription.trim().isEmpty()) {
            String lowerJd = jobDescription.toLowerCase();
            for (String dbSkill : GENERAL_SKILLS_DATABASE.keySet()) {
                if (lowerJd.contains(dbSkill.toLowerCase())) {
                    targetSkills.add(dbSkill);
                }
            }
        }

        // If no skills detected in job description or JD is empty, use a standard base set
        if (targetSkills.isEmpty()) {
            targetSkills.addAll(Arrays.asList("Java", "Spring Boot", "SQL", "Docker", "Git", "REST API"));
        }

        double totalMatchedWeight = 0;
        double totalTargetWeight = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        Set<String> resumeSkillsSet = resumeSkills.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        for (String targetSkill : targetSkills) {
            double skillWeight = GENERAL_SKILLS_DATABASE.getOrDefault(targetSkill, 5.0);
            totalTargetWeight += skillWeight;

            if (resumeSkillsSet.contains(targetSkill.toLowerCase())) {
                totalMatchedWeight += skillWeight;
                positiveReasons.add("+" + (int) skillWeight + " " + targetSkill + ": Matched required skill");
            } else {
                negativeReasons.add("-" + (int) skillWeight + " Missing " + targetSkill + ": Requisite skill not found");
            }
        }

        double score = totalTargetWeight == 0 ? 0 : (totalMatchedWeight / totalTargetWeight) * 100;

        return ScoreResult.builder()
                .score(score)
                .maxScore(100.0)
                .weight(weight)
                .positiveReasons(positiveReasons)
                .negativeReasons(negativeReasons)
                .build();
    }
}
