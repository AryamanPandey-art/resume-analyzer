package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ATSBreakdown;
import com.aryaman.resume_analyzer.v2.dto.ATSReport;
import com.aryaman.resume_analyzer.v2.dto.CategoryExplanation;
import com.aryaman.resume_analyzer.v2.dto.ExplainableATSReport;
import com.aryaman.resume_analyzer.v2.dto.ImprovementSuggestion;
import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class ExplanationService {

    private static final Pattern VALUE_PATTERN = Pattern.compile("^[+-]?(\\d+)");

    public ExplainableATSReport explain(ATSReport report) {
        if (report == null) {
            return null;
        }

        Map<String, CategoryExplanation> categories = new LinkedHashMap<>();
        ATSBreakdown breakdown = report.getBreakdown();
        List<ImprovementSuggestion> allSuggestions = new ArrayList<>();

        if (breakdown != null) {
            categories.put("Skills", explainCategory("Skills", breakdown.getSkillsScore(), allSuggestions));
            categories.put("Experience", explainCategory("Experience", breakdown.getExperienceScore(), allSuggestions));
            categories.put("Education", explainCategory("Education", breakdown.getEducationScore(), allSuggestions));
            categories.put("Projects", explainCategory("Projects", breakdown.getProjectScore(), allSuggestions));
            categories.put("Formatting", explainCategory("Formatting", breakdown.getFormattingScore(), allSuggestions));
            categories.put("Keyword Density", explainCategory("Keyword Density", breakdown.getKeywordDensityScore(), allSuggestions));
            categories.put("Action Verbs", explainCategory("Action Verbs", breakdown.getActionVerbScore(), allSuggestions));
            categories.put("Completeness", explainCategory("Completeness", breakdown.getCompletenessScore(), allSuggestions));
        }

        // Sort improvements by estimated gain descending, select top 5
        List<ImprovementSuggestion> topImprovements = allSuggestions.stream()
                .sorted(Comparator.comparingDouble(ImprovementSuggestion::getEstimatedAtsGain).reversed())
                .limit(5)
                .collect(Collectors.toList());

        // Extract overall strengths (up to 5 key positives) and weaknesses (up to 5 key negatives)
        List<String> overallStrengths = new ArrayList<>();
        List<String> overallWeaknesses = new ArrayList<>();

        for (CategoryExplanation cat : categories.values()) {
            if (cat.getPositiveFindings() != null) {
                overallStrengths.addAll(cat.getPositiveFindings().stream()
                        .map(s -> cleanReasonPrefix(s))
                        .limit(2)
                        .collect(Collectors.toList()));
            }
            if (cat.getNegativeFindings() != null) {
                overallWeaknesses.addAll(cat.getNegativeFindings().stream()
                        .map(s -> cleanReasonPrefix(s))
                        .limit(2)
                        .collect(Collectors.toList()));
            }
        }

        overallStrengths = overallStrengths.stream().distinct().limit(5).collect(Collectors.toList());
        overallWeaknesses = overallWeaknesses.stream().distinct().limit(5).collect(Collectors.toList());

        double topImprovementsSum = topImprovements.stream()
                .mapToDouble(ImprovementSuggestion::getEstimatedAtsGain)
                .sum();
        double estimatedMaxScore = Math.min(100.0, report.getFinalScore() + topImprovementsSum);

        // Generate deterministic recruiter summary
        String candidateName = report.getCandidateName();
        double finalScore = Math.round(report.getFinalScore() * 10.0) / 10.0;
        String strength = report.getStrength();
        String recruiterSummary = generateRecruiterSummary(candidateName, finalScore, strength, overallStrengths, topImprovements);

        return ExplainableATSReport.builder()
                .candidateName(candidateName)
                .finalScore(finalScore)
                .strength(strength)
                .overallRecruiterSummary(recruiterSummary)
                .overallStrengths(overallStrengths)
                .overallWeaknesses(overallWeaknesses)
                .topImprovements(topImprovements)
                .estimatedMaxScore(Math.round(estimatedMaxScore * 10.0) / 10.0)
                .categories(categories)
                .build();
    }

    private CategoryExplanation explainCategory(String categoryName, ScoreResult result, List<ImprovementSuggestion> allSuggestions) {
        if (result == null) {
            return CategoryExplanation.builder()
                    .categoryName(categoryName)
                    .score(0.0)
                    .maxScore(100.0)
                    .weight(0.0)
                    .positiveFindings(new ArrayList<>())
                    .negativeFindings(new ArrayList<>())
                    .improvementSuggestions(new ArrayList<>())
                    .build();
        }

        List<ImprovementSuggestion> categorySuggestions = new ArrayList<>();

        if (result.getNegativeReasons() != null) {
            for (String negReason : result.getNegativeReasons()) {
                double rawImpact = parseImpactValue(negReason);
                // ATS gain on final score = (impact / maxScore) * weight
                double finalScoreGain = (rawImpact / result.getMaxScore()) * result.getWeight();
                finalScoreGain = Math.round(finalScoreGain * 10.0) / 10.0; // Round to 1 decimal place

                String priority = "Low";
                if (finalScoreGain >= 3.0) {
                    priority = "High";
                } else if (finalScoreGain >= 1.5) {
                    priority = "Medium";
                }

                String suggestionText = mapReasonToSuggestion(categoryName, negReason);

                ImprovementSuggestion suggestion = ImprovementSuggestion.builder()
                        .suggestion(suggestionText)
                        .estimatedAtsGain(finalScoreGain)
                        .priority(priority)
                        .build();

                categorySuggestions.add(suggestion);
                allSuggestions.add(suggestion);
            }
        }

        return CategoryExplanation.builder()
                .categoryName(categoryName)
                .score(Math.round(result.getScore() * 10.0) / 10.0)
                .maxScore(result.getMaxScore())
                .weight(result.getWeight())
                .positiveFindings(result.getPositiveReasons())
                .negativeFindings(result.getNegativeReasons())
                .improvementSuggestions(categorySuggestions)
                .build();
    }

    private double parseImpactValue(String reason) {
        Matcher matcher = VALUE_PATTERN.matcher(reason);
        if (matcher.find()) {
            try {
                return Math.abs(Double.parseDouble(matcher.group(1)));
            } catch (NumberFormatException e) {
                return 5.0; // default fallback impact value
            }
        }
        return 5.0;
    }

    private String cleanReasonPrefix(String reason) {
        // Strip out "+12 " or "-5 " prefixes
        return reason.replaceFirst("^[+-]\\d+\\s+", "");
    }

    private String mapReasonToSuggestion(String categoryName, String negReason) {
        String clean = cleanReasonPrefix(negReason);
        int colonIdx = clean.indexOf(":");
        String mainTopic = colonIdx != -1 ? clean.substring(0, colonIdx).trim() : clean;

        switch (categoryName) {
            case "Skills":
                return "Acquire target technology skill: " + mainTopic.replace("Missing ", "");
            case "Experience":
                return "Enhance work history detail: " + mainTopic;
            case "Education":
                return "Format/add academic credentials: " + mainTopic;
            case "Projects":
                return "Detail technical projects: " + mainTopic;
            case "Formatting":
                return "Improve layout presentation: " + mainTopic;
            case "Keyword Density":
                return "Incorporate key terms in summary/experience: " + mainTopic.replace("Keyword Missing", "Add keyword");
            case "Action Verbs":
                return "Revise sentence structure to use active verbs (e.g. Led, Optimized, Built)";
            case "Completeness":
                return "Complete profile documentation: " + mainTopic.replace("Missing Field", "Fill profile");
            default:
                return "Optimize profile detail: " + mainTopic;
        }
    }

    private String generateRecruiterSummary(String name, double score, String strength, List<String> strengths, List<ImprovementSuggestion> improvements) {
        StringBuilder sb = new StringBuilder();
        sb.append("The candidate, ").append(name)
                .append(", has an ATS score of ").append(score).append("% (Verdic: ").append(strength).append("). ");

        if (!strengths.isEmpty()) {
            sb.append("Key strengths include ").append(String.join(", ", strengths.stream()
                            .map(s -> s.split(":")[0].trim().toLowerCase())
                            .collect(Collectors.toList())))
                    .append(". ");
        }

        if (!improvements.isEmpty()) {
            sb.append("To maximize this score, the highest priority recommendations are to: ")
                    .append(improvements.get(0).getSuggestion().toLowerCase());
            if (improvements.size() > 1) {
                sb.append(" and ").append(improvements.get(1).getSuggestion().toLowerCase());
            }
            sb.append(".");
        } else {
            sb.append("No critical profile deficiencies were identified.");
        }

        return sb.toString();
    }
}
