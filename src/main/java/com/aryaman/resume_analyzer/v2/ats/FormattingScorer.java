package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import org.springframework.beans.factory.annotation.Value;
import java.util.ArrayList;
import java.util.List;

@Component
public class FormattingScorer implements ATSScorer {

    @Value("${ats.weights.formatting:10}")
    private double weight = 10.0;

    @Override
    public ScoreResult score(StructuredResumeDTO resume, String jobDescription) {
        double score = 0;
        List<String> positiveReasons = new ArrayList<>();
        List<String> negativeReasons = new ArrayList<>();

        // Contact info completeness (30 points max)
        boolean hasEmail = resume.getEmail() != null && !resume.getEmail().getValue().isEmpty();
        boolean hasPhone = resume.getPhone() != null && !resume.getPhone().getValue().isEmpty();
        boolean hasLocation = resume.getLocation() != null && !resume.getLocation().getValue().isEmpty();

        double contactPoints = 0;
        if (hasEmail) contactPoints += 10;
        if (hasPhone) contactPoints += 10;
        if (hasLocation) contactPoints += 10;
        score += contactPoints;

        if (contactPoints > 0) {
            positiveReasons.add("+" + (int) contactPoints + " Profile Metadata: Found email, phone, or location headers");
        }
        if (!hasEmail) negativeReasons.add("-10 Missing Email: Contact information lacks valid email address");
        if (!hasPhone) negativeReasons.add("-10 Missing Phone: Contact information lacks phone number");

        // Professional Link presence (30 points max)
        boolean hasLinkedIn = resume.getLinkedin() != null && !resume.getLinkedin().getValue().isEmpty();
        boolean hasGitHub = resume.getGithub() != null && !resume.getGithub().getValue().isEmpty();
        boolean hasPortfolio = resume.getPortfolio() != null && !resume.getPortfolio().getValue().isEmpty();

        double linkPoints = 0;
        if (hasLinkedIn) linkPoints += 10;
        if (hasGitHub) linkPoints += 10;
        if (hasPortfolio) linkPoints += 10;
        score += linkPoints;

        if (linkPoints > 0) {
            positiveReasons.add("+" + (int) linkPoints + " Digital Footprint: Provided GitHub, LinkedIn, or Portfolio URLs");
        }
        if (!hasLinkedIn) negativeReasons.add("-10 Missing LinkedIn Profile: Professional social links missing");
        if (!hasGitHub) negativeReasons.add("-10 Missing GitHub Profile: Coding repository link missing");

        // Core section checks (40 points max)
        boolean hasSummary = resume.getSummary() != null && !resume.getSummary().getValue().isEmpty();
        boolean hasSkills = resume.getSkills() != null && !resume.getSkills().getValue().isEmpty();
        boolean hasExp = resume.getExperience() != null && !resume.getExperience().getValue().isEmpty();
        boolean hasEdu = resume.getEducation() != null && !resume.getEducation().getValue().isEmpty();

        double sectionPoints = 0;
        if (hasSummary) sectionPoints += 10;
        if (hasSkills) sectionPoints += 10;
        if (hasExp) sectionPoints += 10;
        if (hasEdu) sectionPoints += 10;
        score += sectionPoints;

        if (sectionPoints > 0) {
            positiveReasons.add("+" + (int) sectionPoints + " Standard Section Layout: Core resume section structures detected");
        }
        if (!hasSummary) negativeReasons.add("-10 Missing Professional Summary: Summary section header not detected");
        if (!hasSkills) negativeReasons.add("-10 Missing Skills Grid: Skills section header not detected");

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
