# AI Resume Analyzer v2.1 Architectural Upgrade Roadmap

## 1. Study of Existing V1 Architecture
- **Framework**: Spring Boot 4.1.0 (Java 21), Maven, Lombok, Jackson ObjectMapper, PDFBox 3.0.3, Google GenAI SDK (`google-genai` 1.30.0), Spring Security JWT.
- **V1 Controllers & Services**: `ResumeController` and `ResumeComparisonController` parse PDFs using `PdfService` and perform heuristic/non-deterministic matching using static keywords in `ResumeService` and LLM calls in `GeminiService`.
- **UI & Database**: React + Vite frontend communicating over HTTP with Spring Boot. JPA entities include `User`, `ResumeAnalysis`, `JobDescription`, and `ResumeComparison`.
- **Goal**: Preserve all existing paths, endpoints, entities, and configurations while introducing a parallel, modular, and deterministic V2.1 architecture.

---

## 2. Detailed Implementation Roadmap (Sprint-by-Sprint)

### Sprint 1: Structured Resume Parser
Build a deterministic parser utilizing Apache PDFBox, regex, and layout heuristics to extract candidate information.
- **Target Schema (`StructuredResumeDTO`)**:
  - `name`, `email`, `phone`, `location`, `linkedin`, `github`, `portfolio`, `summary`, `skills`, `projects`, `experience`, `education`, `certifications`, `achievements`, `languages`.
  - Every field includes `value`, `confidence` (0.0 - 1.0), and `extractionMethod` (`REGEX`, `HEURISTIC`, `LLM_FALLBACK`).
- **Endpoint**: `/api/v2/resume/parse` (Additive)

### Sprint 2: Deterministic ATS Engine
Replace legacy non-deterministic ATS scores with an aggregation of 8 independent scorer classes.
- **Modular Scorers**:
  - `SkillsScorer` (Weight: 25%)
  - `ExperienceScorer` (Weight: 20%)
  - `ProjectScorer` (Weight: 15%)
  - `EducationScorer` (Weight: 10%)
  - `FormattingScorer` (Weight: 10%)
  - `KeywordDensityScorer` (Weight: 10%)
  - `ActionVerbScorer` (Weight: 5%)
  - `CompletenessScorer` (Weight: 5%)
- **Calculations**: Done purely via mathematical weights. No AI models compute ATS scores.

### Sprint 3: Explainable ATS
Transparent additions and deductions (+12 Java, -5 Missing Docker) displaying the exact contribution of each criterion.
- **Endpoint**: `/api/v2/resume/score`

### Sprint 4: Recruiter Insights Engine
Combine deterministic scoring results with LLM analysis.
- **Insights**: Top match/missing skills, certification/project recommendations, career strengths/weaknesses summary, estimated ATS gains (e.g. "Learn Docker (+5 ATS score), Medium difficulty, 2 weeks").
- **Endpoint**: `/api/v2/resume/insights`

### Sprint 5: Embedding Architecture
Create pluggable embedding provider abstraction and local in-memory vector store.
- **Research models**: BAAI BGE, Nomic Embed, Sentence Transformers.
- **Vector DB Ready**: Design interfaces (`EmbeddingService`, `VectorStore`) so that a vector DB like Qdrant can be plugged in later without modifications to business logic.

### Sprint 6: Semantic Search
Implement semantic similarity between resume sections and job description sections using cosine similarity.
- **Mechanism**: Compare embedded resume sections directly with job description sections.

### Sprint 7: Benchmark Framework
Automated tool to evaluate:
- ATS Score Consistency (standard deviation)
- Resume Parser Accuracy (precision & recall)
- Semantic similarity correctness
- Latency (PDF extraction, parser, ATS, embedding, LLM) and memory usage.
- Saves benchmark run reports as JSON in `sample-data/benchmark/`.

### Sprint 8: Documentation & Verification
- Unit test suite for all new services, scorers, and parser pipelines.
- Generate `V2_ARCHITECTURE.md` file.

---

## 3. Package Structure & New Classes

```
com.aryaman.resume_analyzer.v2
├── config
│   └── V2SecurityConfig.java             (Permits v2 endpoint paths)
├── dto
│   ├── StructuredResumeDTO.java          (JSON schema with confidence fields)
│   ├── FieldConfidenceDTO.java           (Value + confidence + method)
│   ├── ModularAtsResponseDTO.java        (Combined ATS score & breakdown)
│   ├── ScorerResultDTO.java              (modular score metrics)
│   └── RecruiterInsightsDTO.java         (Actionable career roadmap DTO)
├── parser
│   ├── StructuredResumeParser.java       (Regex and heuristic parser orchestrator)
│   ├── ContactInfoExtractor.java         (Emails, phones, links extractor)
│   └── SectionHeaderDetector.java        (Identifies boundaries of resume sections)
├── scoring
│   ├── DeterministicAtsEngine.java       (Aggregation core)
│   └── scorers
│       ├── SkillsScorer.java
│       ├── ExperienceScorer.java
│       └── [Other 6 Scorers]
├── embedding
│   ├── EmbeddingService.java
│   └── InMemoryVectorStore.java
├── search
│   └── SemanticSearchService.java
└── insights
    └── RecruiterInsightsService.java
```

---

## 4. Migration & Non-Regression Strategy
1. **Additive Security Rules**: Modify Spring Security configurations to allow `/api/v2/**` endpoints without breaking existing `/api/resume/**` or JWT auth filters.
2. **Zero Modification to V1**: The existing V1 controllers, DTOs, and services are untouched.
3. **Verification loop**: Run `./mvnw clean compile` and `npm run build` after every sprint, running `python3 run_full_benchmark.py` to confirm zero V1 regressions.
