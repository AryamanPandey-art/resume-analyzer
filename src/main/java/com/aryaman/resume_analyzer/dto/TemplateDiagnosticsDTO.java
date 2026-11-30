package com.aryaman.resume_analyzer.dto;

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
public class TemplateDiagnosticsDTO {
    private boolean atsFriendly;
    private String templateName;
    private String explanation;
    private String recommendation;
    @Builder.Default
    private List<String> detectedFormattingIssues = new ArrayList<>();
    @Builder.Default
    private List<String> availableTemplates = List.of("preserve", "ats-optimized");
    private String activeTemplate;
}
