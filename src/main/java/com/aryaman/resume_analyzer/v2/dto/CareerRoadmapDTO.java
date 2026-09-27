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
public class CareerRoadmapDTO {
    private List<ImprovementSuggestionDTO> next2Weeks;
    private List<ImprovementSuggestionDTO> nextMonth;
    private List<ImprovementSuggestionDTO> next3Months;
    private List<ImprovementSuggestionDTO> next6Months;
}
