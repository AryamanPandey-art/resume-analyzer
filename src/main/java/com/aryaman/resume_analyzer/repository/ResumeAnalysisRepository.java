package com.aryaman.resume_analyzer.repository;

import com.aryaman.resume_analyzer.entity.ResumeAnalysis;
import com.aryaman.resume_analyzer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    List<ResumeAnalysis> findByUserOrderByCreatedAtDesc(User user);
}
