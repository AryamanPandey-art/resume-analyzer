package com.aryaman.resume_analyzer.dto;

import java.util.List;

public class ResumeResponseDTO {

    private List<String> skills;

    public ResumeResponseDTO() {
    }

    public ResumeResponseDTO(List<String> skills) {
        this.skills = skills;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }
}