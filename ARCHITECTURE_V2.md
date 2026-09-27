# AI Resume Analyzer v2.1 Architecture Specification

This document details the backend and frontend architecture design, namespace conventions, and boundaries implemented in Version 2.1.

---

## 1. Directory Structure & Namespaces

The system enforces a clear namespace separation between legacy Version 1 (V1) code and additive Version 2 (V2) capabilities.

### Backend Package Layout (`com.aryaman.resume_analyzer.v2.*`)
- **`v2.controller`**: REST API endpoints for structured parsing, deterministic explainable ATS reports, recruiter insights, knowledge graphs, and recruiter dashboards.
- **`v2.dto`**: Strongly typed data transfer schemas matching parser outputs, graph nodes, chart coordinates, and dashboard tables.
- **`v2.parser`**: Rule-based parser mapping PDF contents to Structured DTOs via regex and heuristics.
- **`v2.ats`**: Mathematical scorers (Skills, Experience, Education, Projects, Formatting, Keyword Density, Action Verbs, Completeness) implementing the `ATSScorer` interface.
- **`v2.insights`**: Recommendation, career roadmap, and interview readiness simulation engines.
- **`v2.graph`**: Deterministic resume entity graph modeling and traversal queries.
- **`v2.analytics`**: Dashboard pipeline services parsing and calculating candidate pool standard deviations in parallel.
- **`v2.pipeline`**: Unified analysis orchestrator (`ResumeAnalysisPipeline`) representing the single entry point for all V2 actions.

---

## 2. Component Design & Boundaries

```mermaid
graph TD
    Client[React Client] --> Controller[ResumeV2Controller / RecruitmentAnalyticsController]
    Controller --> Pipeline[ResumeAnalysisPipeline]
    Pipeline --> Parser[StructuredResumeParser]
    Pipeline --> ATS[ATSAggregator]
    Pipeline --> Explanation[ExplanationService]
    Pipeline --> Insights[RecruiterInsightsService]
    Insights --> RecEngine[RecommendationEngine]
    Insights --> AIService[AIService - Groq/Gemini]
```

### Decoupling Logic
- **ResumeAnalysisPipeline**: Acts as a facade coordinating parsing, scoring, and insights. Ensures controllers remain thin and contain zero business logic.
- **ATSAggregator**: Computes mathematical ATS scores deterministically, utilizing configurable category weights injected from `application.properties` (Skills: 30, Experience: 20, Projects: 15, Education: 10, Formatting: 10, Keyword Density: 5, Action Verbs: 5, Completeness: 5).
- **HiringRecommendationService**: Protects AI decisions with mathematical guard rails. Automatically flags and adjusts recommendation verdicts based on final ATS scores.

---

## 3. Technology Stack & Dependencies

- **Spring Boot 4.1.0 / Java 21**: Core backend runtime.
- **Lombok**: Model boilerplate removal.
- **Jackson**: Safe JSON deserialization with unknown properties disabled.
- **Vite & React 19 / Vite 8**: Frontend compiler and component library.
- **Recharts**: Responsive data visualization.
- **Axios**: Promised-based HTTP requests with automatic bearer JWT token interception.
