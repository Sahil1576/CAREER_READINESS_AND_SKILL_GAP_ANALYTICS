# Request workflow

```mermaid
sequenceDiagram
    participant U as Browser
    participant A as FastAPI
    participant S as Services
    participant L as Groq LLM
    U->>A: POST /api/analyze (resume, jd_text)
    A->>A: Validate extension, size, file signature
    A->>S: Temporary file + job description
    S->>S: Extract and clean text
    S->>S: Match skills, compute similarity
    S->>L: Prompt with texts, skills and scores
    L-->>S: Report
    S-->>A: Report text
    A->>A: Delete temporary file
    A-->>U: JSON response
```

## Scores
- **Skill match %** = matched JD skills ÷ all JD skills × 100
- **Similarity %** = cosine similarity of TF-IDF vectors of the resume and job description

## Sample run
With `uploads/RAHUL_SHARMA.docx` and `uploads/JOB_DESC.txt`: skill match **30.65%** (19 of 62 skills), similarity **39.92%**.
