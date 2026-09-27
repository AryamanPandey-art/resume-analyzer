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
public class ExplainableATSReport {
    private String candidateName;
    private double finalScore;
    private String strength;
    private String overallRecruiterSummary;
    private List<String> overallStrengths;
    private List<String> overallWeaknesses;
    private List<ImprovementSuggestion> topImprovements;
    private double estimatedMaxScore;
    private Map<String, CategoryExplanation> categories;
}
