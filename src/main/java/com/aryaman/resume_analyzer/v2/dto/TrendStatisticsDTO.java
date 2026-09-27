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
public class TrendStatisticsDTO {
    private String recruiterTrendSummary;
    private List<Map<String, Object>> educationDistribution;
    private List<Map<String, Object>> experienceDistribution;
    private List<Map<String, Object>> formattingDistribution;
}
