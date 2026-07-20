package com.aryaman.resume_analyzer.dto;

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
public class FormattingAnalysisDTO {
    private boolean logicalSectionOrder;
    private boolean adequateSpacing;
    private boolean consistentMargins;
    private boolean clearHeadings;
    private boolean consistentBullets;
    private boolean standardFonts;
    private boolean containsHyperlinks;
    private int pageCount;
    private boolean atsCompatibleLayout;
    
    // Detailed diagnostics
    private List<Map<String, String>> deductions;
    
    // An overall score out of 100 for the formatting quality
    private int formattingScore; 
}
