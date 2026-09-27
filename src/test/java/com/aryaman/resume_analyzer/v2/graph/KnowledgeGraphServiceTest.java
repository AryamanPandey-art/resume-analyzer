package com.aryaman.resume_analyzer.v2.graph;

import com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO;
import com.aryaman.resume_analyzer.v2.dto.KnowledgeGraphDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class KnowledgeGraphServiceTest {

    private KnowledgeGraphService knowledgeGraphService;

    @BeforeEach
    void setUp() {
        knowledgeGraphService = new KnowledgeGraphService();
    }

    @Test
    void testBuildGraphDeterministicRelationshipsAndQueries() {
        // Construct mock parsed structured DTO
        StructuredResumeDTO resume = StructuredResumeDTO.builder()
                .skills(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Java", "Spring Boot", "Docker", "AWS")), 0.9, "HEURISTICS"))
                .experience(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList(
                        "Software Engineer implementing Docker containers for services",
                        "Java developer working with Spring MVC frameworks"
                )), 0.9, "HEURISTICS"))
                .projects(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList(
                        "Web portal built in Java and Spring Boot",
                        "Cloud database sync using AWS serverless scripts"
                )), 0.9, "HEURISTICS"))
                .education(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList("Stanford University")), 0.9, "HEURISTICS"))
                .certifications(new FieldConfidenceDTO<>(new ArrayList<>(Arrays.asList(
                        "AWS Certified Solutions Architect",
                        "Docker Certified Associate"
                )), 0.9, "HEURISTICS"))
                .build();

        // Act
        KnowledgeGraphDTO graph = knowledgeGraphService.buildGraph(resume);

        // Assert
        assertNotNull(graph);
        assertNotNull(graph.getNodes());
        assertNotNull(graph.getEdges());
        assertNotNull(graph.getQueryResults());

        // Verify Node count: 4 skills + 2 experiences + 2 projects + 1 education + 2 certifications = 11 nodes
        assertEquals(11, graph.getNodes().size());

        // Verify relationships
        // Skill "Spring Boot" demonstrated in Project 0 ("Web portal built in Java and Spring Boot")
        boolean hasSpringEdge = graph.getEdges().stream()
                .anyMatch(e -> e.getSourceId().equals("skill-spring-boot")
                        && e.getTargetId().equals("project-0")
                        && "DEMONSTRATED_IN".equals(e.getRelation()));
        assertTrue(hasSpringEdge);

        // Skill "Docker" validated in Experience 0 ("Software Engineer implementing Docker containers...")
        boolean hasDockerEdge = graph.getEdges().stream()
                .anyMatch(e -> e.getSourceId().equals("skill-docker")
                        && e.getTargetId().equals("experience-0")
                        && "VALIDATED_IN".equals(e.getRelation()));
        assertTrue(hasDockerEdge);

        // Certification 0 ("AWS Certified Solutions Architect") strengthens Skill "AWS"
        boolean hasAwsEdge = graph.getEdges().stream()
                .anyMatch(e -> e.getSourceId().equals("certification-0")
                        && e.getTargetId().equals("skill-aws")
                        && "STRENGTHENS".equals(e.getRelation()));
        assertTrue(hasAwsEdge);

        // Traverse query validations
        Map<String, List<String>> queryResults = graph.getQueryResults();

        // 1. Skills unsupported by projects (Docker is listed in skills, but not found in project descriptions)
        assertTrue(queryResults.containsKey("skillsUnsupportedByProjects"));
        assertTrue(queryResults.get("skillsUnsupportedByProjects").contains("Docker"));
        // Spring Boot and AWS should be supported by projects
        assertFalse(queryResults.get("skillsUnsupportedByProjects").contains("Spring Boot"));
        assertFalse(queryResults.get("skillsUnsupportedByProjects").contains("AWS"));

        // 2. Projects demonstrating Spring Boot
        assertTrue(queryResults.containsKey("projectsDemonstratingSpringBoot"));
        assertTrue(queryResults.get("projectsDemonstratingSpringBoot").stream()
                .anyMatch(label -> label.contains("Web portal built in Java and Spring Boot")));

        // 3. Experiences validating Docker
        assertTrue(queryResults.containsKey("experiencesValidatingDocker"));
        assertTrue(queryResults.get("experiencesValidatingDocker").stream()
                .anyMatch(label -> label.contains("Docker containers for services")));

        // 4. Certifications strengthening AWS
        assertTrue(queryResults.containsKey("certificationsStrengtheningAWS"));
        assertTrue(queryResults.get("certificationsStrengtheningAWS").stream()
                .anyMatch(label -> label.contains("AWS Certified Solutions Architect")));
    }

    @Test
    void testBuildGraphWithNullResume() {
        KnowledgeGraphDTO graph = knowledgeGraphService.buildGraph(null);
        assertNotNull(graph);
        assertTrue(graph.getNodes().isEmpty());
        assertTrue(graph.getEdges().isEmpty());
    }
}
