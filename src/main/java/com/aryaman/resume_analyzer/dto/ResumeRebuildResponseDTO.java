package com.aryaman.resume_analyzer.dto;

import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ResumeRebuildResponseDTO {
    private String improvedResumeText;
    private StructuredResumeDTO structuredResume;
    private int originalAtsScore;
    private int generatedAtsScore;
    private int scoreDelta;
    @com.fasterxml.jackson.annotation.JsonProperty("isImproved")
    private boolean isImproved;
    private String summaryOfChanges;

    private TemplateDiagnosticsDTO templateDiagnostics;

    @Builder.Default
    private List<ImprovementDetailDTO> improvementsMade = new ArrayList<>();

    @Builder.Default
    private List<String> remainingWeaknesses = new ArrayList<>();

    private ATSResponseDTO originalReport;
    private ATSResponseDTO generatedReport;
}
