package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecruiterInsightsDTO {
    private String executiveRecruiterSummary;
    private String overallResumeQuality; // High, Medium, Low
    private List<String> candidateStrengths;
    private List<String> candidateWeaknesses;
    private String technicalSkillsAssessment;
    private List<String> missingSkills;
    private List<String> missingTechnologies;
    private List<String> missingCertifications;
    private List<String> missingSoftSkills;
    private List<String> resumeImprovements;
    private List<String> projectImprovements;
    private List<String> experienceImprovements;
    private List<String> educationImprovements;
    private List<String> suggestedResumeSections;
    private Map<String, Double> atsImprovementSimulator;
    private CareerRoadmapDTO careerRoadmap;
    private InterviewReadinessDTO interviewReadiness;
    private RecommendationDTO hiringRecommendation;
}
