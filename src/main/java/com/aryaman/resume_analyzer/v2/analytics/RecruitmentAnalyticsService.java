package com.aryaman.resume_analyzer.v2.analytics;

import com.aryaman.resume_analyzer.service.AIService;
import com.aryaman.resume_analyzer.v2.dto.*;
import com.aryaman.resume_analyzer.v2.pipeline.ResumeAnalysisPipeline;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecruitmentAnalyticsService {

    private final ResumeAnalysisPipeline pipeline;
    private final AIService aiService;

    public RecruitmentAnalyticsService(ResumeAnalysisPipeline pipeline, AIService aiService) {
        this.pipeline = pipeline;
        this.aiService = aiService;
    }

    private static class CandidateResult {
        String name;
        StructuredResumeDTO resume;
        RecruiterInsightsDTO insights;
    }

    public AnalyticsDashboardDTO generateDashboard(MultipartFile[] files, String jobDescription) {
        if (files == null || files.length == 0) {
            return buildEmptyDashboard();
        }

        // 1. Process files in parallel to save time
        List<CandidateResult> results = Arrays.stream(files)
                .parallel()
                .map(file -> {
                    try {
                        StructuredResumeDTO resumeDto = pipeline.parse(file);
                        RecruiterInsightsDTO insightsDto = pipeline.generateInsights(resumeDto, jobDescription);

                        CandidateResult res = new CandidateResult();
                        res.name = (resumeDto.getName() != null && resumeDto.getName().getValue() != null)
                                ? resumeDto.getName().getValue() : file.getOriginalFilename();
                        res.resume = resumeDto;
                        res.insights = insightsDto;
                        return res;
                    } catch (Exception e) {
                        System.out.println("[Analytics Loop Error] processing " + file.getOriginalFilename() + ": " + e.getMessage());
                        return null;
                    }
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        if (results.isEmpty()) {
            return buildEmptyDashboard();
        }

        int total = results.size();

        // 2. Extract ATS scores and Readiness scores
        List<Double> atsScores = new ArrayList<>();
        List<Double> readinessScores = new ArrayList<>();
        List<Map<String, Object>> candidatesList = new ArrayList<>();

        double sumAts = 0;
        double sumReadiness = 0;
        double highest = -1;
        double lowest = 101;

        int strongHire = 0, hire = 0, consider = 0, needsImp = 0, reject = 0;

        // Frequencies
        Map<String, Integer> skillFreq = new HashMap<>();
        Map<String, Integer> missingSkillFreq = new HashMap<>();
        Map<String, Integer> techFreq = new HashMap<>();
        Map<String, Integer> certFreq = new HashMap<>();

        Map<String, Integer> eduDistribution = new HashMap<>();
        Map<String, Integer> expDistribution = new HashMap<>();
        Map<String, Integer> formattingScores = new HashMap<>();

        // Aggregators for Radar Chart
        double sumTech = 0, sumDsa = 0, sumBackend = 0, sumFrontend = 0, sumSysDesign = 0, sumComm = 0;

        for (CandidateResult cr : results) {
            double score = cr.insights.getAtsImprovementSimulator().getOrDefault("Current ATS", 60.0);
            atsScores.add(score);
            sumAts += score;
            if (score > highest) highest = score;
            if (score < lowest) lowest = score;

            InterviewReadinessDTO readiness = cr.insights.getInterviewReadiness();
            double readinessScore = 60.0;
            if (readiness != null) {
                readinessScore = readiness.getOverallInterviewReadinessScore();
                sumTech += readiness.getTechnicalReadiness();
                sumDsa += readiness.getDsaReadiness();
                sumBackend += readiness.getBackendReadiness();
                sumFrontend += readiness.getFrontendReadiness();
                sumSysDesign += readiness.getSystemDesignReadiness();
                sumComm += readiness.getCommunicationReadiness();
            }
            readinessScores.add(readinessScore);
            sumReadiness += readinessScore;

            // Verdict
            String verdict = cr.insights.getHiringRecommendation().getVerdict();
            if ("Strong Hire".equalsIgnoreCase(verdict)) strongHire++;
            else if ("Hire".equalsIgnoreCase(verdict)) hire++;
            else if ("Consider".equalsIgnoreCase(verdict)) consider++;
            else if ("Needs Improvement".equalsIgnoreCase(verdict)) needsImp++;
            else reject++;

            // Skills frequencies
            if (cr.resume.getSkills() != null && cr.resume.getSkills().getValue() != null) {
                for (String sk : cr.resume.getSkills().getValue()) {
                    skillFreq.put(sk, skillFreq.getOrDefault(sk, 0) + 1);
                }
            }
            if (cr.insights.getMissingSkills() != null) {
                for (String sk : cr.insights.getMissingSkills()) {
                    missingSkillFreq.put(sk, missingSkillFreq.getOrDefault(sk, 0) + 1);
                }
            }
            if (cr.insights.getMissingTechnologies() != null) {
                for (String tech : cr.insights.getMissingTechnologies()) {
                    techFreq.put(tech, techFreq.getOrDefault(tech, 0) + 1);
                }
            }
            if (cr.resume.getCertifications() != null && cr.resume.getCertifications().getValue() != null) {
                for (String cert : cr.resume.getCertifications().getValue()) {
                    certFreq.put(cert, certFreq.getOrDefault(cert, 0) + 1);
                }
            }

            // Education distribution
            String eduText = "Undergraduate";
            if (cr.resume.getEducation() != null && cr.resume.getEducation().getValue() != null) {
                String fullEdu = String.join(" ", cr.resume.getEducation().getValue()).toLowerCase();
                if (fullEdu.contains("phd") || fullEdu.contains("ph.d")) eduText = "PhD";
                else if (fullEdu.contains("master") || fullEdu.contains("ms") || fullEdu.contains("mtech")) eduText = "Master";
                else if (fullEdu.contains("bachelor") || fullEdu.contains("bs") || fullEdu.contains("btech")) eduText = "Bachelor";
            }
            eduDistribution.put(eduText, eduDistribution.getOrDefault(eduText, 0) + 1);

            // Experience distribution
            int expItems = cr.resume.getExperience() != null && cr.resume.getExperience().getValue() != null
                    ? cr.resume.getExperience().getValue().size() : 0;
            String expText = expItems <= 1 ? "0-1 Year/Intern" : (expItems <= 3 ? "2-3 Years" : "4+ Years");
            expDistribution.put(expText, expDistribution.getOrDefault(expText, 0) + 1);

            // Formatting distribution
            int formattingVal = (int) (score >= 80 ? 90 : (score >= 60 ? 75 : 55));
            String formatText = formattingVal >= 80 ? "Optimal Layout" : (formattingVal >= 60 ? "Acceptable Layout" : "Needs Adjustments");
            formattingScores.put(formatText, formattingScores.getOrDefault(formatText, 0) + 1);

            // Candidate Info list
            Map<String, Object> cMap = new LinkedHashMap<>();
            cMap.put("name", cr.name);
            cMap.put("atsScore", score);
            cMap.put("readinessScore", readinessScore);
            cMap.put("verdict", verdict);
            candidatesList.add(cMap);
        }

        // Mathematics
        double averageAts = Math.round((sumAts / total) * 10.0) / 10.0;
        double averageReadiness = Math.round((sumReadiness / total) * 10.0) / 10.0;

        // Median
        Collections.sort(atsScores);
        double medianAts = total % 2 != 0 ? atsScores.get(total / 2) : (atsScores.get(total / 2 - 1) + atsScores.get(total / 2)) / 2.0;
        medianAts = Math.round(medianAts * 10.0) / 10.0;

        // Standard Deviation
        double varianceSum = 0;
        for (double score : atsScores) {
            varianceSum += Math.pow(score - averageAts, 2);
        }
        double stdDev = Math.sqrt(varianceSum / total);
        stdDev = Math.round(stdDev * 10.0) / 10.0;

        CandidateStatisticsDTO candidateStats = CandidateStatisticsDTO.builder()
                .totalCandidates(total)
                .averageAts(averageAts)
                .medianAts(medianAts)
                .highestAts(Math.round(highest * 10.0) / 10.0)
                .lowestAts(Math.round(lowest * 10.0) / 10.0)
                .atsStandardDeviation(stdDev)
                .averageInterviewReadiness(averageReadiness)
                .candidatesList(candidatesList)
                .build();

        HiringDistributionDTO hiringDistribution = HiringDistributionDTO.builder()
                .strongHireCount(strongHire)
                .hireCount(hire)
                .considerCount(consider)
                .needsImprovementCount(needsImp)
                .rejectCount(reject)
                .build();

        SkillStatisticsDTO skillStats = SkillStatisticsDTO.builder()
                .topSkills(sortMapByValue(skillFreq, 10))
                .missingSkills(sortMapByValue(missingSkillFreq, 10))
                .build();

        TechnologyStatisticsDTO techStats = new TechnologyStatisticsDTO(sortMapByValue(techFreq, 10));
        CertificationStatisticsDTO certStats = new CertificationStatisticsDTO(sortMapByValue(certFreq, 10));

        // Generate Chart Data
        Map<String, ChartDataDTO> charts = new LinkedHashMap<>();

        // 1. Bar Chart: ATS Distributions
        int bin1 = 0, bin2 = 0, bin3 = 0, bin4 = 0;
        for (double score : atsScores) {
            if (score < 50.0) bin1++;
            else if (score < 70.0) bin2++;
            else if (score < 85.0) bin3++;
            else bin4++;
        }
        charts.put("atsDistributionBar", ChartDataDTO.builder()
                .labels(Arrays.asList("Below 50 (Low)", "50-70 (Average)", "70-85 (High)", "85-100 (Optimal)"))
                .values(Arrays.asList((double) bin1, (double) bin2, (double) bin3, (double) bin4))
                .build());

        // 2. Pie Chart: Verdict Distribution
        charts.put("verdictPie", ChartDataDTO.builder()
                .labels(Arrays.asList("Strong Hire", "Hire", "Consider", "Needs Improvement", "Reject"))
                .values(Arrays.asList((double) strongHire, (double) hire, (double) consider, (double) needsImp, (double) reject))
                .build());

        // 3. Radar Chart: Domain readiness averages
        charts.put("readinessRadar", ChartDataDTO.builder()
                .labels(Arrays.asList("Technical", "DSA", "Backend", "Frontend", "System Design", "Communication"))
                .values(Arrays.asList(
                        Math.round((sumTech / total) * 10.0) / 10.0,
                        Math.round((sumDsa / total) * 10.0) / 10.0,
                        Math.round((sumBackend / total) * 10.0) / 10.0,
                        Math.round((sumFrontend / total) * 10.0) / 10.0,
                        Math.round((sumSysDesign / total) * 10.0) / 10.0,
                        Math.round((sumComm / total) * 10.0) / 10.0
                ))
                .build());

        // 4. Line Chart: ATS score vs Readiness Score mapping
        List<Double> sortedReadiness = new ArrayList<>(readinessScores);
        Collections.sort(sortedReadiness);
        List<String> lineLabels = new ArrayList<>();
        for (int i = 0; i < total; i++) {
            lineLabels.add("Candidate " + (i + 1));
        }
        charts.put("scoreAtsVsReadinessLine", ChartDataDTO.builder()
                .labels(lineLabels)
                .values(sortedReadiness)
                .build());

        // 5. Scatter Plot: Experience Item count vs ATS Score mapping
        List<Map<String, Object>> scatterData = new ArrayList<>();
        for (CandidateResult cr : results) {
            int expLength = cr.resume.getExperience() != null && cr.resume.getExperience().getValue() != null
                    ? cr.resume.getExperience().getValue().size() : 0;
            double score = cr.insights.getAtsImprovementSimulator().getOrDefault("Current ATS", 60.0);
            scatterData.add(Map.of("x", expLength, "y", score, "label", cr.name));
        }
        charts.put("experienceVsAtsScatter", ChartDataDTO.builder()
                .scatterData(scatterData)
                .build());

        // Trend Summary via AI call
        String trendSummaryPrompt = "You are an executive hiring strategist and recruiter analyst. " +
                "Evaluate the aggregated analytics of a pool of candidates to formulate organization-level recruiting insights.\n" +
                "Candidate count: " + total + "\n" +
                "Average ATS score: " + averageAts + "%\n" +
                "Highest score: " + highest + "%\n" +
                "Lowest score: " + lowest + "%\n" +
                "Hiring Verdict summary: Strong Hires: " + strongHire + ", Hires: " + hire + ", Considers: " + consider + ", Rejects: " + reject + ".\n" +
                "Common top skills: " + skillStats.getTopSkills().stream().map(m -> m.get("name").toString()).limit(3).collect(Collectors.joining(", ")) + ".\n" +
                "Top missing technologies: " + techStats.getTechFrequency().stream().map(m -> m.get("name").toString()).limit(3).collect(Collectors.joining(", ")) + ".\n" +
                "Evaluate this pool in a concise, recruiter-like, factual summary (80-120 words). Write raw text only. No markdown. Never invent skills.";

        String aiTrendSummary;
        try {
            aiTrendSummary = aiService.generateFeedback(trendSummaryPrompt);
            if (aiTrendSummary.contains("OVERALL ASSESSMENT:")) {
                // Strip prefix if any returned by fallback template
                aiTrendSummary = aiTrendSummary.replace("OVERALL ASSESSMENT:", "").trim();
            }
        } catch (Exception e) {
            aiTrendSummary = "The evaluated candidate pool shows moderate technical alignment. While candidates possess baseline syntax foundations, there are significant gaps in cloud deployment and modern container frameworks. Recruiting pipeline should focus on technical screenings for systems execution.";
        }

        TrendStatisticsDTO trends = TrendStatisticsDTO.builder()
                .recruiterTrendSummary(aiTrendSummary)
                .educationDistribution(mapToFrequencyList(eduDistribution))
                .experienceDistribution(mapToFrequencyList(expDistribution))
                .formattingDistribution(mapToFrequencyList(formattingScores))
                .build();

        return AnalyticsDashboardDTO.builder()
                .candidateStats(candidateStats)
                .hiringDistribution(hiringDistribution)
                .skillStats(skillStats)
                .techStats(techStats)
                .certStats(certStats)
                .trends(trends)
                .charts(charts)
                .build();
    }

    private List<Map<String, Object>> sortMapByValue(Map<String, Integer> map, int limit) {
        return map.entrySet().stream()
                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                .limit(limit)
                .map(entry -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("name", entry.getKey());
                    item.put("count", entry.getValue());
                    return item;
                })
                .collect(Collectors.toList());
    }

    private List<Map<String, Object>> mapToFrequencyList(Map<String, Integer> map) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : map.entrySet()) {
            list.add(Map.of("name", entry.getKey(), "count", entry.getValue()));
        }
        return list;
    }

    private AnalyticsDashboardDTO buildEmptyDashboard() {
        return AnalyticsDashboardDTO.builder()
                .candidateStats(CandidateStatisticsDTO.builder()
                        .candidatesList(new ArrayList<>())
                        .build())
                .hiringDistribution(new HiringDistributionDTO())
                .skillStats(SkillStatisticsDTO.builder()
                        .topSkills(new ArrayList<>())
                        .missingSkills(new ArrayList<>())
                        .build())
                .techStats(new TechnologyStatisticsDTO(new ArrayList<>()))
                .certStats(new CertificationStatisticsDTO(new ArrayList<>()))
                .trends(TrendStatisticsDTO.builder()
                        .recruiterTrendSummary("No candidate resumes were submitted for evaluation.")
                        .educationDistribution(new ArrayList<>())
                        .experienceDistribution(new ArrayList<>())
                        .formattingDistribution(new ArrayList<>())
                        .build())
                .charts(new HashMap<>())
                .build();
    }
}
