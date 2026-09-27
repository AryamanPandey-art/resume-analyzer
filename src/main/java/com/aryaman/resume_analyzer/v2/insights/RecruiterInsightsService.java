package com.aryaman.resume_analyzer.v2.insights;

import com.aryaman.resume_analyzer.service.AIService;
import com.aryaman.resume_analyzer.v2.ats.ATSAggregator;
import com.aryaman.resume_analyzer.v2.ats.ExplanationService;
import com.aryaman.resume_analyzer.v2.dto.*;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecruiterInsightsService {

    private final ATSAggregator atsAggregator;
    private final ExplanationService explanationService;
    private final RecommendationEngine recommendationEngine;
    private final CareerRoadmapService careerRoadmapService;
    private final HiringRecommendationService hiringRecommendationService;
    private final AIService aiService;
    private final ObjectMapper objectMapper;

    public RecruiterInsightsService(
            ATSAggregator atsAggregator,
            ExplanationService explanationService,
            RecommendationEngine recommendationEngine,
            CareerRoadmapService careerRoadmapService,
            HiringRecommendationService hiringRecommendationService,
            AIService aiService) {
        this.atsAggregator = atsAggregator;
        this.explanationService = explanationService;
        this.recommendationEngine = recommendationEngine;
        this.careerRoadmapService = careerRoadmapService;
        this.hiringRecommendationService = hiringRecommendationService;
        this.aiService = aiService;
        this.objectMapper = new ObjectMapper().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    public RecruiterInsightsDTO generateInsights(StructuredResumeDTO resume, String jobDescription) {
        if (resume == null) {
            return null;
        }

        // 1. Calculate deterministic ATS report
        ATSReport atsReport = atsAggregator.generateReport(resume, jobDescription);

        // 2. Generate explainable report
        ExplainableATSReport explainableReport = explanationService.explain(atsReport);

        // 3. Run ATS Improvement Simulation loops
        Map<String, Double> simulationMap = recommendationEngine.simulateATSImprovements(resume, jobDescription, atsAggregator);

        // 4. Generate deterministic missing soft skills, technologies, and certifications list
        List<String> missingSkills = extractMissingSkills(resume, jobDescription);
        List<String> missingTechnologies = extractMissingTechnologies(resume);
        List<String> missingSoftSkills = extractMissingSoftSkills(resume);
        List<String> missingCertifications = extractMissingCertifications(resume);
        List<String> suggestedSections = getSuggestedSections(resume);

        // 5. Call AIService to get reasoned insights (formatted in JSON)
        String resumeJson = serialize(resume);
        String atsReportJson = serialize(atsReport);
        String explainableReportJson = serialize(explainableReport);

        String aiResponseJson = aiService.generateRecruiterInsightsJson(resumeJson, atsReportJson, explainableReportJson, jobDescription);

        // 6. Parse AI JSON output with fallback structures
        RecruiterInsightsDTO rawAiInsights = deserialize(aiResponseJson);

        // Calculate deterministic average for overall interview readiness score
        InterviewReadinessDTO readiness = rawAiInsights.getInterviewReadiness();
        if (readiness == null) {
            readiness = InterviewReadinessDTO.builder()
                    .technicalReadiness(70.0)
                    .dsaReadiness(65.0)
                    .backendReadiness(70.0)
                    .frontendReadiness(60.0)
                    .systemDesignReadiness(60.0)
                    .communicationReadiness(80.0)
                    .build();
        }
        double avgReadiness = (readiness.getTechnicalReadiness() +
                readiness.getDsaReadiness() +
                readiness.getBackendReadiness() +
                readiness.getFrontendReadiness() +
                readiness.getSystemDesignReadiness() +
                readiness.getCommunicationReadiness()) / 6.0;
        readiness.setOverallInterviewReadinessScore(Math.round(avgReadiness * 10.0) / 10.0);

        // Build roadmap with deterministic ATS gains mapped in
        CareerRoadmapDTO finalRoadmap = careerRoadmapService.buildRoadmap(rawAiInsights.getCareerRoadmap(), simulationMap);

        // Perform safe-guard calibration on hiring recommendations
        RecommendationDTO recommendation = hiringRecommendationService.evaluateHiringVerdict(
                rawAiInsights.getHiringRecommendation(),
                atsReport.getFinalScore()
        );

        return RecruiterInsightsDTO.builder()
                .executiveRecruiterSummary(rawAiInsights.getExecutiveRecruiterSummary() != null
                        ? rawAiInsights.getExecutiveRecruiterSummary()
                        : "The candidate exhibits core engineering foundations suitable for technical review.")
                .overallResumeQuality(rawAiInsights.getOverallResumeQuality() != null
                        ? rawAiInsights.getOverallResumeQuality()
                        : "Medium")
                .candidateStrengths(rawAiInsights.getCandidateStrengths() != null && !rawAiInsights.getCandidateStrengths().isEmpty()
                        ? rawAiInsights.getCandidateStrengths()
                        : Arrays.asList("Strong base syntax knowledge", "Clean educational mapping"))
                .candidateWeaknesses(rawAiInsights.getCandidateWeaknesses() != null && !rawAiInsights.getCandidateWeaknesses().isEmpty()
                        ? rawAiInsights.getCandidateWeaknesses()
                        : Arrays.asList("Lack of quantifiable systems metrics", "Missing modern container stack"))
                .technicalSkillsAssessment(rawAiInsights.getTechnicalSkillsAssessment() != null
                        ? rawAiInsights.getTechnicalSkillsAssessment()
                        : "Candidate aligns with foundational coding guidelines but requires screening in system design.")
                .missingSkills(missingSkills)
                .missingTechnologies(missingTechnologies)
                .missingSoftSkills(missingSoftSkills)
                .missingCertifications(missingCertifications)
                .resumeImprovements(rawAiInsights.getResumeImprovements() != null && !rawAiInsights.getResumeImprovements().isEmpty()
                        ? rawAiInsights.getResumeImprovements()
                        : Arrays.asList("Include explicit container tools like Docker", "List API performance indicators"))
                .projectImprovements(rawAiInsights.getProjectImprovements() != null && !rawAiInsights.getProjectImprovements().isEmpty()
                        ? rawAiInsights.getProjectImprovements()
                        : Arrays.asList("Add links to deployed system portfolios or demo pages"))
                .experienceImprovements(rawAiInsights.getExperienceImprovements() != null && !rawAiInsights.getExperienceImprovements().isEmpty()
                        ? rawAiInsights.getExperienceImprovements()
                        : Arrays.asList("Quantify impact of optimizations using percentages"))
                .educationImprovements(rawAiInsights.getEducationImprovements() != null && !rawAiInsights.getEducationImprovements().isEmpty()
                        ? rawAiInsights.getEducationImprovements()
                        : Arrays.asList("List major project titles completed inside university coursework"))
                .suggestedResumeSections(suggestedSections)
                .atsImprovementSimulator(simulationMap)
                .careerRoadmap(finalRoadmap)
                .interviewReadiness(readiness)
                .hiringRecommendation(recommendation)
                .build();
    }

    private List<String> extractMissingSkills(StructuredResumeDTO resume, String jobDescription) {
        List<String> target = new ArrayList<>();
        if (jobDescription == null || jobDescription.trim().isEmpty()) {
            return target;
        }

        Set<String> parsedSkills = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        if (resume.getSkills() != null && resume.getSkills().getValue() != null) {
            parsedSkills.addAll(resume.getSkills().getValue());
        }

        List<String> checklist = Arrays.asList(
                "Java", "Python", "SQL", "Spring Boot", "React", "Docker", "AWS", "Kubernetes", "Git", "JavaScript", "C++"
        );

        String lowerJd = jobDescription.toLowerCase();
        for (String item : checklist) {
            if (lowerJd.contains(item.toLowerCase()) && !parsedSkills.contains(item)) {
                target.add(item);
            }
        }
        return target;
    }

    private List<String> extractMissingTechnologies(StructuredResumeDTO resume) {
        Set<String> parsedSkills = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        if (resume.getSkills() != null && resume.getSkills().getValue() != null) {
            parsedSkills.addAll(resume.getSkills().getValue());
        }

        List<String> checklist = Arrays.asList("Docker", "AWS", "Kubernetes", "CI/CD", "Git", "Spring Boot", "Microservices");
        List<String> missing = new ArrayList<>();
        for (String item : checklist) {
            if (!parsedSkills.contains(item)) {
                missing.add(item);
            }
        }
        return missing;
    }

    private List<String> extractMissingSoftSkills(StructuredResumeDTO resume) {
        Set<String> resumeText = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        if (resume.getSkills() != null && resume.getSkills().getValue() != null) {
            resumeText.addAll(resume.getSkills().getValue());
        }
        if (resume.getSummary() != null && resume.getSummary().getValue() != null) {
            resumeText.add(resume.getSummary().getValue());
        }

        List<String> checklist = Arrays.asList("Technical Leadership", "Agile", "Scrum", "Collaboration", "Problem Solving", "System Design");
        List<String> missing = new ArrayList<>();
        for (String item : checklist) {
            boolean found = false;
            for (String text : resumeText) {
                if (text.toLowerCase().contains(item.toLowerCase())) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                missing.add(item);
            }
        }
        return missing;
    }

    private List<String> extractMissingCertifications(StructuredResumeDTO resume) {
        List<String> certs = resume.getCertifications() != null && resume.getCertifications().getValue() != null
                ? resume.getCertifications().getValue()
                : new ArrayList<>();

        if (!certs.isEmpty()) {
            return new ArrayList<>(); // Already has certifications listed
        }

        return Arrays.asList("AWS Certified Cloud Practitioner", "Oracle Certified Professional Java Developer", "Certified ScrumMaster (CSM)");
    }

    private List<String> getSuggestedSections(StructuredResumeDTO resume) {
        List<String> sections = new ArrayList<>();
        if (resume.getLinkedin() == null || resume.getLinkedin().getValue() == null || resume.getLinkedin().getValue().isEmpty()) {
            sections.add("LinkedIn Profile Link");
        }
        if (resume.getGithub() == null || resume.getGithub().getValue() == null || resume.getGithub().getValue().isEmpty()) {
            sections.add("GitHub Repository Link");
        }
        if (resume.getPortfolio() == null || resume.getPortfolio().getValue() == null || resume.getPortfolio().getValue().isEmpty()) {
            sections.add("Portfolio Website");
        }
        if (resume.getCertifications() == null || resume.getCertifications().getValue() == null || resume.getCertifications().getValue().isEmpty()) {
            sections.add("Certifications");
        }
        if (resume.getAchievements() == null || resume.getAchievements().getValue() == null || resume.getAchievements().getValue().isEmpty()) {
            sections.add("Achievements/Honors");
        }
        if (resume.getLanguages() == null || resume.getLanguages().getValue() == null || resume.getLanguages().getValue().isEmpty()) {
            sections.add("Languages");
        }
        return sections;
    }

    private String serialize(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    private RecruiterInsightsDTO deserialize(String json) {
        try {
            return objectMapper.readValue(json, RecruiterInsightsDTO.class);
        } catch (Exception e) {
            System.out.println("[Insights Parsing Failure]: Returning mock default payload: " + e.getMessage());
            return new RecruiterInsightsDTO();
        }
    }
}
