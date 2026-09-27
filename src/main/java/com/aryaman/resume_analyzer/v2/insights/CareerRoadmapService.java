package com.aryaman.resume_analyzer.v2.insights;

import com.aryaman.resume_analyzer.v2.dto.CareerRoadmapDTO;
import com.aryaman.resume_analyzer.v2.dto.ImprovementSuggestionDTO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class CareerRoadmapService {

    public CareerRoadmapDTO buildRoadmap(CareerRoadmapDTO aiRoadmap, Map<String, Double> simulations) {
        if (aiRoadmap == null) {
            return CareerRoadmapDTO.builder()
                    .next2Weeks(new ArrayList<>())
                    .nextMonth(new ArrayList<>())
                    .next3Months(new ArrayList<>())
                    .next6Months(new ArrayList<>())
                    .build();
        }

        // Standardize and calculate simulated ATS gains deterministically
        mapSimulationGains(aiRoadmap.getNext2Weeks(), simulations);
        mapSimulationGains(aiRoadmap.getNextMonth(), simulations);
        mapSimulationGains(aiRoadmap.getNext3Months(), simulations);
        mapSimulationGains(aiRoadmap.getNext6Months(), simulations);

        return aiRoadmap;
    }

    private void mapSimulationGains(List<ImprovementSuggestionDTO> list, Map<String, Double> simulations) {
        if (list == null) return;

        double currentAts = simulations.getOrDefault("Current ATS", 0.0);
        double dockerGain = Math.max(0.0, simulations.getOrDefault("If candidate adds Docker", currentAts) - currentAts);
        double awsGain = Math.max(0.0, simulations.getOrDefault("If candidate adds AWS", currentAts) - currentAts);
        double k8sGain = Math.max(0.0, simulations.getOrDefault("If candidate adds Kubernetes", currentAts) - currentAts);
        double projectGain = Math.max(0.0, simulations.getOrDefault("If candidate improves projects", currentAts) - currentAts);

        for (ImprovementSuggestionDTO item : list) {
            String lower = item.getSuggestion().toLowerCase();
            double gain = 1.5; // default fallback gain

            if (lower.contains("docker")) {
                gain = dockerGain > 0 ? dockerGain : 5.0;
            } else if (lower.contains("aws") || lower.contains("cloud") || lower.contains("gcp")) {
                gain = awsGain > 0 ? awsGain : 4.0;
            } else if (lower.contains("kubernetes") || lower.contains("k8s")) {
                gain = k8sGain > 0 ? k8sGain : 5.0;
            } else if (lower.contains("project") || lower.contains("portfolio") || lower.contains("microservice")) {
                gain = projectGain > 0 ? projectGain : 3.0;
            } else if (lower.contains("cert")) {
                gain = 3.0;
            } else if (lower.contains("summary") || lower.contains("header")) {
                gain = 2.0;
            }

            item.setEstimatedAtsGain(Math.round(gain * 10.0) / 10.0);
        }
    }
}
