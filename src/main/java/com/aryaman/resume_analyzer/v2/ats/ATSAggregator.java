package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ATSBreakdown;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

@Component
public class ATSAggregator {

    private final SkillsScorer skillsScorer;
    private final ExperienceScorer experienceScorer;
    private final EducationScorer educationScorer;
    private final ProjectScorer projectScorer;
    private final FormattingScorer formattingScorer;
    private final KeywordDensityScorer keywordDensityScorer;
    private final ActionVerbScorer actionVerbScorer;
    private final CompletenessScorer completenessScorer;

    public ATSAggregator(
            SkillsScorer skillsScorer,
            ExperienceScorer experienceScorer,
            EducationScorer educationScorer,
            ProjectScorer projectScorer,
            FormattingScorer formattingScorer,
            KeywordDensityScorer keywordDensityScorer,
            ActionVerbScorer actionVerbScorer,
            CompletenessScorer completenessScorer) {

        this.skillsScorer = skillsScorer;
        this.experienceScorer = experienceScorer;
        this.educationScorer = educationScorer;
        this.projectScorer = projectScorer;
        this.formattingScorer = formattingScorer;
        this.keywordDensityScorer = keywordDensityScorer;
        this.actionVerbScorer = actionVerbScorer;
        this.completenessScorer = completenessScorer;
    }

    public ATSReport generateReport(StructuredResumeDTO resume, String jobDescription) {
        ScoreResult skillsRes = skillsScorer.score(resume, jobDescription);
        ScoreResult expRes = experienceScorer.score(resume, jobDescription);
        ScoreResult eduRes = educationScorer.score(resume, jobDescription);
        ScoreResult projRes = projectScorer.score(resume, jobDescription);
        ScoreResult formatRes = formattingScorer.score(resume, jobDescription);
        ScoreResult densityRes = keywordDensityScorer.score(resume, jobDescription);
        ScoreResult verbRes = actionVerbScorer.score(resume, jobDescription);
        ScoreResult completenessRes = completenessScorer.score(resume, jobDescription);

        // Calculate mathematically weighted score
        double weightedSum = (skillsRes.getScore() * skillsRes.getWeight()) +
                             (expRes.getScore() * expRes.getWeight()) +
                             (eduRes.getScore() * eduRes.getWeight()) +
                             (projRes.getScore() * projRes.getWeight()) +
                             (formatRes.getScore() * formatRes.getWeight()) +
                             (densityRes.getScore() * densityRes.getWeight()) +
                             (verbRes.getScore() * verbRes.getWeight()) +
                             (completenessRes.getScore() * completenessRes.getWeight());

        double totalWeight = skillsRes.getWeight() + expRes.getWeight() + eduRes.getWeight() +
                             projRes.getWeight() + formatRes.getWeight() + densityRes.getWeight() +
                             verbRes.getWeight() + completenessRes.getWeight();

        double finalScore = totalWeight == 0 ? 0.0 : (weightedSum / totalWeight);

        ATSBreakdown breakdown = ATSBreakdown.builder()
                .skillsScore(skillsRes)
                .experienceScore(expRes)
                .educationScore(eduRes)
                .projectScore(projRes)
                .formattingScore(formatRes)
                .keywordDensityScore(densityRes)
                .actionVerbScore(verbRes)
                .completenessScore(completenessRes)
                .build();

        String name = resume.getName() != null && resume.getName().getValue() != null
                ? resume.getName().getValue()
                : "Candidate";

        String strength;
        if (finalScore >= 85) {
            strength = "Excellent";
        } else if (finalScore >= 70) {
            strength = "Good";
        } else if (finalScore >= 50) {
            strength = "Average";
        } else {
            strength = "Needs Improvement";
        }

        return ATSReport.builder()
                .candidateName(name)
                .finalScore(finalScore)
                .strength(strength)
                .breakdown(breakdown)
                .build();
    }
}
