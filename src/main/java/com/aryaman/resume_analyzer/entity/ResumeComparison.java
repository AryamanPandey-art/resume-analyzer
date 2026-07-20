package com.aryaman.resume_analyzer.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;

@Entity
@Table(name = "resume_comparisons")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeComparison {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private String type; // RESUME_VS_RESUME, RESUME_VS_MULTIPLE_JD, MULTIPLE_RESUME_VS_JD

    @Column(nullable = false)
    private String title;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String summary; // AI Summary or description

    @Lob
    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String data; // JSON representation of the comparison details

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
