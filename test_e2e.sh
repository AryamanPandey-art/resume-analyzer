#!/bin/bash
RESUME_1="sample data/resumes/Vedaang_Pratap_Singh_Resume.pdf"
RESUME_2="sample data/resumes/Maitri_Tyagi_Resume_Crowded.pdf"
JD_1="sample data/Job Descriptions/Job_Description_Google.pdf"
JD_2="sample data/Job Descriptions/Job_Description_Amazon.pdf"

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

