package com.aryaman.resume_analyzer.v2.parser;

import com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class StructuredResumeParserTest {

    private StructuredResumeParser parser;

    @BeforeEach
    void setUp() {
        parser = new StructuredResumeParser();
    }

    @Test
    void testParseFullResume() {
        String resumeText = """
                John Doe
                Email: john.doe@example.com | Phone: +1-123-456-7890
                San Francisco, CA
                LinkedIn: linkedin.com/in/johndoe | GitHub: github.com/johndoe
                Portfolio: johndoe.dev

                Summary
                Experienced Software Engineer with a passion for building scalable web applications.
                Specialized in backend technologies and microservices.

                Skills
                Java, Spring Boot, Python, Docker, Kubernetes, PostgreSQL

                Experience
                Senior Software Engineer at Tech Corp (2021 - Present)
                - Led a team of 5 developers to rewrite the core billing pipeline.
                - Improved application performance by 40% using Redis caching.

                Projects
                E-Commerce Platform
                - Developed a distributed e-commerce backend in Java and Spring Boot.

                Education
                B.S. in Computer Science
                Stanford University, 2020 (GPA: 3.9)

                Certifications
                AWS Solutions Architect Associate

                Achievements
                1st Place at Stanford Hackathon 2019

                Languages
                English (Native), Spanish (Conversational)
                """;

        StructuredResumeDTO result = parser.parse(resumeText);

        assertNotNull(result);

        // Verify simple fields
        assertEquals("John Doe", result.getName().getValue());
        assertEquals("john.doe@example.com", result.getEmail().getValue());
        assertEquals("+1-123-456-7890", result.getPhone().getValue());
        assertEquals("San Francisco, CA", result.getLocation().getValue());
        assertEquals("https://linkedin.com/in/johndoe", result.getLinkedin().getValue());
        assertEquals("https://github.com/johndoe", result.getGithub().getValue());
        assertEquals("https://johndoe.dev", result.getPortfolio().getValue());

        // Verify summary
        assertTrue(result.getSummary().getValue().contains("Experienced Software Engineer"));

        // Verify skills
        List<String> skills = result.getSkills().getValue();
        assertFalse(skills.isEmpty());
        assertTrue(skills.contains("Java"));
        assertTrue(skills.contains("Spring Boot"));

        // Verify experience
        List<String> experience = result.getExperience().getValue();
        assertFalse(experience.isEmpty());
        assertTrue(experience.stream().anyMatch(line -> line.contains("Senior Software Engineer")));

        // Verify projects
        List<String> projects = result.getProjects().getValue();
        assertFalse(projects.isEmpty());
        assertTrue(projects.stream().anyMatch(line -> line.contains("E-Commerce Platform")));

        // Verify education
        List<String> education = result.getEducation().getValue();
        assertFalse(education.isEmpty());
        assertTrue(education.stream().anyMatch(line -> line.contains("Stanford University")));

        // Verify certifications
        List<String> certifications = result.getCertifications().getValue();
        assertFalse(certifications.isEmpty());
        assertTrue(certifications.contains("AWS Solutions Architect Associate"));

        // Verify achievements
        List<String> achievements = result.getAchievements().getValue();
        assertFalse(achievements.isEmpty());
        assertTrue(achievements.contains("1st Place at Stanford Hackathon 2019"));

        // Verify languages
        List<String> languages = result.getLanguages().getValue();
        assertFalse(languages.isEmpty());
        assertTrue(languages.contains("English (Native), Spanish (Conversational)"));
    }

    @Test
    void testParseEmptyResume() {
        StructuredResumeDTO result = parser.parse("");
        assertNotNull(result);
        assertEquals("", result.getEmail().getValue());
        assertEquals(0.0, result.getEmail().getConfidence());
        assertTrue(result.getSkills().getValue().isEmpty());
    }
}
