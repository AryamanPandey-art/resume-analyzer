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
public class ScoreResult {
    private double score;
    private double maxScore;
    private double weight;
    private List<String> positiveReasons;
    private List<String> negativeReasons;
}
