package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImprovementSuggestion {
    private String suggestion;
    private double estimatedAtsGain;
    private String priority; // High, Medium, Low
}
