package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeEdge {
    private String sourceId;
    private String targetId;
    private String relation; // DEMONSTRATED_IN, VALIDATED_IN, STRENGTHENS, ASSOCIATED_WITH
}
