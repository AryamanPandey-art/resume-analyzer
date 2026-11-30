package com.aryaman.resume_analyzer.v2.parser;

import com.aryaman.resume_analyzer.v2.dto.FieldConfidenceDTO;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
public class StructuredResumeParser {

    // Regex Patterns for Contact Info
    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b"
    );
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "(?:\\+\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}\\b"
    );
    private static final Pattern LINKEDIN_PATTERN = Pattern.compile(
            "\\blinkedin\\.com/in/[a-zA-Z0-9_-]+\\b", Pattern.CASE_INSENSITIVE
    );
    private static final Pattern GITHUB_PATTERN = Pattern.compile(
            "\\bgithub\\.com/[a-zA-Z0-9_-]+\\b", Pattern.CASE_INSENSITIVE
    );
    private static final Pattern PORTFOLIO_PATTERN = Pattern.compile(
            "\\b(?:https?://)?(?:www\\.)?([a-zA-Z0-9_-]+\\.[a-z]{2,6})(?:/[a-zA-Z0-9_.-]*)*/?\\b", Pattern.CASE_INSENSITIVE
    );
    private static final Pattern ACADEMIC_DEGREE_PATTERN = Pattern.compile(
            "\\b(?:B\\.Tech|M\\.Tech|B\\.E|M\\.E|B\\.Sc|M\\.Sc|Ph\\.D|B\\.A|M\\.A|B\\.Com|M\\.Com|B\\.CA|M\\.CA|Class XII|Class X|SRM|IIIT|NIT|IIT)\\b",
            Pattern.CASE_INSENSITIVE
    );

    // Section Header keywords mapped to list of variations
    private static final Map<String, List<String>> SECTION_KEYWORDS = new LinkedHashMap<>();
    static {
        SECTION_KEYWORDS.put("summary", Arrays.asList("summary", "professional summary", "about me", "profile", "objective", "career objective"));
        SECTION_KEYWORDS.put("skills", Arrays.asList("skills", "technical skills", "core competencies", "technologies", "key skills", "expertise", "relevant coursework"));
        SECTION_KEYWORDS.put("experience", Arrays.asList("experience", "work experience", "professional experience", "employment history", "work history", "internships"));
        SECTION_KEYWORDS.put("projects", Arrays.asList("projects", "academic projects", "personal projects", "key projects"));
        SECTION_KEYWORDS.put("education", Arrays.asList("education", "academic background", "academic qualifications", "qualification"));
        SECTION_KEYWORDS.put("certifications", Arrays.asList("certifications", "achievements & certifications", "certifications & achievements", "credentials", "licenses", "courses"));
        SECTION_KEYWORDS.put("achievements", Arrays.asList("achievements", "awards", "honors", "accomplishments"));
        SECTION_KEYWORDS.put("languages", Arrays.asList("languages", "language proficiency"));
    }

    // Set of common technical skills for rule-based backup scanning
    private static final Set<String> COMMON_SKILLS = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
    static {
        COMMON_SKILLS.addAll(Arrays.asList(
                "Java", "Python", "C++", "C#", "JavaScript", "TypeScript", "HTML", "CSS", "SQL",
                "Spring Boot", "Spring", "React", "Angular", "Vue", "Node.js", "Express", "Django", "Flask",
                "MySQL", "PostgreSQL", "MongoDB", "Redis", "Oracle", "SQLite",
                "Docker", "Kubernetes", "AWS", "Azure", "GCP", "DevOps", "CI/CD", "Git", "GitHub", "Linux",
                "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "TensorFlow", "PyTorch",
                "REST API", "Microservices", "GraphQL", "JUnit", "Mockito", "JPA", "Hibernate"
        ));
    }

    // Common location patterns (e.g. City, State or City, Country)
    private static final Pattern LOCATION_PATTERN = Pattern.compile(
            "\\b([A-Z][a-zA-Z\\s]+),\\s([A-Z]{2}|[A-Z][a-zA-Z\\s]+)\\b"
    );

    public StructuredResumeDTO parse(String text) {
        if (text == null) {
            text = "";
        }

        // Preprocess lines
        List<String> lines = Arrays.stream(text.split("\\r?\\n"))
                .map(String::trim)
                .collect(Collectors.toList());

        // Step 1: Extract simple fields (Email, Phone, LinkedIn, GitHub, Portfolio)
        FieldConfidenceDTO<String> email = extractEmail(text);
        FieldConfidenceDTO<String> phone = extractPhone(text);
        FieldConfidenceDTO<String> linkedin = extractLinkedIn(text);
        FieldConfidenceDTO<String> github = extractGitHub(text);
        FieldConfidenceDTO<String> portfolio = extractPortfolio(text, github.getValue(), linkedin.getValue());

        // Step 2: Extract Name (Heuristic)
        FieldConfidenceDTO<String> name = extractName(lines, email.getValue(), phone.getValue());

        // Step 3: Segment resume into raw sections
        Map<String, String> rawSections = segmentSections(lines);

        // Step 4: Extract remaining sections using segmented text
        FieldConfidenceDTO<String> summary = extractSummarySection(rawSections);
        FieldConfidenceDTO<List<String>> skills = extractSkillsSection(rawSections, text);
        FieldConfidenceDTO<List<String>> experience = extractListSection("experience", rawSections);
        FieldConfidenceDTO<List<String>> projects = extractListSection("projects", rawSections);
        FieldConfidenceDTO<List<String>> education = extractListSection("education", rawSections);
        FieldConfidenceDTO<List<String>> certifications = extractListSection("certifications", rawSections);
        FieldConfidenceDTO<List<String>> achievements = extractListSection("achievements", rawSections);
        FieldConfidenceDTO<List<String>> languages = extractListSection("languages", rawSections);
        FieldConfidenceDTO<String> location = extractLocation(text, rawSections);

        return StructuredResumeDTO.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .location(location)
                .linkedin(linkedin)
                .github(github)
                .portfolio(portfolio)
                .summary(summary)
                .skills(skills)
                .projects(projects)
                .experience(experience)
                .education(education)
                .certifications(certifications)
                .achievements(achievements)
                .languages(languages)
                .build();
    }

    private FieldConfidenceDTO<String> extractEmail(String text) {
        Matcher matcher = EMAIL_PATTERN.matcher(text);
        if (matcher.find()) {
            return new FieldConfidenceDTO<>(matcher.group(), 0.99, "REGEX");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private FieldConfidenceDTO<String> extractPhone(String text) {
        Matcher matcher = PHONE_PATTERN.matcher(text);
        if (matcher.find()) {
            return new FieldConfidenceDTO<>(matcher.group().trim(), 0.95, "REGEX");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private FieldConfidenceDTO<String> extractLinkedIn(String text) {
        Matcher matcher = LINKEDIN_PATTERN.matcher(text);
        if (matcher.find()) {
            String link = matcher.group();
            if (!link.startsWith("http")) {
                link = "https://" + link;
            }
            return new FieldConfidenceDTO<>(link, 0.99, "REGEX");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private FieldConfidenceDTO<String> extractGitHub(String text) {
        Matcher matcher = GITHUB_PATTERN.matcher(text);
        if (matcher.find()) {
            String link = matcher.group();
            if (!link.startsWith("http")) {
                link = "https://" + link;
            }
            return new FieldConfidenceDTO<>(link, 0.99, "REGEX");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private static final Pattern COMMON_FALSE_DOMAINS = Pattern.compile(
            "\\b(?:gmail|yahoo|outlook|hotmail|aol|icloud|protonmail|example)\\.com\\b", Pattern.CASE_INSENSITIVE
    );

    private FieldConfidenceDTO<String> extractPortfolio(String text, String github, String linkedin) {
        // Strip emails to avoid username matching (e.g. john.doe matching as domain)
        String cleanText = EMAIL_PATTERN.matcher(text).replaceAll(" ");
        Matcher matcher = PORTFOLIO_PATTERN.matcher(cleanText);
        while (matcher.find()) {
            String match = matcher.group().trim();
            String lower = match.toLowerCase();

            // Filter out common false positives and degree names
            if (lower.contains("github.com")
                    || lower.contains("linkedin.com")
                    || COMMON_FALSE_DOMAINS.matcher(match).find()
                    || ACADEMIC_DEGREE_PATTERN.matcher(match).find()
                    || lower.contains("b.tech")
                    || lower.contains("m.tech")
                    || lower.contains("class")) {
                continue;
            }
            String url = match;
            if (!url.startsWith("http")) {
                url = "https://" + url;
            }
            return new FieldConfidenceDTO<>(url, 0.85, "REGEX");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private FieldConfidenceDTO<String> extractName(List<String> lines, String email, String phone) {
        // Heuristic: First 4 lines usually contain the candidate's name.
        // We find the first line that doesn't contain contact info patterns or typical keywords.
        List<String> ignoredKeywords = Arrays.asList(
                "resume", "curriculum vitae", "cv", "portfolio", "page", "contact", "address", "phone", "email"
        );
        for (int i = 0; i < Math.min(lines.size(), 5); i++) {
            String line = lines.get(i).trim();
            if (line.isEmpty()) {
                continue;
            }

            // Check if line contains email or phone
            if ((email != null && !email.isEmpty() && line.contains(email))
                    || (phone != null && !phone.isEmpty() && line.contains(phone))
                    || line.contains("@")) {
                continue;
            }

            boolean isKeyword = false;
            for (String kw : ignoredKeywords) {
                if (line.toLowerCase().contains(kw)) {
                    isKeyword = true;
                    break;
                }
            }
            if (isKeyword) {
                continue;
            }

            // A clean line of 2-4 words is highly likely the name
            String[] words = line.split("\\s+");
            if (words.length >= 1 && words.length <= 4 && Character.isUpperCase(line.charAt(0))) {
                return new FieldConfidenceDTO<>(line, 0.85, "HEURISTIC");
            }
        }
        return new FieldConfidenceDTO<>("Candidate Name", 0.3, "DEFAULT_FALLBACK");
    }

    private FieldConfidenceDTO<String> extractLocation(String text, Map<String, String> rawSections) {
        // Heuristic: Search near contact details (first 10 lines) or in the header
        String[] lines = text.split("\\n");
        for (int i = 0; i < Math.min(lines.length, 12); i++) {
            Matcher m = LOCATION_PATTERN.matcher(lines[i]);
            if (m.find()) {
                String match = m.group();
                if (!match.toLowerCase().contains("phone") && !match.toLowerCase().contains("email")) {
                    return new FieldConfidenceDTO<>(match, 0.85, "REGEX");
                }
            }
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private Map<String, String> segmentSections(List<String> lines) {
        Map<String, String> sections = new LinkedHashMap<>();
        String currentSection = null;
        StringBuilder sectionBuffer = new StringBuilder();

        for (String line : lines) {
            String lineLower = line.toLowerCase();
            String matchedSection = null;

            // Check if line represents a section header
            for (Map.Entry<String, List<String>> entry : SECTION_KEYWORDS.entrySet()) {
                for (String variation : entry.getValue()) {
                    // Match full line or line starts with variation followed by optional characters
                    if (lineLower.equals(variation)
                            || lineLower.startsWith(variation + " ")
                            || lineLower.equals(variation + ":")
                            || lineLower.startsWith(variation + " :")
                            || lineLower.startsWith(variation + ":")) {
                        matchedSection = entry.getKey();
                        break;
                    }
                }
                if (matchedSection != null) {
                    break;
                }
            }

            if (matchedSection != null) {
                // Save previous section
                if (currentSection != null) {
                    sections.put(currentSection, sectionBuffer.toString().trim());
                }
                currentSection = matchedSection;
                sectionBuffer = new StringBuilder();
                int colonIdx = line.indexOf(':');
                if (colonIdx != -1 && colonIdx < line.length() - 1) {
                    String inlineContent = line.substring(colonIdx + 1).trim();
                    if (!inlineContent.isEmpty()) {
                        sectionBuffer.append(inlineContent).append("\n");
                    }
                }
            } else {
                if (currentSection != null) {
                    sectionBuffer.append(line).append("\n");
                }
            }
        }

        // Save last section
        if (currentSection != null) {
            sections.put(currentSection, sectionBuffer.toString().trim());
        }

        return sections;
    }

    private FieldConfidenceDTO<String> extractSummarySection(Map<String, String> rawSections) {
        String content = rawSections.get("summary");
        if (content != null && !content.trim().isEmpty()) {
            return new FieldConfidenceDTO<>(content.trim(), 0.90, "SECTION_BOUNDED");
        }
        return new FieldConfidenceDTO<>("", 0.0, "NONE");
    }

    private FieldConfidenceDTO<List<String>> extractSkillsSection(Map<String, String> rawSections, String fullText) {
        String content = rawSections.get("skills");
        List<String> list = new ArrayList<>();
        double confidence = 0.0;
        String method = "NONE";

        if (content != null && !content.trim().isEmpty()) {
            // Clean up content and split by commas, semicolons, pipe characters, or bullets
            String cleaned = content.replaceAll("[\\|\\•\\-\\·]", ",");
            String[] tokens = cleaned.split("[,;\\n]+");
            for (String token : tokens) {
                String cleanToken = token.trim();
                if (!cleanToken.isEmpty() && cleanToken.length() < 50) {
                    list.add(cleanToken);
                }
            }
            confidence = 0.90;
            method = "SECTION_BOUNDED";
        }

        // Fallback: If section parser yielded little or no skills, run keyword mapping
        if (list.size() < 3) {
            List<String> fallbackList = new ArrayList<>();
            String lowerText = fullText.toLowerCase();
            for (String skill : COMMON_SKILLS) {
                if (lowerText.contains(skill.toLowerCase())) {
                    fallbackList.add(skill);
                }
            }
            if (fallbackList.size() > list.size()) {
                list = fallbackList;
                confidence = Math.max(confidence, 0.75);
                method = "KEYWORD_DATABASE_MATCH";
            }
        }

        return new FieldConfidenceDTO<>(list, confidence, method);
    }

    private FieldConfidenceDTO<List<String>> extractListSection(String sectionKey, Map<String, String> rawSections) {
        String content = rawSections.get(sectionKey);
        if (content == null || content.trim().isEmpty()) {
            return new FieldConfidenceDTO<>(new ArrayList<>(), 0.0, "NONE");
        }

        // Extract individual non-empty lines, keeping bullets/structures clean
        List<String> items = Arrays.stream(content.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());

        return new FieldConfidenceDTO<>(items, 0.85, "SECTION_BOUNDED");
    }
}
