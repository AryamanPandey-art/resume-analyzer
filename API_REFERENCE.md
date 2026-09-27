# AI Resume Analyzer v2.1 API Reference Manual

This document provides request/response payloads, endpoint paths, headers, and codes for all Version 2 APIs.

---

## 1. Structured Resume Parser

Parses candidate details and qualifications from a PDF file deterministically.

- **Path**: `POST /api/v2/resume/parse`
- **Content-Type**: `multipart/form-data`
- **Request Parameters**:
  - `file`: `MultipartFile` (PDF format)
- **Response Code**: `200 OK`
- **Response Format**: `StructuredResumeDTO` (JSON)
- **Example Response**:
```json
{
  "name": {
    "value": "Jane Doe",
    "confidence": 0.99,
    "method": "REGEX"
  },
  "email": {
    "value": "jane@example.com",
    "confidence": 0.99,
    "method": "REGEX"
  },
  "skills": {
    "value": ["Java", "Docker", "AWS"],
    "confidence": 0.9,
    "method": "HEURISTICS"
  }
}
```

---

## 2. Explainable ATS Scorer

Generates detailed point-based explanations of the ATS scoring logic.

- **Path**: `POST /api/v2/resume/explain`
- **Content-Type**: `application/json`
- **Query Parameters**:
  - `jobDescription`: `String` (optional)
- **Request Body**: `StructuredResumeDTO` (JSON)
- **Response Code**: `200 OK`
- **Response Format**: `ExplainableATSReport` (JSON)

---

## 3. Recruiter Insights Engine

Blends structured fields, scoring engine metrics, simulator runs, and LLM evaluations.

- **Path**: `POST /api/v2/resume/recruiter-insights`
- **Content-Type**: `multipart/form-data`
- **Request Parameters**:
  - `file`: `MultipartFile` (PDF format)
  - `jobDescription`: `String` (optional)
- **Response Code**: `200 OK`
- **Response Format**: `RecruiterInsightsDTO` (JSON)

---

## 4. Entity Knowledge Graph

Compiles resume entities into node-link graph maps and answers traversal queries.

- **Path**: `POST /api/v2/resume/knowledge-graph`
- **Content-Type**: `application/json`
- **Request Body**: `StructuredResumeDTO` (JSON)
- **Response Code**: `200 OK`
- **Response Format**: `KnowledgeGraphDTO` (JSON)

---

## 5. Enterprise Recruitment Dashboard

Aggregates statistics and chart-ready coordinate datasets across candidate pools.

- **Path**: `POST /api/v2/recruitment/dashboard`
- **Content-Type**: `multipart/form-data`
- **Request Parameters**:
  - `files`: `MultipartFile[]` (Multiple PDFs)
  - `jobDescription`: `String` (optional)
- **Response Code**: `200 OK`
- **Response Format**: `AnalyticsDashboardDTO` (JSON)
