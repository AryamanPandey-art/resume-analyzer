# AI Resume Analyzer & ATS Optimizer

An enterprise-grade, full-stack application for automated resume parsing, ATS (Applicant Tracking System) scoring, candidate-to-job-description matching, recruiter pool analytics, entity knowledge graph visualizer, and AI recruiter feedback. It features a provider-agnostic AI abstraction layer supporting both Google Gemini and Groq (Llama-3.3-70B).

---

## Key Workflows & Features

### Candidate Mode
- **Resume Parsing & Metric Extraction**: Extracts contact details, character/word count, structural section detection, and candidate skills using Apache PDFBox.
- **ATS & Formatting Scoring**: Multi-component deterministic ATS scoring pipeline (Skills, Experience, Projects, Education, Formatting, Keyword Density, Action Verbs, Completeness).
- **Explainable ATS Analysis**: Breakdown of ATS scoring categories, strengths, weaknesses, and top improvement recommendations with estimated score gains. Supports PDF JD files and pasted raw JD text.
- **AI Recruiter Feedback**: Tailored LLM-generated feedback including executive summary, line-by-line fixes, and keyword optimization.

### Recruiter Mode
- **Candidate Pool Analytics**: Batch resume ingestion with deduplication, pool metrics (Total candidates, Mean/Median/Highest/Lowest ATS, Standard Deviation), skill distribution formatting (`Skill — N candidates`), and missing tech identification.
- **Requisition / Multi-JD Matching**: Ranks multiple candidate resumes against target job description requisitions.
- **Hiring Leaderboard**: Ranks batch candidates by ATS match, role fit, and company alignment.
- **Recruiter Analytics & Insights**: Renders candidate readiness distributions, hiring verdicts, domain readiness, and simulated ATS impact deltas.
- **Entity Knowledge Graph**: Visualizes candidate entities (skills, experience, projects, education) in an interactive node-edge graph with node inspector, graph traversal queries, and controls.

---

## System Architecture

```mermaid
graph TD
    subgraph Client [React SPA Frontend]
        Vite[Vite Dev Server :5173] --> App[App Container & Navigation]
        App --> Auth[Auth Component]
        App --> CandidateView[Candidate Mode Workflows]
        App --> RecruiterView[Recruiter Mode Workflows]
        RecruiterView --> Graph[Entity Knowledge Graph]
        CandidateView --> ExplainableATS[Explainable ATS Audit]
    end

    subgraph Server [Spring Boot REST API]
        Security[Spring Security & JWT Filter] --> Controllers[REST Controllers :8080]
        Controllers --> Pipeline[Resume Analysis Pipeline V2]
        Pipeline --> ATSAggregator[ATS Aggregator Engine]
        Pipeline --> PdfService[Apache PDFBox Parser]
        Pipeline --> KnowledgeGraph[Knowledge Graph Service]
        Controllers --> AIServiceInterface[AIService Abstraction]
    end

    subgraph Database [JPA Persistence Layer]
        MySQL[(MySQL Production DB)]
        H2[(H2 Test DB)]
    end

    subgraph AIProviders [AI Engine Integration]
        AIServiceInterface --> Gemini[GeminiService Client]
        AIServiceInterface --> Groq[GroqService Client]
    end

    App -- Axios HTTP Proxy /api --> Security
    Pipeline & Security --> MySQL
    Gemini -- REST API --> GeminiAPI[Google Gemini Flash API]
    Groq -- REST API --> GroqAPI[Llama 3.3 70B REST API]
```

### AI Provider Abstraction Layer

The application utilizes a clean provider-agnostic interface pattern:

```
       [RestController / ResumeService]
                      |
                      v
                 «interface»
                 AIService
                /         \
               /           \
      GeminiService      GroqService
   (Google Gemini SDK)   (Groq REST API)
```

Toggling `ai.provider` in `application.properties` (or environment variables):
* **`ai.provider=groq`**: Bootstraps high-throughput Llama-3.3-70B model via Groq API (default, recommended).
* **`ai.provider=gemini`**: Bootstraps Google Gemini Flash API.

---

## Tech Stack

### Frontend
- **Framework**: React 19, Vite
- **UI & Visualization**: Recharts (Analytics & Charts), Lucide-React (Icons), Vanilla CSS (Glassmorphism design system)
- **HTTP Client**: Axios (configured with Vite `/api` reverse proxy)
- **Exporting**: jsPDF, jsPDF-AutoTable

### Backend
- **Framework**: Java 26 / OpenJDK, Spring Boot 3.4
- **Security**: Spring Security (Stateless JWT Authentication, BCrypt Password Encoding)
- **PDF Extraction**: Apache PDFBox 3.x
- **Persistence**: Spring Data JPA / Hibernate

