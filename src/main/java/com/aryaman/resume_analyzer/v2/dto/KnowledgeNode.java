package com.aryaman.resume_analyzer.v2.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KnowledgeNode {
    private String id;
    private String type; // SKILL, PROJECT, EXPERIENCE, EDUCATION, CERTIFICATION
    private String label;
    private Map<String, Object> properties;
}
