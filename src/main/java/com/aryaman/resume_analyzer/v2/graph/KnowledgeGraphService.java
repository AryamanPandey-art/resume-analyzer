package com.aryaman.resume_analyzer.v2.graph;

import com.aryaman.resume_analyzer.v2.dto.KnowledgeEdge;
import com.aryaman.resume_analyzer.v2.dto.KnowledgeGraphDTO;
import com.aryaman.resume_analyzer.v2.dto.KnowledgeNode;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class KnowledgeGraphService {

    public KnowledgeGraphDTO buildGraph(StructuredResumeDTO resume) {
        if (resume == null) {
            return KnowledgeGraphDTO.builder()
                    .nodes(new ArrayList<>())
                    .edges(new ArrayList<>())
                    .queryResults(new HashMap<>())
                    .build();
        }

        List<KnowledgeNode> nodes = new ArrayList<>();
        List<KnowledgeEdge> edges = new ArrayList<>();

        // 1. Generate Nodes
        // Skills
        List<String> skills = resume.getSkills() != null && resume.getSkills().getValue() != null
                ? resume.getSkills().getValue() : new ArrayList<>();
        for (String skill : skills) {
            String cleanId = "skill-" + skill.replaceAll("[^a-zA-Z0-9]", "-").toLowerCase();
            nodes.add(KnowledgeNode.builder()
                    .id(cleanId)
                    .type("SKILL")
                    .label(skill)
                    .properties(Map.of())
                    .build());
        }

        // Projects
        List<String> projects = resume.getProjects() != null && resume.getProjects().getValue() != null
                ? resume.getProjects().getValue() : new ArrayList<>();
        for (int i = 0; i < projects.size(); i++) {
            nodes.add(KnowledgeNode.builder()
                    .id("project-" + i)
                    .type("PROJECT")
                    .label(projects.get(i))
                    .properties(Map.of())
                    .build());
        }

        // Experiences
        List<String> experiences = resume.getExperience() != null && resume.getExperience().getValue() != null
                ? resume.getExperience().getValue() : new ArrayList<>();
        for (int i = 0; i < experiences.size(); i++) {
            nodes.add(KnowledgeNode.builder()
                    .id("experience-" + i)
                    .type("EXPERIENCE")
                    .label(experiences.get(i))
                    .properties(Map.of())
                    .build());
        }

        // Education
        List<String> education = resume.getEducation() != null && resume.getEducation().getValue() != null
                ? resume.getEducation().getValue() : new ArrayList<>();
        for (int i = 0; i < education.size(); i++) {
            nodes.add(KnowledgeNode.builder()
                    .id("education-" + i)
                    .type("EDUCATION")
                    .label(education.get(i))
                    .properties(Map.of())
                    .build());
        }

        // Certifications
        List<String> certifications = resume.getCertifications() != null && resume.getCertifications().getValue() != null
                ? resume.getCertifications().getValue() : new ArrayList<>();
        for (int i = 0; i < certifications.size(); i++) {
            nodes.add(KnowledgeNode.builder()
                    .id("certification-" + i)
                    .type("CERTIFICATION")
                    .label(certifications.get(i))
                    .properties(Map.of())
                    .build());
        }

        // 2. Generate Edges (Deterministic relationship extraction)
        for (KnowledgeNode skillNode : nodes.stream().filter(n -> "SKILL".equals(n.getType())).collect(Collectors.toList())) {
            String skill = skillNode.getLabel();
            Pattern wordPattern = Pattern.compile("(?i)\\b" + Pattern.quote(skill) + "\\b");

            // SKILL demonstrated in PROJECT
            for (KnowledgeNode projNode : nodes.stream().filter(n -> "PROJECT".equals(n.getType())).collect(Collectors.toList())) {
                if (wordPattern.matcher(projNode.getLabel()).find()) {
                    edges.add(KnowledgeEdge.builder()
                            .sourceId(skillNode.getId())
                            .targetId(projNode.getId())
                            .relation("DEMONSTRATED_IN")
                            .build());
                }
            }

            // SKILL validated in EXPERIENCE
            for (KnowledgeNode expNode : nodes.stream().filter(n -> "EXPERIENCE".equals(n.getType())).collect(Collectors.toList())) {
                if (wordPattern.matcher(expNode.getLabel()).find()) {
                    edges.add(KnowledgeEdge.builder()
                            .sourceId(skillNode.getId())
                            .targetId(expNode.getId())
                            .relation("VALIDATED_IN")
                            .build());
                }
            }

            // CERTIFICATION strengthens SKILL
            for (KnowledgeNode certNode : nodes.stream().filter(n -> "CERTIFICATION".equals(n.getType())).collect(Collectors.toList())) {
                if (certNode.getLabel().toLowerCase().contains(skill.toLowerCase())) {
                    edges.add(KnowledgeEdge.builder()
                            .sourceId(certNode.getId())
                            .targetId(skillNode.getId())
                            .relation("STRENGTHENS")
                            .build());
                }
            }
        }

        // 3. Run Traversal Queries
        Map<String, List<String>> queryResults = new LinkedHashMap<>();

        // Q1: Which skills are unsupported by projects? (Skills that have no DEMONSTRATED_IN edges to projects)
        Set<String> sourceIdsWithProjects = edges.stream()
                .filter(e -> "DEMONSTRATED_IN".equals(e.getRelation()))
                .map(KnowledgeEdge::getSourceId)
                .collect(Collectors.toSet());

        List<String> unsupportedSkills = nodes.stream()
                .filter(n -> "SKILL".equals(n.getType()) && !sourceIdsWithProjects.contains(n.getId()))
                .map(KnowledgeNode::getLabel)
                .collect(Collectors.toList());
        queryResults.put("skillsUnsupportedByProjects", unsupportedSkills);

        // Q2: Which projects demonstrate Spring Boot?
        List<String> springBootProjects = new ArrayList<>();
        for (KnowledgeNode projNode : nodes.stream().filter(n -> "PROJECT".equals(n.getType())).collect(Collectors.toList())) {
            boolean demonstrates = edges.stream()
                    .anyMatch(e -> e.getTargetId().equals(projNode.getId())
                            && "DEMONSTRATED_IN".equals(e.getRelation())
                            && e.getSourceId().contains("spring-boot"))
                    || projNode.getLabel().toLowerCase().contains("spring boot");
            if (demonstrates) {
                springBootProjects.add(projNode.getLabel());
            }
        }
        queryResults.put("projectsDemonstratingSpringBoot", springBootProjects);

        // Q3: Which experiences validate Docker?
        List<String> dockerExperiences = new ArrayList<>();
        for (KnowledgeNode expNode : nodes.stream().filter(n -> "EXPERIENCE".equals(n.getType())).collect(Collectors.toList())) {
            boolean validates = edges.stream()
                    .anyMatch(e -> e.getTargetId().equals(expNode.getId())
                            && "VALIDATED_IN".equals(e.getRelation())
                            && e.getSourceId().contains("docker"))
                    || expNode.getLabel().toLowerCase().contains("docker");
            if (validates) {
                dockerExperiences.add(expNode.getLabel());
            }
        }
        queryResults.put("experiencesValidatingDocker", dockerExperiences);

        // Q4: Which certifications strengthen AWS?
        List<String> awsCertifications = new ArrayList<>();
        for (KnowledgeNode certNode : nodes.stream().filter(n -> "CERTIFICATION".equals(n.getType())).collect(Collectors.toList())) {
            boolean strengthensAws = edges.stream()
                    .anyMatch(e -> e.getSourceId().equals(certNode.getId())
                            && "STRENGTHENS".equals(e.getRelation())
                            && e.getTargetId().contains("aws"))
                    || certNode.getLabel().toLowerCase().contains("aws");
            if (strengthensAws) {
                awsCertifications.add(certNode.getLabel());
            }
        }
        queryResults.put("certificationsStrengtheningAWS", awsCertifications);

        return KnowledgeGraphDTO.builder()
                .nodes(nodes)
                .edges(edges)
                .queryResults(queryResults)
                .build();
    }
}
