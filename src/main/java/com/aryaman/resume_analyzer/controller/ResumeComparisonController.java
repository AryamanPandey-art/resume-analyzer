package com.aryaman.resume_analyzer.controller;

import com.aryaman.resume_analyzer.dto.ATSResponseDTO;
import com.aryaman.resume_analyzer.entity.ResumeComparison;
import com.aryaman.resume_analyzer.entity.User;
import com.aryaman.resume_analyzer.repository.ResumeComparisonRepository;
import com.aryaman.resume_analyzer.repository.UserRepository;
import com.aryaman.resume_analyzer.service.AIService;
import com.aryaman.resume_analyzer.service.PdfService;
import com.aryaman.resume_analyzer.service.ResumeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/resume/compare")
public class ResumeComparisonController {

    private final ResumeService resumeService;
    private final PdfService pdfService;
    private final AIService aiService;
    private final UserRepository userRepository;
    private final ResumeComparisonRepository resumeComparisonRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ResumeComparisonController(
            ResumeService resumeService,
            PdfService pdfService,
            AIService aiService,
            UserRepository userRepository,
            ResumeComparisonRepository resumeComparisonRepository) {
        this.resumeService = resumeService;
        this.pdfService = pdfService;
        this.aiService = aiService;
        this.userRepository = userRepository;
        this.resumeComparisonRepository = resumeComparisonRepository;
    }

