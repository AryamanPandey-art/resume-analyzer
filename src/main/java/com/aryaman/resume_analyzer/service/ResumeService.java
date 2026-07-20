package com.aryaman.resume_analyzer.service;

import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import com.aryaman.resume_analyzer.dto.ATSResponseDTO;
import com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO;
import com.fasterxml.jackson.databind.ObjectMapper;


import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ResumeService {

    private final GeminiService geminiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final Map<String, Integer> skillsDatabase =
            new LinkedHashMap<>();

    public ResumeService(@Lazy GeminiService geminiService) {
        this.geminiService = geminiService;

        skillsDatabase.put("Java", 8);
        skillsDatabase.put("Python", 8);
        skillsDatabase.put("C++", 7);

        skillsDatabase.put("SQL", 8);
        skillsDatabase.put("MySQL", 7);
        skillsDatabase.put("MongoDB", 7);

        skillsDatabase.put("Spring Boot", 10);
        skillsDatabase.put("React", 9);

        skillsDatabase.put("JavaScript", 6);
        skillsDatabase.put("HTML", 3);
        skillsDatabase.put("CSS", 3);

        skillsDatabase.put("Git", 5);
        skillsDatabase.put("GitHub", 5);

        skillsDatabase.put("Docker", 9);
        skillsDatabase.put("AWS", 10);
        skillsDatabase.put("Kubernetes", 10);

        skillsDatabase.put("Machine Learning", 10);
        skillsDatabase.put("Artificial Intelligence", 10);
        skillsDatabase.put("Deep Learning", 10);

        skillsDatabase.put("NLP", 9);
        skillsDatabase.put("Computer Vision", 9);

        skillsDatabase.put("TensorFlow", 8);
        skillsDatabase.put("PyTorch", 8);

        skillsDatabase.put("OpenCV", 7);
        skillsDatabase.put("BERT", 9);
        skillsDatabase.put("RAG", 10);
        skillsDatabase.put("Gemini", 9);

        skillsDatabase.put("REST API", 8);
        skillsDatabase.put("Microservices", 10);

        skillsDatabase.put("Hibernate", 8);
        skillsDatabase.put("JPA", 8);

        skillsDatabase.put("JUnit", 6);
        skillsDatabase.put("Linux", 7);

        skillsDatabase.put("Data Structures", 8);
        skillsDatabase.put("Algorithms", 8);
    }

    public List<String> extractSkills(String text) {

        List<String> foundSkills = new ArrayList<>();

        if (text == null) {
            return foundSkills;
        }

        String lowerText = text.toLowerCase();

        for (String skill : skillsDatabase.keySet()) {

            if (lowerText.contains(skill.toLowerCase())) {
                foundSkills.add(skill);
            }
        }

        return foundSkills;
    }

    public List<String> extractSkillsFromJobDescription(
            String jobDescription) {

        List<String> requiredSkills =
                new ArrayList<>();

        if (jobDescription == null) {
            return requiredSkills;
        }

        String lowerText =
                jobDescription.toLowerCase();

        for (String skill : skillsDatabase.keySet()) {

            if (lowerText.contains(skill.toLowerCase())) {
                requiredSkills.add(skill);
            }
        }

        return requiredSkills;
    }

    public List<String> getMissingSkills(
            List<String> resumeSkills,
            List<String> requiredSkills) {

        List<String> missingSkills =
                new ArrayList<>();

        for (String skill : requiredSkills) {

            if (!resumeSkills.contains(skill)) {
                missingSkills.add(skill);
            }
        }

        return missingSkills;
    }

    public List<String> detectSections(
            String resumeText) {

        List<String> sections =
                new ArrayList<>();

        if (resumeText == null) {
            return sections;
        }

        String text =
                resumeText.toLowerCase();

        if (text.contains("education")) {
            sections.add("Education");
        }

        if (text.contains("skills")) {
            sections.add("Skills");
        }

        if (text.contains("project")) {
            sections.add("Projects");
        }

        if (text.contains("experience")
                || text.contains("internship")) {
            sections.add("Experience");
        }

        if (text.contains("certification")
                || text.contains("certifications")) {
            sections.add("Certifications");
        }

        if (text.contains("achievement")
                || text.contains("achievements")) {
            sections.add("Achievements");
        }

        return sections;
    }

    public int calculateGeneralATSScore(
            List<String> foundSkills) {

        int totalWeight = 0;
        int obtainedWeight = 0;

        for (Integer weight : skillsDatabase.values()) {
            totalWeight += weight;
        }

        for (String skill : foundSkills) {

            Integer weight =
                    skillsDatabase.get(skill);

            if (weight != null) {
                obtainedWeight += weight;
            }
        }

        return (obtainedWeight * 100)
                / totalWeight;
    }

    public int calculateProjectScore(
            String resumeText) {

        if (resumeText == null) {
            return 0;
        }

        String text =
                resumeText.toLowerCase();

        int score = 0;

        if (text.contains("project")) score += 15;
        if (text.contains("spring boot")) score += 10;
        if (text.contains("react")) score += 10;
        if (text.contains("bert")) score += 10;
        if (text.contains("gemini")) score += 10;
        if (text.contains("opencv")) score += 10;
        if (text.contains("machine learning")) score += 10;
        if (text.contains("artificial intelligence")) score += 10;
        if (text.contains("nlp")) score += 10;
        if (text.contains("computer vision")) score += 10;

        return Math.min(score, 100);
    }

    public int calculateSectionScore(
            List<String> sections) {

        return Math.min(
                (sections.size() * 100) / 6,
                100
        );
    }

    public FormattingAnalysisDTO analyzeFormatting(String text, int pageCount) {
        if (text == null) text = "";

        String json = geminiService.analyzeFormattingJson(text);
        
        try {
            FormattingAnalysisDTO dto = objectMapper.readValue(json, FormattingAnalysisDTO.class);
            dto.setPageCount(pageCount);
            
            System.out.println("========== DTO MAPPING (FORMATTING) ==========");
            System.out.println(dto);
            System.out.println("==============================================");
            
            // If the model returned default empty values for everything, trigger fallback
            if (!dto.isLogicalSectionOrder() && !dto.isAdequateSpacing() && !dto.isConsistentMargins() 
                && !dto.isClearHeadings() && !dto.isConsistentBullets() && !dto.isStandardFonts()) {
                throw new Exception("Gemini returned empty/default formatting object, triggering fallback logic.");
            }
            
            // Explicitly calculate score based on AI diagnostics to prevent 0% bugs
            int calculatedScore = 0;
            if (dto.isLogicalSectionOrder()) calculatedScore += 20;
            if (dto.isAdequateSpacing()) calculatedScore += 15;
            if (dto.isConsistentMargins()) calculatedScore += 10;
            if (dto.isClearHeadings()) calculatedScore += 15;
            if (dto.isConsistentBullets()) calculatedScore += 10;
            if (dto.isStandardFonts()) calculatedScore += 10;
            if (dto.isContainsHyperlinks()) calculatedScore += 5;
            if (dto.isAtsCompatibleLayout()) calculatedScore += 15;
            
            dto.setFormattingScore(Math.min(100, Math.max(0, calculatedScore)));
            
            return dto;
        } catch (Exception e) {
            // Fallback to basic heuristics if JSON parsing fails
            boolean hasEducation = text.toLowerCase().contains("education");
            boolean hasExperience = text.toLowerCase().contains("experience");
            boolean hasSkills = text.toLowerCase().contains("skills");
            
            boolean logicalSectionOrder = hasEducation && hasExperience && hasSkills;
            boolean containsHyperlinks = text.contains("http://") || text.contains("https://") || text.contains("www.");
            
            boolean adequateSpacing = !text.contains("  \n  \n  \n"); 
            boolean consistentBullets = text.contains("•") || text.contains("- ");
            boolean standardFonts = true; 
            boolean clearHeadings = hasEducation && hasExperience;
            boolean consistentMargins = true; 
            
            boolean atsCompatibleLayout = (pageCount > 0 && pageCount <= 3);
            
            int formattingScore = 0;
            if (logicalSectionOrder) formattingScore += 20;
            if (adequateSpacing) formattingScore += 15;
            if (consistentMargins) formattingScore += 10;
            if (clearHeadings) formattingScore += 15;
            if (consistentBullets) formattingScore += 10;
            if (standardFonts) formattingScore += 10;
            if (containsHyperlinks) formattingScore += 5;
            if (atsCompatibleLayout) formattingScore += 15;
            
            formattingScore = Math.min(100, formattingScore);

            return FormattingAnalysisDTO.builder()
                    .logicalSectionOrder(logicalSectionOrder)
                    .adequateSpacing(adequateSpacing)
                    .consistentMargins(consistentMargins)
                    .clearHeadings(clearHeadings)
                    .consistentBullets(consistentBullets)
                    .standardFonts(standardFonts)
                    .containsHyperlinks(containsHyperlinks)
                    .pageCount(pageCount)
                    .atsCompatibleLayout(atsCompatibleLayout)
                    .deductions(new ArrayList<>())
                    .formattingScore(formattingScore)
                    .build();
        }
    }

    public int calculateExperienceScore(
            String resumeText) {

        if (resumeText == null) {
            return 0;
        }

        String text =
                resumeText.toLowerCase();

        int score = 0;

        if (text.contains("intern")) score += 50;
        if (text.contains("experience")) score += 30;
        if (text.contains("developed")) score += 20;

        return Math.min(score, 100);
    }

    public int calculateCertificationScore(
            String resumeText) {

        if (resumeText == null) {
            return 0;
        }

        String text =
                resumeText.toLowerCase();

        if (text.contains("certification")
                || text.contains("certifications")) {

            return 100;
        }

        return 0;
    }

    public int calculateAchievementScore(
            String resumeText) {

        if (resumeText == null) {
            return 0;
        }

        String text =
                resumeText.toLowerCase();

        int score = 0;

        if (text.contains("hackerrank")) score += 50;
        if (text.contains("leetcode")) score += 50;
        if (text.contains("achievement")) score += 50;

        return Math.min(score, 100);
    }

    public int calculateEducationScore(
            String resumeText) {

        if (resumeText == null) {
            return 0;
        }

        String text =
                resumeText.toLowerCase();

        int score = 0;

        if (text.contains("cgpa")) score += 50;
        if (text.contains("bachelor")) score += 50;

        return Math.min(score, 100);
    }

    public int calculateATSScore(
            List<String> foundSkills,
            List<String> requiredSkills,
            String resumeText) {

        int skillScore;

        if (requiredSkills.isEmpty()) {

            skillScore =
                    calculateGeneralATSScore(
                            foundSkills);

        } else {

            int totalWeight = 0;
            int matchedWeight = 0;

            for (String skill : requiredSkills) {

                Integer weight =
                        skillsDatabase.get(skill);

                if (weight != null) {

                    totalWeight += weight;

                    if (foundSkills.contains(skill)) {
                        matchedWeight += weight;
                    }
                }
            }

            skillScore =
                    totalWeight == 0
                            ? 0
                            : (matchedWeight * 100)
                            / totalWeight;
        }

        int projectScore =
                calculateProjectScore(
                        resumeText);

        int sectionScore =
                calculateSectionScore(
                        detectSections(
                                resumeText));

        int experienceScore =
                calculateExperienceScore(
                        resumeText);

        int certificationScore =
                calculateCertificationScore(
                        resumeText);

        int achievementScore =
                calculateAchievementScore(
                        resumeText);

        int educationScore =
                calculateEducationScore(
                        resumeText);

        return (int) (
                skillScore * 0.40 +
                projectScore * 0.20 +
                sectionScore * 0.10 +
                experienceScore * 0.10 +
                certificationScore * 0.10 +
                achievementScore * 0.05 +
                educationScore * 0.05
        );
    }

    public int calculateMatchScore(
            List<String> foundSkills,
            List<String> requiredSkills) {

        if (requiredSkills.isEmpty()) {
            return 0;
        }

        int matchedSkills = 0;

        for (String skill : requiredSkills) {

            if (foundSkills.contains(skill)) {
                matchedSkills++;
            }
        }

        return (matchedSkills * 100)
                / requiredSkills.size();
    }

    public String calculateStrength(
            int atsScore) {

        if (atsScore >= 85) {
            return "Excellent";
        }

        if (atsScore >= 70) {
            return "Good";
        }

        if (atsScore >= 50) {
            return "Average";
        }

        return "Needs Improvement";
    }

    public void populateUpgradedStats(ATSResponseDTO dto, String resumeText, String jobDescription) {
        if (dto == null) return;
        String text = resumeText != null ? resumeText : "";
        
        // 1. Word count
        String[] words = text.trim().split("\\s+");
        int wordCount = text.trim().isEmpty() ? 0 : words.length;
        dto.setWordCount(wordCount);

        // 2. Approximated page count
        int pageCount = (int) Math.max(1, Math.ceil(wordCount / 400.0));
        dto.setApproxPageCount(pageCount);

        // 3. Detected Projects count
        int projectsCount = 0;
        String lowerText = text.toLowerCase();
        int index = 0;
        while ((index = lowerText.indexOf("project", index)) != -1) {
            projectsCount++;
            index += 7;
        }
        projectsCount = Math.max(1, Math.min(6, projectsCount / 2)); // normalized
        dto.setProjectsCount(projectsCount);

        // 4. Detected Certifications count
        int certsCount = 0;
        index = 0;
        while ((index = lowerText.indexOf("certific", index)) != -1) {
            certsCount++;
            index += 8;
        }
        index = 0;
        while ((index = lowerText.indexOf("certified", index)) != -1) {
            certsCount++;
            index += 9;
        }
        dto.setCertificationsCount(certsCount);

        // 5. Interview probability index
        int probability = (int) Math.max(5, Math.min(95, dto.getAtsScore() * 1.1 - 5));
        dto.setInterviewProbability(probability);

        // 6. Company fit score
        int companyFit = (int) Math.round((dto.getMatchScore() * 0.6) + (dto.getProjectsScore() * 0.4));
        dto.setCompanyFitScore(companyFit);

        // 7. Suitable roles list
        String roles = "Software Engineer, System Integrator";
        if (lowerText.contains("react") || lowerText.contains("angular") || lowerText.contains("vue")) {
            roles = "Frontend Engineer, Web Application Developer";
        }
        if (lowerText.contains("spring") || lowerText.contains("springboot") || lowerText.contains("node")) {
            roles = "Backend Engineer, API Developer";
        }
        if (lowerText.contains("react") && (lowerText.contains("spring") || lowerText.contains("node"))) {
            roles = "Full Stack Engineer, Application Developer";
        }
        dto.setSuitableRoles(roles);
    }
}