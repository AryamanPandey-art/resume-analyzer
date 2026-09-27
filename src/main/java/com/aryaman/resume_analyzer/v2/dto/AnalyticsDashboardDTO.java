package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AnalyticsDashboardDTO {
    private CandidateStatisticsDTO candidateStats;
    private HiringDistributionDTO hiringDistribution;
    private SkillStatisticsDTO skillStats;
    private TechnologyStatisticsDTO techStats;
    private CertificationStatisticsDTO certStats;
    private TrendStatisticsDTO trends;
    private Map<String, ChartDataDTO> charts;
}
