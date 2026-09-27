package com.aryaman.resume_analyzer.v2.insights;

import com.aryaman.resume_analyzer.v2.dto.RecommendationDTO;
import org.springframework.stereotype.Service;

@Service
public class HiringRecommendationService {

    public RecommendationDTO evaluateHiringVerdict(RecommendationDTO aiRecommendation, double finalAtsScore) {
        if (aiRecommendation == null) {
            return RecommendationDTO.builder()
                    .verdict("Consider")
                    .reasoning("No explicit recommendation returned from reasoning layer.")
                    .build();
        }

        String verdict = aiRecommendation.getVerdict();
        String reasoning = aiRecommendation.getReasoning();

        // Safe Guard calibrator based on deterministic score thresholds
        if (finalAtsScore < 45.0) {
            if ("Strong Hire".equalsIgnoreCase(verdict) || "Hire".equalsIgnoreCase(verdict)) {
                verdict = "Needs Improvement";
                reasoning = "[SYSTEM CALIBRATED: Low ATS Score (" + finalAtsScore + "%)] " + reasoning;
            }
        } else if (finalAtsScore > 85.0) {
            if ("Reject".equalsIgnoreCase(verdict)) {
                verdict = "Consider";
                reasoning = "[SYSTEM CALIBRATED: High ATS Score (" + finalAtsScore + "%)] " + reasoning;
            }
        }

        return RecommendationDTO.builder()
                .verdict(verdict)
                .reasoning(reasoning)
                .build();
    }
}
