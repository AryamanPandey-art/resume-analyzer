#!/bin/bash
RESUME_1="/Users/Yurirain/Downloads/Vedaang_Pratap_Singh_Resume.pdf"
RESUME_2="/Users/Yurirain/Downloads/Mayank Resume.pdf"
JD_1="/Users/Yurirain/Downloads/Resume (7).pdf"
JD_2="/Users/Yurirain/Downloads/Aryaman_Pandey_ATS_Resume_2026.pdf"

echo "=== 1. Single Resume Analysis ==="
curl -s -X POST -F "file=@\"$RESUME_1\"" -F "jobDescription=Software Engineer role" http://localhost:8080/api/resume/upload | head -c 500
echo ""

echo "=== 2. Resume vs Resume ==="
curl -s -X POST -F "fileA=@\"$RESUME_1\"" -F "fileB=@\"$RESUME_2\"" -F "jobDescription=Looking for a java dev" http://localhost:8080/api/resume/compare/resumes | head -c 500
echo ""

echo "=== 3. Candidate Leaderboard ==="
curl -s -X POST -F "jd=@\"$JD_1\"" -F "resumes=@\"$RESUME_1\"" -F "resumes=@\"$RESUME_2\"" http://localhost:8080/api/resume/compare/candidates | head -c 500
echo ""

echo "=== 4. Resume vs Multiple JDs ==="
curl -s -X POST -F "resume=@\"$RESUME_1\"" -F "jds=@\"$JD_1\"" -F "jds=@\"$JD_2\"" http://localhost:8080/api/resume/compare/jds | head -c 500
echo ""

