package com.aryaman.resume_analyzer.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "resume_analyses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    private String title;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "job_description_id")
    private JobDescription jobDescription;

    private int atsScore;
    private int matchScore;
    private int skillsScore;
    private int projectsScore;
    private int sectionsScore;
    private int keywordsScore;

    // Formatting Diagnostics
    private boolean logicalSectionOrder;
    private boolean adequateSpacing;
    private boolean consistentMargins;
    private boolean clearHeadings;
    private boolean consistentBullets;
    private boolean standardFonts;
    private boolean containsHyperlinks;
    private int pageCount;
    private boolean atsCompatibleLayout;

    private String strength;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String feedback;

    @Lob
    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String resumeText;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "analysis_found_skills", joinColumns = @JoinColumn(name = "analysis_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> foundSkills = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "analysis_missing_skills", joinColumns = @JoinColumn(name = "analysis_id"))
    @Column(name = "skill")
    @Builder.Default
    private List<String> missingSkills = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "analysis_detected_sections", joinColumns = @JoinColumn(name = "analysis_id"))
    @Column(name = "section")
    @Builder.Default
    private List<String> detectedSections = new ArrayList<>();

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
