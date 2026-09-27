package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InterviewReadinessDTO {
    private double technicalReadiness;
    private double dsaReadiness;
    private double backendReadiness;
    private double frontendReadiness;
    private double systemDesignReadiness;
    private double communicationReadiness;
    private double overallInterviewReadinessScore;
}
