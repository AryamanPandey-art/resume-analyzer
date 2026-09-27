package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.ArrayList;
import java.util.List;

@Component
public class EducationScorer implements ATSScorer {

    @Value("${ats.weights.education:10}")
    private double weight = 10.0;

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        List<String> eduLines = resume.getEducation() != null && resume.getEducation().getValue() != null
                ? resume.getEducation().getValue()
                : new ArrayList<>();

        double score = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        if (eduLines.isEmpty()) {
            negativeReasons.add("-20 Missing Education: Resume lacks educational details");
            return ScoreResult.builder()
                    .score(0.0)
                    .maxScore(100.0)
                    .weight(weight)
                    .positiveReasons(positiveReasons)
                    .negativeReasons(negativeReasons)
                    .build();
        }

        boolean hasDegree = false;
        boolean hasMasterOrPhd = false;
        boolean hasHighGpa = false;
        boolean hasCS = false;

        for (String line : eduLines) {
            String lower = line.toLowerCase();
            if (lower.contains("bachelor") || lower.contains("b.s") || lower.contains("bs")
                    || lower.contains("btech") || lower.contains("b.tech") || lower.contains("degree")) {
                hasDegree = true;
            }
            if (lower.contains("master") || lower.contains("m.s") || lower.contains("ms")
                    || lower.contains("mtech") || lower.contains("m.tech") || lower.contains("phd") || lower.contains("ph.d")) {
                hasDegree = true;
                hasMasterOrPhd = true;
            }
            if (lower.contains("computer science") || lower.contains("cs") || lower.contains("software engineering")
                    || lower.contains("information technology") || lower.contains("it")) {
                hasCS = true;
            }
            // Simple check for GPA >= 3.5
            if (lower.contains("gpa") || lower.contains("cgpa")) {
                if (lower.contains("3.5") || lower.contains("3.6") || lower.contains("3.7")
                        || lower.contains("3.8") || lower.contains("3.9") || lower.contains("4.0")
                        || lower.contains("9.") || lower.contains("8.")) {
                    hasHighGpa = true;
                }
            }
        }

        // Degree score
        if (hasMasterOrPhd) {
            score += 60;
            positiveReasons.add("+60 Post-Graduate Degree: Identified Master's or PhD degree");
        } else if (hasDegree) {
            score += 50;
            positiveReasons.add("+50 Under-Graduate Degree: Identified Bachelor's degree");
        } else {
            score += 30;
            positiveReasons.add("+30 Education Detail: Listed university history");
            negativeReasons.add("-20 Missing Standard Degree: Degree nomenclature not identified");
        }

        // Domain score
        if (hasCS) {
            score += 20;
            positiveReasons.add("+20 STEM/CS Field: Degree major is in Computer Science/Engineering");
        } else {
            negativeReasons.add("-10 Missing Major: CS major not explicitly detected in education");
        }

        // Performance GPA score
        if (hasHighGpa) {
            score += 20;
            positiveReasons.add("+20 High GPA/Performance: Detected high GPA/Academic honors");
        } else {
            negativeReasons.add("-10 Missing Academic Metrics: GPA or honors classification not listed/below 3.5");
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
