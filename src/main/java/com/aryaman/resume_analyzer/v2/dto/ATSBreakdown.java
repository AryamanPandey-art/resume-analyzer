package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ATSBreakdown {
    private ScoreResult skillsScore;
    private ScoreResult experienceScore;
    private ScoreResult educationScore;
    private ScoreResult projectScore;
    private ScoreResult formattingScore;
    private ScoreResult keywordDensityScore;
    private ScoreResult actionVerbScore;
    private ScoreResult completenessScore;
}
