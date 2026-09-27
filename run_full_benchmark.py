import os
import time
import requests
import json
import sys

BASE_URL = 'http://localhost:8080'
RESUMES_DIR = 'sample data/resumes'
JDS_DIR = 'sample data/Job Descriptions'

resumes = [os.path.join(RESUMES_DIR, f) for f in sorted(os.listdir(RESUMES_DIR)) if f.endswith('.pdf')]
jds = [os.path.join(JDS_DIR, f) for f in sorted(os.listdir(JDS_DIR)) if f.endswith('.pdf')]

def log_print(msg):
    print(msg, flush=True)

log_print(f"Resumes ({len(resumes)}): {[os.path.basename(r) for r in resumes]}")
log_print(f"JDs ({len(jds)}): {[os.path.basename(j) for j in jds]}")

def log_mark(marker):
    log_print(f"\n==================== {marker} ====================")

def workflow_1():
    log_mark("BENCHMARK WORKFLOW 1: Single Resume Analysis")
    resume_path = resumes[0] # Aryaman_Pandey_Resume_2026 (1).pdf
    t0 = time.time()
    with open(resume_path, 'rb') as f:
        r1 = requests.post(f"{BASE_URL}/api/resume/upload", files={'file': (os.path.basename(resume_path), f, 'application/pdf')})
    t1 = time.time()
    log_print(f"1a. Upload & Formatting Analysis: Status {r1.status_code}, Time: {t1-t0:.2f}s")

    if r1.status_code == 200:
        resume_text = r1.json().get('resumeText', '')
        t2 = time.time()
        r2 = requests.post(f"{BASE_URL}/api/resume/feedback", json={'resumeText': resume_text})
        t3 = time.time()
        log_print(f"1b. AI Feedback Generation: Status {r2.status_code}, Time: {t3-t2:.2f}s")
        log_print(f"Workflow 1 Total Time: {t3-t0:.2f}s")

def workflow_2():
    log_mark("BENCHMARK WORKFLOW 2: Resume vs Resume (All Pairs)")
    jd_path = jds[0]
    pair_count = 0
    total_w2_time = 0
    for i in range(len(resumes)):
        for j in range(i+1, len(resumes)):
            pair_count += 1
            fileA = resumes[i]
            fileB = resumes[j]
            nameA = os.path.basename(fileA)
            nameB = os.path.basename(fileB)
            log_print(f"\n--- Pair #{pair_count}: {nameA} vs {nameB} ---")
            t0 = time.time()
            with open(fileA, 'rb') as fA, open(fileB, 'rb') as fB, open(jd_path, 'rb') as fJ:
                files = {
                    'fileA': (nameA, fA, 'application/pdf'),
                    'fileB': (nameB, fB, 'application/pdf'),
                    'fileJD': (os.path.basename(jd_path), fJ, 'application/pdf')
                }
                res = requests.post(f"{BASE_URL}/api/resume/compare/resumes", files=files)
            t1 = time.time()
            duration = t1 - t0
            total_w2_time += duration
            log_print(f"Pair #{pair_count} Status: {res.status_code}, Duration: {duration:.2f}s")
            if duration > 30:
                log_print(f"[ALERT] Pair #{pair_count} exceeded 30s limit! Time: {duration:.2f}s")

def workflow_3():
    log_mark("BENCHMARK WORKFLOW 3: Resume vs Multiple Job Descriptions")
    resume_path = resumes[0]
    name_res = os.path.basename(resume_path)
    t0 = time.time()
    with open(resume_path, 'rb') as f_res:
        files = [('resume', (name_res, f_res, 'application/pdf'))]
        open_jds = []
        for jd_p in jds:
            f_j = open(jd_p, 'rb')
            open_jds.append(f_j)
            files.append(('jds', (os.path.basename(jd_p), f_j, 'application/pdf')))

        res = requests.post(f"{BASE_URL}/api/resume/compare/jds", files=files)
        for f_j in open_jds:
            f_j.close()

    t1 = time.time()
    duration = t1 - t0
    log_print(f"Workflow 3 Status: {res.status_code}, Duration: {duration:.2f}s")
    if duration > 30:
        log_print(f"[ALERT] Workflow 3 exceeded 30s limit! Time: {duration:.2f}s")

def workflow_4():
    log_mark("BENCHMARK WORKFLOW 4: Multiple Resumes vs One Job Description (Leaderboard)")
    jd_path = jds[0]
    name_jd = os.path.basename(jd_path)
    t0 = time.time()
    with open(jd_path, 'rb') as f_jd:
        files = [('jd', (name_jd, f_jd, 'application/pdf'))]
        open_res = []
        for res_p in resumes:
            f_r = open(res_p, 'rb')
            open_res.append(f_r)
            files.append(('resumes', (os.path.basename(res_p), f_r, 'application/pdf')))

        res = requests.post(f"{BASE_URL}/api/resume/compare/candidates", files=files)
        for f_r in open_res:
            f_r.close()

    t1 = time.time()
    duration = t1 - t0
    log_print(f"Workflow 4 Status: {res.status_code}, Duration: {duration:.2f}s")
    if duration > 30:
        log_print(f"[ALERT] Workflow 4 exceeded 30s limit! Time: {duration:.2f}s")

if __name__ == '__main__':
    workflow_1()
    workflow_2()
    workflow_3()
    workflow_4()
