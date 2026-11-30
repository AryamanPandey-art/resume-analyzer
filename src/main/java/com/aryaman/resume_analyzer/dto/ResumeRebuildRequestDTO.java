package com.aryaman.resume_analyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeRebuildRequestDTO {
    private String resumeText;
    private String jobDescription;
    private String feedback;
    private Integer originalAtsScore;
    private String templatePreference; // "preserve" or "ats-optimized"
    private String customRefinementPrompt;
}
