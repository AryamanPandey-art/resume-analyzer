# AI Resume Analyzer & ATS Optimization Platform

An enterprise-grade full-stack platform designed to analyze professional resumes against job descriptions, calculate ATS scores, generate AI-driven feedback using Google Gemini, extract skills, highlight missing gaps, and persist user analysis histories.

---

## 1. Project Folder Structure

### Backend (Java / Spring Boot)
```text
resume-analyzer/
├── Dockerfile                  # Multi-stage JVM runtime container
├── docker-compose.yml          # Tri-service architecture orchestrator
├── pom.xml                     # Maven project specification
├── src/
│   ├── main/
│   │   ├── java/com/aryaman/resume_analyzer/
│   │   │   ├── ResumeAnalyzerApplication.java   # Application bootstrapper
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java          # JWT register & login API
│   │   │   │   └── ResumeController.java        # PDF extraction & parsing API
│   │   │   ├── dto/
│   │   │   │   ├── ATSResponseDTO.java          # Analysis results payload
│   │   │   │   ├── AuthResponseDTO.java         # Auth success payload
│   │   │   │   ├── LoginRequestDTO.java
│   │   │   │   ├── RegisterRequestDTO.java
│   │   │   │   └── ResumeRequestDTO.java
│   │   │   ├── entity/
│   │   │   │   ├── User.java                    # JPA Security credential schema
│   │   │   │   ├── JobDescription.java          # JPA Job description schema
│   │   │   │   └── ResumeAnalysis.java          # JPA ATS report schema
│   │   │   ├── repository/
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── JobDescriptionRepository.java
│   │   │   │   └── ResumeAnalysisRepository.java
│   │   │   ├── security/
│   │   │   │   ├── SecurityConfig.java          # Filter chains & providers config
│   │   │   │   ├── JwtService.java              # HMAC-SHA256 encoder
│   │   │   │   ├── JwtAuthenticationFilter.java # Security headers validation
│   │   │   │   └── CustomUserDetailsService.java
│   │   │   └── service/
│   │   │       ├── GeminiService.java           # LLM API orchestrator
│   │   │       ├── PdfService.java              # PDFBox extractor
│   │   │       └── ResumeService.java           # Competencies dictionary lookup
│   │   └── resources/
│   │       └── application.properties           # Env configuration
│   └── test/
│       └── java/...                             # H2 integration unit tests
```

### Frontend (React / Vite)
```text
resume-analyzer-frontend/
├── Dockerfile                  # Multi-stage Node & Nginx builder
├── package.json                # Project dependencies
├── vite.config.js
├── src/
│   ├── App.jsx                 # Entry router, auth state & layout coordinator
│   ├── index.css
│   ├── App.css                 # Premium dark-theme variables & styling classes
│   ├── main.jsx
│   ├── components/
│   │   ├── Login.jsx           # Sign in interface
│   │   ├── Register.jsx        # Account creation interface
│   │   ├── SavedAnalysisHistory.jsx # History loader sidebar
│   │   ├── ResumeUpload.jsx    # File parser
│   │   ├── JobUpload.jsx       # Requirements parser
│   │   ├── ActionButtons.jsx
│   │   ├── AnalysisResults.jsx # Score gauges & breakdown charts
│   │   ├── SkillsSection.jsx   # Match skills grid & roadmaps
│   │   └── AIFeedback.jsx      # Gemini reports renderer
│   └── utils/
│       ├── scoring.js          # Client math weights
│       ├── textHelpers.js      # Competency cleanups
│       └── pdf/
│           └── downloadAtsReportPdf.js # jsPDF exporter
```

---

## 2. Technology Stack

- **Frontend**: React 19 (Vite), Axios, jsPDF, Vanilla CSS (Premium Glassmorphic SaaS design system).
- **Backend**: Java 21, Spring Boot, Spring Security (JWT, BCrypt encryption), Spring Data JPA, Hibernate, Apache PDFBox (extraction).
- **AI Engine**: Google Gemini API.
- **Database**: MySQL (Production), H2 In-Memory (Test profiles).
- **Orchestration**: Docker, Docker Compose, Nginx.

---

## 3. System Architecture Diagram

```mermaid
graph TD
    subgraph Frontend [React Web Client]
        UI[Glassmorphic Views] --> Auth[Login / Register Pages]
        UI --> Dash[ATS Dashboard]
        Dash --> Hist[Saved History Sidebar]
        Dash --> Extr[PDFBox Client Upload]
    end

    subgraph Gateway [Security & Routing]
        AuthFilter[JwtAuthenticationFilter] --> Provider[DaoAuthenticationProvider]
    end

    subgraph Services [Spring Boot Application]
        RC[ResumeController] --> RS[ResumeService]
        RC --> PS[PdfService]
        RC --> GS[GeminiService]
        AC[AuthController] --> US[CustomUserDetailsService]
    end

    subgraph Persistence [Database Engine]
        DB[(MySQL Server)]
    end

    subgraph External [AI Orchestration]
        Gemini[Google Gemini API]
    end

    UI -- HTTP/Axios with Bearer Token --> AuthFilter
    RS & AC --> DB
    GS --> Gemini
```