    private User getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            String username = auth.getName();
            return userRepository.findByUsername(username).orElse(null);
        }
        return null;
    }

    private ATSResponseDTO analyzeText(String resumeText, int pageCount, String jobDescription) {
        com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis = resumeService.analyzeFormatting(resumeText, pageCount);
        return analyzeText(resumeText, pageCount, jobDescription, formattingAnalysis);
    }

    private ATSResponseDTO analyzeText(String resumeText, int pageCount, String jobDescription, com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis) {
        List<String> resumeSkills = resumeService.extractSkills(resumeText);
        List<String> jobSkills = resumeService.extractSkillsFromJobDescription(jobDescription);
        List<String> missingSkills = resumeService.getMissingSkills(resumeSkills, jobSkills);
        List<String> detectedSections = resumeService.detectSections(resumeText);

        int atsScore = resumeService.calculateATSScore(resumeSkills, jobSkills, resumeText);
        int matchScore = resumeService.calculateMatchScore(resumeSkills, jobSkills);
        int projectsScore = resumeService.calculateProjectScore(resumeText);

        int sectionsScore = formattingAnalysis.getFormattingScore();

        ATSResponseDTO dto = new ATSResponseDTO(
                atsScore,
                matchScore,
                matchScore,
                projectsScore,
                sectionsScore,
                matchScore,
                resumeSkills,
                missingSkills,
                detectedSections,
                "",
                resumeText,
                resumeService.calculateStrength(atsScore),
                formattingAnalysis
        );
        resumeService.populateUpgradedStats(dto, resumeText, jobDescription);
        return dto;
    }

    @PostMapping("/resumes")
    public ResponseEntity<?> compareResumes(
            @RequestParam("fileA") MultipartFile fileA,
            @RequestParam("fileB") MultipartFile fileB,
            @RequestParam(value = "jobDescription", required = false) String jobDescriptionText,
            @RequestParam(value = "fileJD", required = false) MultipartFile fileJD) {
        long startTime = System.currentTimeMillis();
        System.out.println("[Compare Resumes] Request started.");
        try {
            long pdfStartTime = System.currentTimeMillis();
            CompletableFuture<com.aryaman.resume_analyzer.dto.ExtractedPdf> extractAFuture = CompletableFuture.supplyAsync(() -> { try { return pdfService.extractData(fileA); } catch(Exception e) { throw new RuntimeException(e); } });
            CompletableFuture<com.aryaman.resume_analyzer.dto.ExtractedPdf> extractBFuture = CompletableFuture.supplyAsync(() -> { try { return pdfService.extractData(fileB); } catch(Exception e) { throw new RuntimeException(e); } });
            CompletableFuture<String> extractJdFuture = CompletableFuture.supplyAsync(() -> {
                try {
                    String jdTextLocal = (jobDescriptionText != null) ? jobDescriptionText : "";
                    if (fileJD != null && !fileJD.isEmpty()) jdTextLocal += "\n" + pdfService.extractText(fileJD);
                    return jdTextLocal;
                } catch(Exception e) { throw new RuntimeException(e); }
            });

            CompletableFuture.allOf(extractAFuture, extractBFuture, extractJdFuture).join();
            com.aryaman.resume_analyzer.dto.ExtractedPdf extractedA = extractAFuture.get();
            com.aryaman.resume_analyzer.dto.ExtractedPdf extractedB = extractBFuture.get();
            String jdText = extractJdFuture.get();

            String textA = extractedA.getText();
            String textB = extractedB.getText();
            String nameA = fileA.getOriginalFilename().replace(".pdf", "");
            String nameB = fileB.getOriginalFilename().replace(".pdf", "");
            System.out.println("[Compare Resumes] PDF extraction completed in " + (System.currentTimeMillis() - pdfStartTime) + " ms.");

            long atsStartTime = System.currentTimeMillis();
            CompletableFuture<ATSResponseDTO> analysisAFuture = CompletableFuture.supplyAsync(() -> analyzeText(textA, extractedA.getPageCount(), jdText));
            CompletableFuture<ATSResponseDTO> analysisBFuture = CompletableFuture.supplyAsync(() -> analyzeText(textB, extractedB.getPageCount(), jdText));
            CompletableFuture<String> geminiFuture = CompletableFuture.supplyAsync(() -> aiService.compareResumesJson(textA, textB, jdText));

            CompletableFuture.allOf(analysisAFuture, analysisBFuture, geminiFuture).join();
            ATSResponseDTO analysisA = analysisAFuture.get();
            ATSResponseDTO analysisB = analysisBFuture.get();
            System.out.println("[Compare Resumes] ATS analysis and Keyword matching completed in " + (System.currentTimeMillis() - atsStartTime) + " ms.");

            // Determine winners
            Map<String, String> winners = new HashMap<>();
            winners.put("atsScore", getWinner(nameA, analysisA.getAtsScore(), nameB, analysisB.getAtsScore()));
            winners.put("matchScore", getWinner(nameA, analysisA.getMatchScore(), nameB, analysisB.getMatchScore()));
            winners.put("skillsScore", getWinner(nameA, analysisA.getSkillsScore(), nameB, analysisB.getSkillsScore()));
            winners.put("projectsScore", getWinner(nameA, analysisA.getProjectsScore(), nameB, analysisB.getProjectsScore()));
            winners.put("sectionsScore", getWinner(nameA, analysisA.getSectionsScore(), nameB, analysisB.getSectionsScore()));

            long geminiStartTime = System.currentTimeMillis();
            String summaryJson = geminiFuture.get();
            System.out.println("[Compare Resumes] Gemini evaluation completed in " + (System.currentTimeMillis() - geminiStartTime) + " ms.");

            Map<String, Object> geminiData = new HashMap<>();
            try {
                geminiData = objectMapper.readValue(summaryJson, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {});
            } catch (Exception e) {
                System.err.println("Failed to parse Gemini JSON: " + e.getMessage());
            }

            Map<String, Object> candidateAGemini = (Map<String, Object>) geminiData.getOrDefault("candidateA", new HashMap<>());
            Map<String, Object> candidateBGemini = (Map<String, Object>) geminiData.getOrDefault("candidateB", new HashMap<>());
            String summaryText = (String) geminiData.getOrDefault("summary", "Comparison complete.");

            // Package comparison details
            Map<String, Object> comparisonData = new HashMap<>();
            comparisonData.put("candidateA", Map.ofEntries(
                    Map.entry("name", nameA),
                    Map.entry("atsScore", analysisA.getAtsScore()),
                    Map.entry("matchScore", analysisA.getMatchScore()),
                    Map.entry("skillsScore", analysisA.getSkillsScore()),
                    Map.entry("projectsScore", analysisA.getProjectsScore()),
                    Map.entry("sectionsScore", analysisA.getSectionsScore()),
                    Map.entry("skills", analysisA.getSkills()),
                    Map.entry("missingSkills", analysisA.getMissingSkills()),
                    Map.entry("strengths", candidateAGemini.getOrDefault("strengths", new ArrayList<>())),
                    Map.entry("weaknesses", candidateAGemini.getOrDefault("weaknesses", new ArrayList<>())),
                    // Deterministic probability calculation
                    Map.entry("interviewProbability", (int) Math.round(analysisA.getAtsScore() * 0.5 + analysisA.getMatchScore() * 0.3 + analysisA.getProjectsScore() * 0.2)),
                    Map.entry("recruiterRecommendation", candidateAGemini.getOrDefault("recruiterRecommendation", "N/A"))
            ));
            comparisonData.put("candidateB", Map.ofEntries(
                    Map.entry("name", nameB),
                    Map.entry("atsScore", analysisB.getAtsScore()),
                    Map.entry("matchScore", analysisB.getMatchScore()),
                    Map.entry("skillsScore", analysisB.getSkillsScore()),
                    Map.entry("projectsScore", analysisB.getProjectsScore()),
                    Map.entry("sectionsScore", analysisB.getSectionsScore()),
                    Map.entry("skills", analysisB.getSkills()),
                    Map.entry("missingSkills", analysisB.getMissingSkills()),
                    Map.entry("strengths", candidateBGemini.getOrDefault("strengths", new ArrayList<>())),
                    Map.entry("weaknesses", candidateBGemini.getOrDefault("weaknesses", new ArrayList<>())),
                    Map.entry("interviewProbability", (int) Math.round(analysisB.getAtsScore() * 0.5 + analysisB.getMatchScore() * 0.3 + analysisB.getProjectsScore() * 0.2)),
                    Map.entry("recruiterRecommendation", candidateBGemini.getOrDefault("recruiterRecommendation", "N/A"))
            ));
            comparisonData.put("winners", winners);
            comparisonData.put("summary", summaryText);
            comparisonData.put("jobDescription", jdText);

            String jsonData = objectMapper.writeValueAsString(comparisonData);

            User user = getCurrentUser();
            if (user != null) {
                ResumeComparison comparison = ResumeComparison.builder()
                        .type("RESUME_VS_RESUME")
                        .title("Comparison: " + nameA + " vs " + nameB)
                        .summary(summaryText)
                        .data(jsonData)
                        .user(user)
                        .build();
                resumeComparisonRepository.save(comparison);
            }

            System.out.println("[Compare Resumes] Total request completed in " + (System.currentTimeMillis() - startTime) + " ms.");
            return ResponseEntity.ok(comparisonData);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Comparison failed: " + e.getMessage());
        }
    }

    @PostMapping("/jds")
    public ResponseEntity<?> compareJds(
            @RequestParam("resume") MultipartFile resumeFile,
            @RequestParam("jds") List<MultipartFile> jdFiles) {
        long startTime = System.currentTimeMillis();
        System.out.println("[Compare JDs] Request started for " + jdFiles.size() + " JDs.");
        try {
            long pdfStartTime = System.currentTimeMillis();
            com.aryaman.resume_analyzer.dto.ExtractedPdf extractedResume = pdfService.extractData(resumeFile);
            String resumeText = extractedResume.getText();
            String candidateName = resumeFile.getOriginalFilename().replace(".pdf", "");
            System.out.println("[Compare JDs] Resume extraction completed in " + (System.currentTimeMillis() - pdfStartTime) + " ms.");

            long formatStartTime = System.currentTimeMillis();
            com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis = resumeService.analyzeFormatting(resumeText, extractedResume.getPageCount());
            System.out.println("[Compare JDs] Resume formatting analysis completed in " + (System.currentTimeMillis() - formatStartTime) + " ms.");

            Map<String, String> jdTexts = new java.util.concurrent.ConcurrentHashMap<>();

            List<Map<String, Object>> ranks = jdFiles.parallelStream().map(jdFile -> {
                try {
                    long threadStartTime = System.currentTimeMillis();
                    String jdName = jdFile.getOriginalFilename().replace(".pdf", "");
                    String jdText = pdfService.extractText(jdFile);
                    jdTexts.put(jdName, jdText);
                    long atsStartTime = System.currentTimeMillis();
                    ATSResponseDTO analysis = analyzeText(resumeText, extractedResume.getPageCount(), jdText, formattingAnalysis);
                    int companyFit = (int) Math.round((analysis.getMatchScore() * 0.6) + (analysis.getProjectsScore() * 0.4));
                    System.out.println("[Compare JDs] JD extraction + ATS analysis for " + jdName + " completed in " + (System.currentTimeMillis() - atsStartTime) + " ms.");

                    // Deterministic Interview Probability based on scoring factors
                    int interviewProbability = (int) Math.round((analysis.getAtsScore() * 0.5) + (analysis.getMatchScore() * 0.3) + (analysis.getProjectsScore() * 0.2));

                    Map<String, Object> map = new HashMap<>();
                    map.put("jdName", jdName);
                    map.put("score", analysis.getAtsScore());
                    map.put("match", analysis.getMatchScore());
                    map.put("skills", analysis.getSkillsScore());
                    map.put("projects", analysis.getProjectsScore());
                    map.put("sections", analysis.getSectionsScore());
                    map.put("companyFit", companyFit);
                    map.put("interviewProbability", interviewProbability);
                    return map;
                } catch (Exception e) {
                    throw new RuntimeException(e);
                }
            }).collect(Collectors.toList());

            long geminiStartTime = System.currentTimeMillis();
            String bulkJson = aiService.evaluateMultipleJdsJson(jdTexts, candidateName, resumeText);
            Map<String, Object> aiMap = new HashMap<>();
            try { aiMap = objectMapper.readValue(bulkJson, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}); } catch (Exception e) {}
            System.out.println("[Compare JDs] Batched Gemini evaluation completed in " + (System.currentTimeMillis() - geminiStartTime) + " ms.");

            for (Map<String, Object> rank : ranks) {
                String jdName = (String) rank.get("jdName");
                Map<String, Object> jdAiMap = (Map<String, Object>) aiMap.getOrDefault(jdName, new HashMap<>());
                rank.put("systemVerdict", jdAiMap.getOrDefault("systemVerdict", "Evaluation completed."));
            }

            ranks.sort((r1, r2) -> Integer.compare((int) r2.get("score"), (int) r1.get("score")));

            String bestFit = ranks.isEmpty() ? "N/A" : (String) ranks.get(0).get("jdName");

            Map<String, Object> comparisonData = new HashMap<>();
            comparisonData.put("candidateName", candidateName);
            comparisonData.put("ranks", ranks);
            comparisonData.put("bestFit", bestFit);

            String jsonData = objectMapper.writeValueAsString(comparisonData);

            User user = getCurrentUser();
            if (user != null) {
                ResumeComparison comparison = ResumeComparison.builder()
                        .type("RESUME_VS_MULTIPLE_JD")
                        .title("JD Fit Check for " + candidateName)
                        .summary("Best matching role: " + bestFit)
                        .data(jsonData)
                        .user(user)
                        .build();
                resumeComparisonRepository.save(comparison);
            }

            System.out.println("[Compare JDs] Total request completed in " + (System.currentTimeMillis() - startTime) + " ms.");
            return ResponseEntity.ok(comparisonData);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("JD Ranking failed: " + e.getMessage());
        }
    }

    @PostMapping("/candidates")
    public ResponseEntity<?> compareCandidates(
            @RequestParam("jd") MultipartFile jdFile,
            @RequestParam("resumes") List<MultipartFile> resumeFiles) {
        long startTime = System.currentTimeMillis();
        System.out.println("[Compare Candidates] Request started for " + resumeFiles.size() + " candidates.");
        try {
            long pdfStartTime = System.currentTimeMillis();
            String jdText = pdfService.extractText(jdFile);
            String jdName = jdFile.getOriginalFilename().replace(".pdf", "");
            System.out.println("[Compare Candidates] JD extraction completed in " + (System.currentTimeMillis() - pdfStartTime) + " ms.");

            Map<String, String> candidateTexts = new java.util.concurrent.ConcurrentHashMap<>();

            List<Map<String, Object>> leaderboard = resumeFiles.parallelStream().map(resumeFile -> {
                try {
                    long threadStartTime = System.currentTimeMillis();
                    com.aryaman.resume_analyzer.dto.ExtractedPdf extractedResume = pdfService.extractData(resumeFile);
                    String resumeText = extractedResume.getText();
                    String candidateName = resumeFile.getOriginalFilename().replace(".pdf", "");
                    candidateTexts.put(candidateName, resumeText);

                    long formatStartTime = System.currentTimeMillis();
                    com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis = resumeService.analyzeFormatting(resumeText, extractedResume.getPageCount());

                    long atsStartTime = System.currentTimeMillis();
                    ATSResponseDTO analysis = analyzeText(resumeText, extractedResume.getPageCount(), jdText, formattingAnalysis);
                    System.out.println("[Compare Candidates] PDF Extr. + ATS analysis for " + candidateName + " completed in " + (System.currentTimeMillis() - atsStartTime) + " ms.");

                    // Deterministic Interview Probability
                    int interviewProbability = (int) Math.round((analysis.getAtsScore() * 0.5) + (analysis.getMatchScore() * 0.3) + (analysis.getProjectsScore() * 0.2));

                    Map<String, Object> map = new HashMap<>();
                    map.put("name", candidateName);
                    map.put("score", analysis.getAtsScore());
                    map.put("match", analysis.getMatchScore());
                    map.put("projects", analysis.getProjectsScore());
                    map.put("sections", analysis.getSectionsScore());
                    map.put("strength", analysis.getStrength());
                    map.put("interviewProbability", interviewProbability);
                    return map;
                } catch (Exception e) {
                    throw new RuntimeException(e);
                }
            }).collect(Collectors.toList());

            long geminiStartTime = System.currentTimeMillis();
            String bulkJson = aiService.evaluateMultipleCandidatesJson(jdText, candidateTexts);
            Map<String, Object> aiMap = new HashMap<>();
            try { aiMap = objectMapper.readValue(bulkJson, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}); } catch (Exception e) {}
            System.out.println("[Compare Candidates] Batched Gemini evaluation completed in " + (System.currentTimeMillis() - geminiStartTime) + " ms.");

            for (Map<String, Object> candidate : leaderboard) {
                String candidateName = (String) candidate.get("name");
                Map<String, Object> candidateAiMap = (Map<String, Object>) aiMap.getOrDefault(candidateName, new HashMap<>());
                candidate.put("systemVerdict", candidateAiMap.getOrDefault("systemVerdict", "Review required"));
            }

            leaderboard.sort((c1, c2) -> Integer.compare((int) c2.get("score"), (int) c1.get("score")));

            Map<String, Object> comparisonData = new HashMap<>();
            comparisonData.put("jdName", jdName);
            comparisonData.put("leaderboard", leaderboard);

            String jsonData = objectMapper.writeValueAsString(comparisonData);

            User user = getCurrentUser();
            if (user != null) {
                ResumeComparison comparison = ResumeComparison.builder()
                        .type("MULTIPLE_RESUME_VS_JD")
                        .title("Candidate Leaderboard for " + jdName)
                        .summary("Top Candidate: " + (leaderboard.isEmpty() ? "N/A" : leaderboard.get(0).get("name")))
                        .data(jsonData)
                        .user(user)
                        .build();
                resumeComparisonRepository.save(comparison);
            }

            System.out.println("[Compare Candidates] Total request completed in " + (System.currentTimeMillis() - startTime) + " ms.");
            return ResponseEntity.ok(comparisonData);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Candidate Leaderboard failed: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
        }

        List<ResumeComparison> list = resumeComparisonRepository.findByUserOrderByCreatedAtDesc(user);
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteComparison(@PathVariable Long id) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
        }

        Optional<ResumeComparison> comparisonOpt = resumeComparisonRepository.findById(id);
        if (comparisonOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Comparison not found");
        }

        ResumeComparison comparison = comparisonOpt.get();
        if (comparison.getUser() == null || !comparison.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        resumeComparisonRepository.delete(comparison);
        return ResponseEntity.ok("Comparison deleted successfully");
    }

    private String getWinner(String nameA, int scoreA, String nameB, int scoreB) {
        if (scoreA > scoreB) return nameA;
        if (scoreB > scoreA) return nameB;
        return "Tie";
    }
}
