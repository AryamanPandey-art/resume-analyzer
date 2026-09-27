package com.aryaman.resume_analyzer.v2.controller;

import com.aryaman.resume_analyzer.v2.dto.ExplainableATSReport;
import com.aryaman.resume_analyzer.v2.dto.KnowledgeGraphDTO;
import com.aryaman.resume_analyzer.v2.dto.RecruiterInsightsDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import com.aryaman.resume_analyzer.v2.graph.KnowledgeGraphService;
import com.aryaman.resume_analyzer.v2.pipeline.ResumeAnalysisPipeline;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v2/resume")
public class ResumeV2Controller {

    private final ResumeAnalysisPipeline pipeline;
    private final KnowledgeGraphService knowledgeGraphService;

    public ResumeV2Controller(
            ResumeAnalysisPipeline pipeline,
            KnowledgeGraphService knowledgeGraphService) {
        this.pipeline = pipeline;
        this.knowledgeGraphService = knowledgeGraphService;
    }

    @PostMapping("/parse")
    public ResponseEntity<?> parseResume(@RequestParam("file") MultipartFile file) {
        try {
            StructuredResumeDTO dto = pipeline.parse(file);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to parse resume: " + e.getMessage());
        }
    }

    @PostMapping("/explain")
    public ResponseEntity<?> explainResume(
            @RequestBody StructuredResumeDTO resume,
            @RequestParam(value = "jobDescription", required = false) String jobDescription) {
        try {
            if (resume == null) {
                return ResponseEntity.badRequest().body("Resume content must not be null");
            }
            ExplainableATSReport explanationReport = pipeline.explain(resume, jobDescription);
            return ResponseEntity.ok(explanationReport);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to generate explainable ATS report: " + e.getMessage());
        }
    }

    @PostMapping("/recruiter-insights")
    public ResponseEntity<?> getRecruiterInsights(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "jobDescription", required = false) String jobDescription) {
        try {
            StructuredResumeDTO resumeDto = pipeline.parse(file);
            RecruiterInsightsDTO insights = pipeline.generateInsights(resumeDto, jobDescription);
            return ResponseEntity.ok(insights);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to generate recruiter insights: " + e.getMessage());
        }
    }

    @PostMapping("/knowledge-graph")
    public ResponseEntity<?> getKnowledgeGraph(@RequestBody StructuredResumeDTO resume) {
        try {
            if (resume == null) {
                return ResponseEntity.badRequest().body("Resume content must not be null");
            }
            KnowledgeGraphDTO graph = knowledgeGraphService.buildGraph(resume);
            return ResponseEntity.ok(graph);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to generate knowledge graph: " + e.getMessage());
        }
    }
}