---

## 4. Database Relational Schema

```text
  +-------------------+        1         *  +--------------------+
  |      USERS        |--------------------->|  RESUME_ANALYSES   |
  +-------------------+                     +--------------------+
  | id (PK)           |                     | id (PK)            |
  | username (UNIQUE) |                     | user_id (FK)       |
  | email (UNIQUE)    |                     | job_id (FK, O2O)   |
  | password          |                     | ats_score          |
  | created_at        |                     | match_score        |
  +-------------------+                     | skills_score       |
                                            | projects_score     |
                                            | sections_score     |
                                            | keywords_score     |
  +-------------------+                     | feedback (TEXT)    |
  |  JOB_DESCRIPTIONS |                     | resume_text (TEXT) |
  +-------------------+                     | strength           |
  | id (PK)           |                     | created_at         |
  | text (TEXT)       |                     +--------------------+
  +-------------------+                               | *
                                                      |
                                                      v
                                            +--------------------+
                                            |  ANALYSIS_SKILLS   |
                                            +--------------------+
                                            | analysis_id (FK)   |
                                            | skill_name         |
                                            | list_type (enum)   |
                                            +--------------------+
```

---

## 5. REST API Documentation

### Authentication Endpoints
- **`POST /api/auth/register`**
  - **Body**: `{"username": "user", "email": "user@test.com", "password": "password"}`
  - **Returns**: `{"token": "JWT_TOKEN", "username": "user", "email": "user@test.com"}`
- **`POST /api/auth/login`**
  - **Body**: `{"username": "user", "password": "password"}`
  - **Returns**: `{"token": "JWT_TOKEN", "username": "user", "email": "user@test.com"}`

### Resume Core Analyzer
- **`POST /api/resume/upload`** (Public or Authenticated)
  - **Multipart File Param**: `file` (PDF)
  - **Returns**: `ATSResponseDTO` parsed resume scores.
- **`POST /api/resume/upload-job`** (Public or Authenticated)
  - **Multipart File Param**: `file` (PDF)
  - **Returns**: Extracted text string.
- **`POST /api/resume/analyze`** (Public or Authenticated)
  - **Body**: `{"resumeText": "...", "jobDescription": "..."}`
  - **Returns**: `ATSResponseDTO` details including match index, found, and missing competencies.
- **`POST /api/resume/feedback`** (Public or Authenticated)
  - **Body**: `{"resumeText": "...", "jobDescription": "..."}`
  - **Returns**: AI feedback text string.

### Protected History Dashboard (Bearer Token required)
- **`GET /api/resume/history`**
  - **Header**: `Authorization: Bearer <token>`
  - **Returns**: List of user's past `ATSResponseDTO` records.
- **`DELETE /api/resume/history/{id}`**
  - **Header**: `Authorization: Bearer <token>`
  - **Returns**: Confirmation message string.

---

## 6. Environment Configurations

Define these environment settings inside your `.env` or system configurations:

| Parameter | Purpose | Default |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | MySQL Database location URL | `jdbc:mysql://localhost:3306/resume_analyzer_db` |
| `SPRING_DATASOURCE_USERNAME` | MySQL connection username | `root` |
| `SPRING_DATASOURCE_PASSWORD` | MySQL connection password | `""` (empty) |
| `GEMINI_API_KEY` | Google Gemini API orchestrator key | (Baked in default) |
| `VITE_API_BASE_URL` | React client API router destination | `http://localhost:8080` |

---

## 7. Deployment Instructions

### Local Manual Start
1. **Database**: Start local MySQL and create a database named `resume_analyzer_db`.
2. **Backend**:
   ```bash
   cd resume-analyzer
   ./mvnw spring-boot:run
   ```
3. **Frontend**:
   ```bash
   cd resume-analyzer-frontend
   npm install
   npm run dev
   ```

### Docker Compose Orchestration (Recommended)
Compile, containerize, and start all database and application services concurrently:
```bash
cd resume-analyzer
docker compose up --build -d
```
- Frontend will expose on `http://localhost`.
- Backend will expose on `http://localhost:8080`.
- MySQL DB will map port `3306`.

---

## 8. Planned Roadmap Improvements

- **Oauth2 Logins**: Add Google/GitHub single sign-on.
- **Advanced PDF Highlighting**: Implement rendering and highlighting of keywords directly on uploaded PDFs on-screen.
- **Auto-generated Resume Templates**: Provide editable resumes that pre-inject identified missing skills automatically.
