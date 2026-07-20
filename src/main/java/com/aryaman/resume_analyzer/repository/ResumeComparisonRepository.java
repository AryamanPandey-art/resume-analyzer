package com.aryaman.resume_analyzer.repository;

import com.aryaman.resume_analyzer.entity.ResumeComparison;
import com.aryaman.resume_analyzer.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResumeComparisonRepository extends JpaRepository<ResumeComparison, Long> {
    List<ResumeComparison> findByUserOrderByCreatedAtDesc(User user);
}
