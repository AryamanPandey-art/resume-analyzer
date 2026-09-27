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
public class StructuredResumeDTO {
    private FieldConfidenceDTO<String> name;
    private FieldConfidenceDTO<String> email;
    private FieldConfidenceDTO<String> phone;
    private FieldConfidenceDTO<String> location;
    private FieldConfidenceDTO<String> linkedin;
    private FieldConfidenceDTO<String> github;
    private FieldConfidenceDTO<String> portfolio;
    private FieldConfidenceDTO<String> summary;
    private FieldConfidenceDTO<List<String>> skills;
    private FieldConfidenceDTO<List<String>> projects;
    private FieldConfidenceDTO<List<String>> experience;
    private FieldConfidenceDTO<List<String>> education;
    private FieldConfidenceDTO<List<String>> certifications;
    private FieldConfidenceDTO<List<String>> achievements;
    private FieldConfidenceDTO<List<String>> languages;
}
