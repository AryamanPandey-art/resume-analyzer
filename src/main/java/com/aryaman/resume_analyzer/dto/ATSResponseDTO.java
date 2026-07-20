package com.aryaman.resume_analyzer.dto;

import java.util.List;

public class ATSResponseDTO {

    private Long id;
    private int atsScore;
    private int matchScore;

    private String title;
    private String createdAt;

    private int skillsScore;
    private int projectsScore;
    private int sectionsScore;
    private int keywordsScore;

    private List<String> skills;
    private List<String> missingSkills;
    private List<String> detectedSections;

    private String feedback;
    private String resumeText;
    private String strength;
    private String jobDescription;

    private FormattingAnalysisDTO formattingAnalysis;


    // Upgraded Recruitment Statistics
    private int wordCount;
    private int approxPageCount;
    private int projectsCount;
    private int certificationsCount;
    private int interviewProbability;
    private int companyFitScore;
    private String suitableRoles;

    public int getWordCount() { return wordCount; }
    public void setWordCount(int wordCount) { this.wordCount = wordCount; }

    public int getApproxPageCount() { return approxPageCount; }
    public void setApproxPageCount(int approxPageCount) { this.approxPageCount = approxPageCount; }

    public int getProjectsCount() { return projectsCount; }
    public void setProjectsCount(int projectsCount) { this.projectsCount = projectsCount; }

    public int getCertificationsCount() { return certificationsCount; }
    public void setCertificationsCount(int certificationsCount) { this.certificationsCount = certificationsCount; }

    public int getInterviewProbability() { return interviewProbability; }
    public void setInterviewProbability(int interviewProbability) { this.interviewProbability = interviewProbability; }

    public int getCompanyFitScore() { return companyFitScore; }
    public void setCompanyFitScore(int companyFitScore) { this.companyFitScore = companyFitScore; }

    public String getSuitableRoles() { return suitableRoles; }
    public void setSuitableRoles(String suitableRoles) { this.suitableRoles = suitableRoles; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public ATSResponseDTO() {
    }

    public ATSResponseDTO(
            int atsScore,
            int matchScore,
            int skillsScore,
            int projectsScore,
            int sectionsScore,
            int keywordsScore,
            List<String> skills,
            List<String> missingSkills,
            List<String> detectedSections,
            String feedback,
            String resumeText,
            String strength,
            FormattingAnalysisDTO formattingAnalysis) {

        this.atsScore = atsScore;
        this.matchScore = matchScore;

        this.skillsScore = skillsScore;
        this.projectsScore = projectsScore;
        this.sectionsScore = sectionsScore;
        this.keywordsScore = keywordsScore;

        this.skills = skills;
        this.missingSkills = missingSkills;
        this.detectedSections = detectedSections;

        this.feedback = feedback;
        this.resumeText = resumeText;
        this.strength = strength;
        this.formattingAnalysis = formattingAnalysis;
    }

    public ATSResponseDTO(
            Long id,
            int atsScore,
            int matchScore,
            int skillsScore,
            int projectsScore,
            int sectionsScore,
            int keywordsScore,
            List<String> skills,
            List<String> missingSkills,
            List<String> detectedSections,
            String feedback,
            String resumeText,
            String strength,
            FormattingAnalysisDTO formattingAnalysis) {
        this(atsScore, matchScore, skillsScore, projectsScore, sectionsScore, keywordsScore, skills, missingSkills, detectedSections, feedback, resumeText, strength, formattingAnalysis);
        this.id = id;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public int getAtsScore() {
        return atsScore;
    }

    public void setAtsScore(int atsScore) {
        this.atsScore = atsScore;
    }

    public int getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(int matchScore) {
        this.matchScore = matchScore;
    }

    public int getSkillsScore() {
        return skillsScore;
    }

    public void setSkillsScore(int skillsScore) {
        this.skillsScore = skillsScore;
    }

    public int getProjectsScore() {
        return projectsScore;
    }

    public void setProjectsScore(int projectsScore) {
        this.projectsScore = projectsScore;
    }

    public int getSectionsScore() {
        return sectionsScore;
    }

    public void setSectionsScore(int sectionsScore) {
        this.sectionsScore = sectionsScore;
    }

    public int getKeywordsScore() {
        return keywordsScore;
    }

    public void setKeywordsScore(int keywordsScore) {
        this.keywordsScore = keywordsScore;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> skills) {
        this.skills = skills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public List<String> getDetectedSections() {
        return detectedSections;
    }

    public void setDetectedSections(List<String> detectedSections) {
        this.detectedSections = detectedSections;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public String getResumeText() {
        return resumeText;
    }

    public void setResumeText(String resumeText) {
        this.resumeText = resumeText;
    }

    public String getStrength() {
        return strength;
    }

    public void setStrength(String strength) {
        this.strength = strength;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String jobDescription) {
        this.jobDescription = jobDescription;
    }

    public FormattingAnalysisDTO getFormattingAnalysis() {
        return formattingAnalysis;
    }

    public void setFormattingAnalysis(FormattingAnalysisDTO formattingAnalysis) {
        this.formattingAnalysis = formattingAnalysis;
    }
}