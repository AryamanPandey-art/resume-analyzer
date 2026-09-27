# AI Resume Analyzer v2.1 System Flows

This document details the execution sequences, state changes, and transaction steps of major workflows.

---

## 1. Single Resume Analysis & Explanation Flow

When a user submits a resume for evaluation against a job description, the backend executes the following workflow:

```mermaid
sequenceDiagram
    participant Client as React Client
    participant Controller as ResumeV2Controller
    participant Pipeline as ResumeAnalysisPipeline
    participant Parser as StructuredResumeParser
    participant ATS as ATSAggregator
    participant Expl as ExplanationService

    Client->>Controller: POST /api/v2/resume/explain (StructuredResumeDTO, jobDescription)
    Controller->>Pipeline: explain(resume, jobDescription)
    Pipeline->>ATS: generateReport(resume, jobDescription)
    Note over ATS: Loops through 8 Scorers<br/>Applies mathematical weights
    ATS-->>Pipeline: ATSReport (with score and breakdown)
    Pipeline->>Expl: explain(atsReport)
    Note over Expl: Computes exact point gains<br/>Formulates category explanations
    Expl-->>Pipeline: ExplainableATSReport
    Pipeline-->>Controller: ExplainableATSReport
    Controller-->>Client: HTTP 200 JSON Response
```

---

## 2. Recruiter Insights Simulation Flow

This flow combines parsing, deterministic ATS, explainable metrics, and LLM reasoning:

1. **PDF Text Extraction**: Legacy `PdfService` parses the PDF text.
2. **Deterministic Extraction**: `StructuredResumeParser` extracts entity blocks (skills, experience, etc.) and assigns confidence levels.
3. **ATS Aggregate Calculation**: `ATSAggregator` calculates the candidate's core scoring metrics.
4. **Simulator Run**: `RecommendationEngine` runs in-memory simulations of missing skills (e.g. Docker, Kubernetes, AWS) to calculate deterministic score improvements.
5. **LLM Evaluation**: Sends structured summaries to the LLM (Gemini or Groq) to generate candidate roadmaps and readiness metrics.
6. **Guard Check**: `HiringRecommendationService` applies hardcoded thresholds to correct recommendations and avoid AI errors.

---

## 3. Recruitment Dashboard Parallel Aggregation Flow

Multi-candidate dashboard analytics run in parallel to maximize throughput:

```mermaid
sequenceDiagram
    participant Client as React Client
    participant Controller as RecruitmentAnalyticsController
    participant Service as RecruitmentAnalyticsService
    participant Pipeline as ResumeAnalysisPipeline

    Client->>Controller: POST /api/v2/recruitment/dashboard (MultipartFile[] files, jobDescription)
    Controller->>Service: generateDashboard(files, jobDescription)
    Note over Service: Splits files into Java Parallel Stream
    par Processing File 1
        Service->>Pipeline: parse(file1)
        Pipeline-->>Service: StructuredResumeDTO
        Service->>Pipeline: generateInsights(dto1, jobDescription)
        Pipeline-->>Service: RecruiterInsightsDTO
    and Processing File 2
        Service->>Pipeline: parse(file2)
        Pipeline-->>Service: StructuredResumeDTO
        Service->>Pipeline: generateInsights(dto2, jobDescription)
        Pipeline-->>Service: RecruiterInsightsDTO
    end
    Note over Service: Aggregates average, median, std dev<br/>Maps ChartDataDTO coordinates
    Service-->>Controller: AnalyticsDashboardDTO
    Controller-->>Client: HTTP 200 JSON Response
```