### Database & Storage
- **Production Database**: MySQL 8.0
- **Test Database**: H2 In-Memory Database

---

## Project Structure

```
resume-analyzer/
├── src/main/java/com/aryaman/resume_analyzer/
│   ├── controller/               # V1 REST Controllers (Auth, Single & Pair Analysis)
│   ├── security/                 # JWT Authentication & Security Configuration
│   ├── service/                  # PDF Extraction, AI Abstraction, Gemini & Groq Services
│   └── v2/                       # V2 Architecture
│       ├── analytics/            # Recruitment Analytics Engine
│       ├── ats/                  # Modular Component ATS Scorers & Explanation Engine
│       ├── controller/           # V2 Endpoints (Explainable ATS, Analytics, Graph)
│       ├── dto/                  # Data Transfer Objects
│       ├── graph/                # Entity Knowledge Graph Service
│       ├── insights/             # Recruiter Insights & Hiring Recommendation Engines
│       ├── parser/               # Structured Resume Parser
│       └── pipeline/             # Resume Analysis Execution Pipeline
├── src/main/resources/
│   └── application.properties    # Spring Boot Configuration
├── src/test/java/                # Backend Unit & Integration Tests (18 test cases)
├── frontend/                     # React Single-Page Application
│   ├── src/
│   │   ├── components/           # UI Views (Candidate, Recruiter, Graph, Charts)
│   │   ├── context/              # Auth Context Provider
│   │   └── App.jsx               # Application Entrypoint & Layout Container
│   ├── package.json
│   └── vite.config.js            # Vite Dev Server configuration with /api proxy
├── .env.example                  # Environment template
├── pom.xml                       # Maven Build Configuration
└── README.md
```

---

## Local Development & Setup

### Prerequisites
- **Java**: JDK 21+ or OpenJDK 26
- **Node.js**: Node 18+ and npm
- **Database**: MySQL Server running on `localhost:3306`

### 1. Configure Environment Variables
Copy `.env.example` to `.env` in the root directory and configure your API keys and credentials:

```bash
cp .env.example .env
```

```env
AI_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/resume_analyzer_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
APP_JWT_SECRET=your_base64_encoded_jwt_secret_here
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

### 2. Start Backend Server
From project root:

```bash
# Set JAVA_HOME if necessary and run Spring Boot
JAVA_HOME=/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home ./mvnw spring-boot:run
```
Backend runs on **`http://localhost:8080`**.

### 3. Start Frontend Dev Server
In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **`http://localhost:5173`**. API calls are automatically proxied to `:8080` via Vite `/api` proxy.

---

## Major API Endpoints

| Category | Method | Endpoint | Description |
|---|---|---|---|
| **Authentication** | POST | `/api/auth/register` | Register new candidate/recruiter user account |
| **Authentication** | POST | `/api/auth/login` | Login user and retrieve JWT bearer token |
| **Resume Upload** | POST | `/api/resumes/upload` | Upload resume PDF, extract text, sections, and basic metrics |
| **AI Feedback** | POST | `/api/resumes/ai-feedback` | Generate AI recruiter feedback and resume recommendations |
| **Explainable ATS** | POST | `/api/v2/resumes/explainable-ats` | Run component-level ATS audit against PDF or text JD |
| **Resume Comparison** | POST | `/api/resumes/compare` | Compare 2 resumes side-by-side against a JD |
| **Requisition Match** | POST | `/api/resumes/compare-multiple-jds` | Evaluate resume against multiple target JDs |
| **Candidate Pool** | POST | `/api/v2/analytics/pool` | Ingest candidate resume pool and compute aggregated metrics |
| **Recruiter Insights**| POST | `/api/v2/resumes/insights` | Generate executive recruiter summary & simulated ATS deltas |
| **Knowledge Graph** | POST | `/api/v2/resumes/knowledge-graph` | Build entity node-edge graph for a resume |

---

## Verification & Quality Assurance

The codebase has undergone a full end-to-end browser QA pass and build verification:

- **Backend Unit & Integration Tests**:
  ```bash
  JAVA_HOME=/opt/homebrew/opt/openjdk/libexec/openjdk.jdk/Contents/Home ./mvnw test
  ```
  **Result**: `Tests run: 18, Failures: 0, Errors: 0, Skipped: 0`

- **Frontend Production Build**:
  ```bash
  cd frontend && npm run build
  ```
  **Result**: `Built cleanly in ~600ms` with 0 bundle errors.

- **Browser End-to-End QA**: Verified clean execution across Authentication, Candidate Mode, Explainable ATS (PDF & Pasted JD), Candidate Pool Analytics, Requisition Matching, Recruiter Insights, and Entity Knowledge Graph.

---

## License

This project is licensed under the MIT License.
