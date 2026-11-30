package com.aryaman.resume_analyzer.service;

import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class FactIntegrityValidator {

    private static final Pattern METRIC_PATTERN = Pattern.compile(
            "\\b(\\d+(?:\\.\\d+)?%|\\d+\\s*k\\+|\\d+\\s*ms|\\d+\\s*x|\\d+\\s*reqs|\\d+\\+\\s*problems|\\d+\\+\\s*daily|\\d+\\s*yrs|\\d+\\s*years)\\b",
            Pattern.CASE_INSENSITIVE
    );

    public FactValidationResult validate(
            String sourceText,
            StructuredResumeDTO sourceStructured,
            String generatedText,
            String jobDescription) {

        List<String> violations = new ArrayList<>();
        String cleanSource = sourceText != null ? sourceText.toLowerCase() : "";
        String cleanJd = jobDescription != null ? jobDescription.toLowerCase() : "";
        String cleanGen = generatedText != null ? generatedText.toLowerCase() : "";

        // 1. Validate Contact Info (Email, Phone)
        if (sourceStructured != null) {
            String email = sourceStructured.getEmail() != null ? sourceStructured.getEmail().getValue() : "";
            if (email != null && !email.trim().isEmpty() && !cleanGen.contains(email.toLowerCase().trim())) {
                violations.add("Source email '" + email + "' is missing or altered in generated resume.");
            }

            String phone = sourceStructured.getPhone() != null ? sourceStructured.getPhone().getValue() : "";
            if (phone != null && !phone.trim().isEmpty()) {
                String digitsOnlySource = phone.replaceAll("\\D", "");
                String digitsOnlyGen = generatedText.replaceAll("\\D", "");
                if (digitsOnlySource.length() >= 7 && !digitsOnlyGen.contains(digitsOnlySource)) {
                    violations.add("Source phone number '" + phone + "' is missing or altered.");
                }
            }

            // URLs check
            String linkedin = sourceStructured.getLinkedin() != null ? sourceStructured.getLinkedin().getValue() : "";
            if (linkedin != null && !linkedin.trim().isEmpty() && !cleanGen.contains("linkedin.com")) {
                violations.add("Source LinkedIn URL is missing in generated resume.");
            }

            String github = sourceStructured.getGithub() != null ? sourceStructured.getGithub().getValue() : "";
            if (github != null && !github.trim().isEmpty() && !cleanGen.contains("github.com")) {
                violations.add("Source GitHub URL is missing in generated resume.");
            }
        }

        // 2. Malformed URLs check (e.g., https://B.Tech)
        if (cleanGen.contains("https://b.tech") || cleanGen.contains("http://b.tech") || cleanGen.contains("https://class")) {
            violations.add("Malformed URL detected in generated text (e.g. https://B.Tech).");
        }

        // 3. Hallucinated Companies / Employers Check
        List<String> bannedFakeEmployers = List.of(
                "engineering organization", "tech solutions inc.", "corporate tech solutions", "global tech solutions"
        );
        for (String fakeComp : bannedFakeEmployers) {
            if (cleanGen.contains(fakeComp) && !cleanSource.contains(fakeComp)) {
                violations.add("Hallucinated employer detected: '" + fakeComp + "' not in source resume.");
            }
        }

        // 4. Hallucinated Dates Check
        if (cleanGen.contains("2023 - present") && !cleanSource.contains("2023 - present") && !cleanSource.contains("2023–present")) {
            violations.add("Hallucinated employment dates '2023 - Present' detected.");
        }

        // 5. Numerical Metrics Integrity Check
        Matcher genMetricMatcher = METRIC_PATTERN.matcher(generatedText);
        Set<String> ungroundedMetrics = new LinkedHashSet<>();

        while (genMetricMatcher.find()) {
            String metric = genMetricMatcher.group();
            String metricLower = metric.toLowerCase().replaceAll("\\s+", "");

            boolean inSource = cleanSource.replaceAll("\\s+", "").contains(metricLower);
            boolean inJd = cleanJd.replaceAll("\\s+", "").contains(metricLower);

            if (!inSource && !inJd) {
                if (!metricLower.equals("100%") && !metricLower.equals("1-page")) {
                    ungroundedMetrics.add(metric);
                }
            }
        }

        if (!ungroundedMetrics.isEmpty()) {
            violations.add("Ungrounded / hallucinated numerical metrics detected: " + String.join(", ", ungroundedMetrics));
        }

        boolean isValid = violations.isEmpty();
        return new FactValidationResult(isValid, violations, ungroundedMetrics);
    }

    public String sanitizeText(String sourceText, String generatedText, String jobDescription) {
        if (generatedText == null) return "";

        String sanitized = generatedText;
        String lowerSource = sourceText != null ? sourceText.toLowerCase() : "";
        String lowerJd = jobDescription != null ? jobDescription.toLowerCase() : "";

        String[] hallucinatedPhrases = new String[] {
                ", boosting operational efficiency by 28% and ensuring seamless cross-system data consistency.",
                ", boosting operational efficiency by 28%.",
                ", boosting operational efficiency by 28%",
                "increasing system throughput by 42% while maintaining 99.9% uptime reliability.",
                "boosting user workflow throughput by 32%.",
                "boosting user workflow throughput by 32%",
                ", decreasing API response latency by 38% across 75,000+ daily requests.",
                "reducing deployment build cycles from 35 minutes to under 6 minutes.",
                "Engineering Organization — Software Developer [2023 - Present]\n",
                "Engineering Organization | Software Developer (2023 - Present)\n",
                "Engineering Organization"
        };

        for (String phrase : hallucinatedPhrases) {
            if (!lowerSource.contains(phrase.toLowerCase()) && !lowerJd.contains(phrase.toLowerCase())) {
                sanitized = sanitized.replace(phrase, "");
            }
        }

        sanitized = sanitized.replace("https://B.Tech", "").replace("http://B.Tech", "").replace("https://b.tech", "");

        return sanitized.trim();
    }

    public static class FactValidationResult {
        private final boolean valid;
        private final List<String> violations;
        private final Set<String> ungroundedMetrics;

        public FactValidationResult(boolean valid, List<String> violations, Set<String> ungroundedMetrics) {
            this.valid = valid;
            this.violations = violations;
            this.ungroundedMetrics = ungroundedMetrics;
        }

        public boolean isValid() { return valid; }
        public List<String> getViolations() { return violations; }
        public Set<String> getUngroundedMetrics() { return ungroundedMetrics; }
    }
}
