package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImprovementSuggestionDTO {
    private String suggestion;
    private double estimatedAtsGain;
    private String difficulty; // Easy, Medium, Hard
    private String priority; // High, Medium, Low
    private String estimatedLearningTime;
    private String expectedCareerImpact;
}
