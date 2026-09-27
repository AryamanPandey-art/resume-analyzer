package com.aryaman.resume_analyzer.v2.insights;

import com.aryaman.resume_analyzer.v2.ats.ATSAggregator;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class RecommendationEngine {

    public Map<String, Double> simulateATSImprovements(
            StructuredResumeDTO resume,
            String jobDescription,
            ATSAggregator atsAggregator) {

        Map<String, Double> simulation = new LinkedHashMap<>();

        // 1. Current Canonical ATS Score
        ATSReport currentReport = atsAggregator.generateReport(resume, jobDescription);
        double currentScore = Math.round(currentReport.getFinalScore() * 10.0) / 10.0;
        simulation.put("Current ATS", currentScore);

        if (currentReport.getBreakdown() == null) {
            return simulation;
        }

        // 2. Identify and simulate candidate's actual missing skills from the breakdown
        List<String> missingSkillReasons = currentReport.getBreakdown().getSkillsScore() != null
                ? currentReport.getBreakdown().getSkillsScore().getNegativeReasons()
                : Collections.emptyList();

        int skillSimulationsCount = 0;
        if (missingSkillReasons != null) {
            for (String reason : missingSkillReasons) {
                if (skillSimulationsCount >= 2) break;
                // Reason format: "-10 Missing Docker: Requisite skill not found"
                String skillName = extractSkillNameFromReason(reason);
                if (skillName != null && !skillName.isEmpty()) {
                    StructuredResumeDTO clone = cloneResume(resume);
                    if (clone.getSkills() == null) {
                        clone.setSkills(new FieldConfidenceDTO<>(new ArrayList<>(), 1.0, "SIMULATION"));
                    }
                    clone.getSkills().getValue().add(skillName);
                    ATSReport simReport = atsAggregator.generateReport(clone, jobDescription);
                    double simScore = Math.round(simReport.getFinalScore() * 10.0) / 10.0;
                    if (simScore > currentScore) {
                        simulation.put("If candidate adds " + skillName, simScore);
                        skillSimulationsCount++;
                    }
                }
            }
        }

        // 3. Simulate Action Verbs optimization if action verb score is below 100
        if (currentReport.getBreakdown().getActionVerbScore() != null
                && currentReport.getBreakdown().getActionVerbScore().getScore() < 100.0) {
            StructuredResumeDTO clone = cloneResume(resume);
            if (clone.getExperience() == null) {
                clone.setExperience(new FieldConfidenceDTO<>(new ArrayList<>(), 1.0, "SIMULATION"));
            }
            clone.getExperience().getValue().add("Led, architected, engineered, and optimized high-throughput microservices systems.");
            ATSReport simReport = atsAggregator.generateReport(clone, jobDescription);
            double simScore = Math.round(simReport.getFinalScore() * 10.0) / 10.0;
            if (simScore > currentScore) {
                simulation.put("If candidate enriches leadership action verbs", simScore);
            }
        }

        // 4. Simulate Project Architecture depth if project score is below 100
        if (currentReport.getBreakdown().getProjectScore() != null
                && currentReport.getBreakdown().getProjectScore().getScore() < 100.0) {
            StructuredResumeDTO clone = cloneResume(resume);
            if (clone.getProjects() == null) {
                clone.setProjects(new FieldConfidenceDTO<>(new ArrayList<>(), 1.0, "SIMULATION"));
            }
            clone.getProjects().getValue().add("Cloud-native microservices architecture with distributed database caching, CI/CD pipelines, and REST APIs.");
            ATSReport simReport = atsAggregator.generateReport(clone, jobDescription);
            double simScore = Math.round(simReport.getFinalScore() * 10.0) / 10.0;
            if (simScore > currentScore) {
                simulation.put("If candidate details complex system architectures", simScore);
            }
        }

        // 5. Simulate Contact / Professional Links if formatting score is below 100
        if (currentReport.getBreakdown().getFormattingScore() != null
                && currentReport.getBreakdown().getFormattingScore().getScore() < 100.0) {
            StructuredResumeDTO clone = cloneResume(resume);
            if (clone.getLinkedin() == null || clone.getLinkedin().getValue() == null || clone.getLinkedin().getValue().isEmpty()) {
                clone.setLinkedin(new FieldConfidenceDTO<>("https://linkedin.com/in/candidate", 1.0, "SIMULATION"));
            }
            if (clone.getGithub() == null || clone.getGithub().getValue() == null || clone.getGithub().getValue().isEmpty()) {
                clone.setGithub(new FieldConfidenceDTO<>("https://github.com/candidate", 1.0, "SIMULATION"));
            }
            if (clone.getSummary() == null || clone.getSummary().getValue() == null || clone.getSummary().getValue().isEmpty()) {
                clone.setSummary(new FieldConfidenceDTO<>("Experienced software engineer specialized in backend architecture and scalable web platforms.", 1.0, "SIMULATION"));
            }
            ATSReport simReport = atsAggregator.generateReport(clone, jobDescription);
            double simScore = Math.round(simReport.getFinalScore() * 10.0) / 10.0;
            if (simScore > currentScore) {
                simulation.put("If candidate completes profile links & summary", simScore);
            }
        }

        // 6. If candidate profile is already nearly optimal and no other deltas triggered, simulate advanced specialization
        if (simulation.size() <= 1) {
            StructuredResumeDTO clone = cloneResume(resume);
            if (clone.getCertifications() == null) {
                clone.setCertifications(new FieldConfidenceDTO<>(new ArrayList<>(), 1.0, "SIMULATION"));
            }
            clone.getCertifications().getValue().add("AWS Certified Solutions Architect Professional");
            if (clone.getExperience() == null) {
                clone.setExperience(new FieldConfidenceDTO<>(new ArrayList<>(), 1.0, "SIMULATION"));
            }
            clone.getExperience().getValue().add("Architected, automated, and streamlined production cloud operations with 99.99% availability.");
            ATSReport simReport = atsAggregator.generateReport(clone, jobDescription);
            double simScore = Math.round(simReport.getFinalScore() * 10.0) / 10.0;
            if (simScore > currentScore) {
                simulation.put("With professional cloud architect certification", simScore);
            }
        }

        return simulation;
    }

    private String extractSkillNameFromReason(String reason) {
        if (reason == null) return null;
        // Strip out "-10 Missing " or "-5 Missing "
        String clean = reason.replaceAll("^[+-]?\\d+\\s+Missing\\s+", "").trim();
        int colonIdx = clean.indexOf(":");
        if (colonIdx != -1) {
            clean = clean.substring(0, colonIdx).trim();
        }
        return clean;
    }

    private StructuredResumeDTO cloneResume(StructuredResumeDTO original) {
        if (original == null) return null;
        return StructuredResumeDTO.builder()
                .name(original.getName())
                .email(original.getEmail())
                .phone(original.getPhone())
                .location(original.getLocation())
                .linkedin(original.getLinkedin())
                .github(original.getGithub())
                .portfolio(original.getPortfolio())
                .summary(original.getSummary())
                .skills(original.getSkills() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getSkills().getValue()), original.getSkills().getConfidence(), original.getSkills().getExtractionMethod())
                        : null)
                .projects(original.getProjects() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getProjects().getValue()), original.getProjects().getConfidence(), original.getProjects().getExtractionMethod())
                        : null)
                .experience(original.getExperience() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getExperience().getValue()), original.getExperience().getConfidence(), original.getExperience().getExtractionMethod())
                        : null)
                .education(original.getEducation() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getEducation().getValue()), original.getEducation().getConfidence(), original.getEducation().getExtractionMethod())
                        : null)
                .certifications(original.getCertifications() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getCertifications().getValue()), original.getCertifications().getConfidence(), original.getCertifications().getExtractionMethod())
                        : null)
                .achievements(original.getAchievements() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getAchievements().getValue()), original.getAchievements().getConfidence(), original.getAchievements().getExtractionMethod())
                        : null)
                .languages(original.getLanguages() != null
                        ? new FieldConfidenceDTO<>(new ArrayList<>(original.getLanguages().getValue()), original.getLanguages().getConfidence(), original.getLanguages().getExtractionMethod())
                        : null)
                .build();
    }
}
