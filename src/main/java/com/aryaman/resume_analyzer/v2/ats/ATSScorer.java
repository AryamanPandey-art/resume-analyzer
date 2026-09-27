package com.aryaman.resume_analyzer.v2.ats;

import com.aryaman.resume_analyzer.v2.dto.ScoreResult;
import com.aryaman.resume_analyzer.v2.dto.StructuredResumeDTO;

public interface ATSScorer {
    ScoreResult score(StructuredResumeDTO resume, String jobDescription);
}
