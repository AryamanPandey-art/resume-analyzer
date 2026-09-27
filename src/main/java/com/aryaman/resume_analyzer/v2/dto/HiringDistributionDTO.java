package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HiringDistributionDTO {
    private int strongHireCount;
    private int hireCount;
    private int considerCount;
    private int needsImprovementCount;
    private int rejectCount;
}
