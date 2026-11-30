package com.aryaman.resume_analyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ImprovementDetailDTO {
    private String category;
    private String title;
    private String description;
    private String beforeSnippet;
    private String afterSnippet;
    private String impactMetric;
}
