package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryExplanation {
    private String categoryName;
    private double score;
    private double maxScore;
    private double weight;
    private List<String> positiveFindings;
    private List<String> negativeFindings;
    private List<ImprovementSuggestion> improvementSuggestions;
}
