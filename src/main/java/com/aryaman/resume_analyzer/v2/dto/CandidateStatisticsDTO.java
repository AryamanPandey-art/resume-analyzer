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
public class CandidateStatisticsDTO {
    private int totalCandidates;
    private double averageAts;
    private double medianAts;
    private double highestAts;
    private double lowestAts;
    private double atsStandardDeviation;
    private double averageInterviewReadiness;
    private List<Map<String, Object>> candidatesList;
}
