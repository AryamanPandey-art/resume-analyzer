package com.aryaman.resume_analyzer.controller;

import com.aryaman.resume_analyzer.dto.ATSResponseDTO;
import com.aryaman.resume_analyzer.dto.ResumeRequestDTO;
import com.aryaman.resume_analyzer.entity.JobDescription;
import com.aryaman.resume_analyzer.entity.ResumeAnalysis;
import com.aryaman.resume_analyzer.entity.User;
import com.aryaman.resume_analyzer.repository.ResumeAnalysisRepository;
import com.aryaman.resume_analyzer.repository.UserRepository;
import com.aryaman.resume_analyzer.service.GeminiService;
import com.aryaman.resume_analyzer.service.PdfService;
import com.aryaman.resume_analyzer.service.ResumeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeService resumeService;
    private final PdfService pdfService;
    private final GeminiService geminiService;
    private final UserRepository userRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;

    public ResumeController(
            ResumeService resumeService,
            PdfService pdfService,
            GeminiService geminiService,
            UserRepository userRepository,
            ResumeAnalysisRepository resumeAnalysisRepository) {

        this.resumeService = resumeService;
        this.pdfService = pdfService;
        this.geminiService = geminiService;
        this.userRepository = userRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
    }

    private User getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            String username = auth.getName();
            return userRepository.findByUsername(username).orElse(null);
        }
        return null;
    }

    @PostMapping("/upload")
    public ATSResponseDTO uploadResume(
            @RequestParam("file") MultipartFile file)
            throws Exception {

        com.aryaman.resume_analyzer.dto.ExtractedPdf extractedPdf = pdfService.extractData(file);
        String resumeText = extractedPdf.getText();
        int pageCount = extractedPdf.getPageCount();

        List<String> foundSkills =
                resumeService.extractSkills(
                        resumeText);

        List<String> detectedSections =
                resumeService.detectSections(
                        resumeText);

        int atsScore =
                resumeService.calculateATSScore(
                        foundSkills,
                        List.of(),
                        resumeText);

        int skillsScore =
                resumeService.calculateGeneralATSScore(
                        foundSkills);

        int projectsScore =
                resumeService.calculateProjectScore(
                        resumeText);

        com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis =
                resumeService.analyzeFormatting(resumeText, pageCount);
        int sectionsScore = formattingAnalysis.getFormattingScore();

        int keywordsScore = 100;

        String strength =
                resumeService.calculateStrength(
                        atsScore);
                        
        String title = file.getOriginalFilename() != null ? file.getOriginalFilename().replace(".pdf", "") + " Audit" : "Resume Audit";

        // Save completed analysis automatically
        ResumeAnalysis analysis = ResumeAnalysis.builder()
                .title(title)
                .atsScore(atsScore)
                .matchScore(0)
                .skillsScore(skillsScore)
                .projectsScore(projectsScore)
                .sectionsScore(sectionsScore)
                .keywordsScore(keywordsScore)
                .foundSkills(foundSkills)
                .missingSkills(List.of())
                .detectedSections(detectedSections)
                .feedback("Click Generate AI Feedback")
                .resumeText(resumeText)
                .strength(strength)
                .logicalSectionOrder(formattingAnalysis.isLogicalSectionOrder())
                .adequateSpacing(formattingAnalysis.isAdequateSpacing())
                .consistentMargins(formattingAnalysis.isConsistentMargins())
                .clearHeadings(formattingAnalysis.isClearHeadings())
                .consistentBullets(formattingAnalysis.isConsistentBullets())
                .standardFonts(formattingAnalysis.isStandardFonts())
                .containsHyperlinks(formattingAnalysis.isContainsHyperlinks())
                .pageCount(formattingAnalysis.getPageCount())
                .atsCompatibleLayout(formattingAnalysis.isAtsCompatibleLayout())
                .user(getCurrentUser())
                .build();

        analysis = resumeAnalysisRepository.save(analysis);

        ATSResponseDTO dto = new ATSResponseDTO(
                analysis.getId(),
                atsScore,
                0,
                skillsScore,
                projectsScore,
                sectionsScore,
                keywordsScore,
                foundSkills,
                List.of(),
                detectedSections,
                analysis.getFeedback(),
                resumeText,
                strength,
                formattingAnalysis
        );
        resumeService.populateUpgradedStats(dto, resumeText, "");
        return dto;
    }

    @PostMapping("/upload-job")
    public String uploadJobDescription(
            @RequestParam("file") MultipartFile file)
            throws Exception {

        return pdfService.extractText(file);
    }

    @PostMapping("/analyze")
    public ATSResponseDTO analyzeResume(
            @RequestBody ResumeRequestDTO request) {

        List<String> resumeSkills =
                resumeService.extractSkills(
                        request.getResumeText());

        List<String> jobSkills =
                resumeService.extractSkillsFromJobDescription(
                        request.getJobDescription());

        List<String> missingSkills =
                resumeService.getMissingSkills(
                        resumeSkills,
                        jobSkills);

        List<String> detectedSections =
                resumeService.detectSections(
                        request.getResumeText());

        int atsScore =
                resumeService.calculateATSScore(
                        resumeSkills,
                        jobSkills,
                        request.getResumeText());

        int matchScore =
                resumeService.calculateMatchScore(
                        resumeSkills,
                        jobSkills);

        int skillsScore =
                matchScore;

        int projectsScore =
                resumeService.calculateProjectScore(
                        request.getResumeText());

        // For string-only requests, we approximate page count based on character length (avg 3500 chars/page)
        int estimatedPageCount = Math.max(1, request.getResumeText().length() / 3500);
        com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO formattingAnalysis =
                resumeService.analyzeFormatting(request.getResumeText(), estimatedPageCount);
        int sectionsScore = formattingAnalysis.getFormattingScore();

        int keywordsScore =
                matchScore;

        String strength =
                resumeService.calculateStrength(
                        atsScore);

        // Persistent JobDescription Entity
        JobDescription jobDescription = JobDescription.builder()
                .text(request.getJobDescription())
                .build();

        String title = "Resume Audit";
        if (request.getResumeFileName() != null && !request.getResumeFileName().isEmpty()) {
            title = request.getResumeFileName().replace(".pdf", "") + " Audit";
        }

        // Save completed analysis automatically
        ResumeAnalysis analysis = ResumeAnalysis.builder()
                .title(title)
                .atsScore(atsScore)
                .matchScore(matchScore)
                .skillsScore(skillsScore)
                .projectsScore(projectsScore)
                .sectionsScore(sectionsScore)
                .keywordsScore(keywordsScore)
                .foundSkills(resumeSkills)
                .missingSkills(missingSkills)
                .detectedSections(detectedSections)
                .feedback("Click Generate AI Feedback")
                .resumeText(request.getResumeText())
                .strength(strength)
                .logicalSectionOrder(formattingAnalysis.isLogicalSectionOrder())
                .adequateSpacing(formattingAnalysis.isAdequateSpacing())
                .consistentMargins(formattingAnalysis.isConsistentMargins())
                .clearHeadings(formattingAnalysis.isClearHeadings())
                .consistentBullets(formattingAnalysis.isConsistentBullets())
                .standardFonts(formattingAnalysis.isStandardFonts())
                .containsHyperlinks(formattingAnalysis.isContainsHyperlinks())
                .pageCount(formattingAnalysis.getPageCount())
                .atsCompatibleLayout(formattingAnalysis.isAtsCompatibleLayout())
                .jobDescription(jobDescription)
                .user(getCurrentUser())
                .build();

        analysis = resumeAnalysisRepository.save(analysis);

        ATSResponseDTO dto = new ATSResponseDTO(
                analysis.getId(),
                atsScore,
                matchScore,
                skillsScore,
                projectsScore,
                sectionsScore,
                keywordsScore,
                resumeSkills,
                missingSkills,
                detectedSections,
                analysis.getFeedback(),
                request.getResumeText(),
                strength,
                formattingAnalysis
        );
        dto.setJobDescription(request.getJobDescription());
        resumeService.populateUpgradedStats(dto, request.getResumeText(), request.getJobDescription());
        return dto;
    }

    @PostMapping("/feedback")
    public String generateFeedback(
            @RequestBody ResumeRequestDTO request) {

        try {
            String feedback = geminiService.generateFeedback(request.getResumeText());
            
            // Link feedback to the most recent analysis automatically
            User user = getCurrentUser();
            List<ResumeAnalysis> analyses;
            if (user != null) {
                analyses = resumeAnalysisRepository.findByUserOrderByCreatedAtDesc(user);
            } else {
                // For guests, look for any matching resume text analysis
                analyses = resumeAnalysisRepository.findAll().stream()
                        .filter(a -> a.getUser() == null && a.getResumeText().equals(request.getResumeText()))
                        .sorted((a1, a2) -> a2.getCreatedAt().compareTo(a1.getCreatedAt()))
                        .collect(Collectors.toList());
            }

            if (!analyses.isEmpty()) {
                ResumeAnalysis analysis = analyses.get(0);
                analysis.setFeedback(feedback);
                resumeAnalysisRepository.save(analysis);
            }

            return feedback;

        } catch (Exception e) {
            return "AI feedback temporarily unavailable.";
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
        }

        List<ResumeAnalysis> analyses = resumeAnalysisRepository.findByUserOrderByCreatedAtDesc(user);
        List<ATSResponseDTO> dtos = analyses.stream()
                .map(a -> {
                    ATSResponseDTO dto = new ATSResponseDTO(
                        a.getId(),
                        a.getAtsScore(),
                        a.getMatchScore(),
                        a.getSkillsScore(),
                        a.getProjectsScore(),
                        a.getSectionsScore(),
                        a.getKeywordsScore(),
                        a.getFoundSkills(),
                        a.getMissingSkills(),
                        a.getDetectedSections(),
                        a.getFeedback(),
                        a.getResumeText(),
                        a.getStrength(),
                        com.aryaman.resume_analyzer.dto.FormattingAnalysisDTO.builder()
                                .logicalSectionOrder(a.isLogicalSectionOrder())
                                .adequateSpacing(a.isAdequateSpacing())
                                .consistentMargins(a.isConsistentMargins())
                                .clearHeadings(a.isClearHeadings())
                                .consistentBullets(a.isConsistentBullets())
                                .standardFonts(a.isStandardFonts())
                                .containsHyperlinks(a.isContainsHyperlinks())
                                .pageCount(a.getPageCount())
                                .atsCompatibleLayout(a.isAtsCompatibleLayout())
                                .formattingScore(a.getSectionsScore())
                                .build()
                    );
                    String jdText = "";
                    if (a.getJobDescription() != null) {
                        dto.setJobDescription(a.getJobDescription().getText());
                        jdText = a.getJobDescription().getText();
                    }
                    resumeService.populateUpgradedStats(dto, a.getResumeText(), jdText);
                    
                    dto.setTitle(a.getTitle() != null ? a.getTitle() : "Audit #" + a.getId());
                    if (a.getCreatedAt() != null) {
                        dto.setCreatedAt(a.getCreatedAt().toString());
                    }
                    
                    return dto;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteAnalysis(@PathVariable Long id) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
        }

        ResumeAnalysis analysis = resumeAnalysisRepository.findById(id).orElse(null);
        if (analysis == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Analysis not found");
        }

        if (analysis.getUser() == null || !analysis.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied");
        }

        resumeAnalysisRepository.delete(analysis);
        return ResponseEntity.ok("Analysis deleted successfully");
    }
}