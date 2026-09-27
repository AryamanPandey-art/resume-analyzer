package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.ArrayList;
import java.util.List;

@Component
public class CompletenessScorer implements ATSScorer {

    @Value("${ats.weights.completeness:5}")
    private double weight = 5.0;

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        int totalFields = 15;
        int nonNullFields = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        if (hasValue(resume.getName())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Candidate Name"); }
        else { negativeReasons.add("-7 Missing Field: Candidate Name is empty"); }

        if (hasValue(resume.getEmail())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Email Address"); }
        else { negativeReasons.add("-7 Missing Field: Email Address is empty"); }

        if (hasValue(resume.getPhone())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Phone Number"); }
        else { negativeReasons.add("-7 Missing Field: Phone Number is empty"); }

        if (hasValue(resume.getLocation())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Location Info"); }
        else { negativeReasons.add("-7 Missing Field: Location Info is empty"); }

        if (hasValue(resume.getLinkedin())) { nonNullFields++; positiveReasons.add("+7 Complete Field: LinkedIn URL"); }
        else { negativeReasons.add("-7 Missing Field: LinkedIn URL is empty"); }

        if (hasValue(resume.getGithub())) { nonNullFields++; positiveReasons.add("+7 Complete Field: GitHub URL"); }
        else { negativeReasons.add("-7 Missing Field: GitHub URL is empty"); }

        if (hasValue(resume.getPortfolio())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Portfolio Link"); }
        else { negativeReasons.add("-7 Missing Field: Portfolio Link is empty"); }

        if (hasValue(resume.getSummary())) { nonNullFields++; positiveReasons.add("+7 Complete Field: Summary Paragraph"); }
        else { negativeReasons.add("-7 Missing Field: Summary Paragraph is empty"); }

        if (hasListValue(resume.getSkills())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Skills List"); }
        else { negativeReasons.add("-7 Missing Section: Skills List is empty"); }

        if (hasListValue(resume.getProjects())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Project Portfolio"); }
        else { negativeReasons.add("-7 Missing Section: Project Portfolio is empty"); }

        if (hasListValue(resume.getExperience())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Work Experience"); }
        else { negativeReasons.add("-7 Missing Section: Work Experience is empty"); }

        if (hasListValue(resume.getEducation())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Education History"); }
        else { negativeReasons.add("-7 Missing Section: Education History is empty"); }

        if (hasListValue(resume.getCertifications())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Certifications"); }
        else { negativeReasons.add("-7 Missing Section: Certifications list is empty"); }

        if (hasListValue(resume.getAchievements())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Achievements"); }
        else { negativeReasons.add("-7 Missing Section: Achievements list is empty"); }

        if (hasListValue(resume.getLanguages())) { nonNullFields++; positiveReasons.add("+7 Complete Section: Languages"); }
        else { negativeReasons.add("-7 Missing Section: Languages list is empty"); }

        double score = ((double) nonNullFields / totalFields) * 100;

        return ScoreResult.builder()
                .score(score)
                .maxScore(100.0)
                .weight(weight)
                .positiveReasons(positiveReasons)
                .negativeReasons(negativeReasons)
                .build();
    }

    private boolean hasValue(com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO<String> field) {
        return field != null && field.getValue() != null && !field.getValue().trim().isEmpty();
    }

    private boolean hasListValue(com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO<List<String>> field) {
        return field != null && field.getValue() != null && !field.getValue().isEmpty();
    }
}
