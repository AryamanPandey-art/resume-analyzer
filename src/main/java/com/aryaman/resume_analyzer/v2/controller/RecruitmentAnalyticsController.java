package com.aryaman.resume_analyzer.v2.controller;

import com.aryaman.resume_analyzer.v2.analytics.RecruitmentAnalyticsService;
import com.aryaman.resume_analyzer.v2.dto.AnalyticsDashboardDTO;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/v2/recruitment")
public class RecruitmentAnalyticsController {

    private final RecruitmentAnalyticsService analyticsService;

    public RecruitmentAnalyticsController(RecruitmentAnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @PostMapping("/dashboard")
    public ResponseEntity<?> getRecruitmentDashboard(
            @RequestParam("files") MultipartFile[] files,
            @RequestParam(value = "jobDescription", required = false) String jobDescription) {
        try {
            if (files == null || files.length == 0) {
                return ResponseEntity.badRequest().body("Resumes files list must not be empty");
            }
            AnalyticsDashboardDTO dashboard = analyticsService.generateDashboard(files, jobDescription);
            return ResponseEntity.ok(dashboard);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to generate recruitment dashboard analytics: " + e.getMessage());
        }
    }
}
