# Architecture

```mermaid
flowchart LR
    UI[frontend] --> API[api/main.py]
    API --> AN[llm_analyzer]
    AN --> EX[text_extractor]
    AN --> SM[skill_matcher]
    AN --> TF[tfidf_similarity]
    AN --> PR[prompt]
    AN --> LLM[Groq]
    SM --> D[(data JSON)]
```

| Module | Responsibility |
|---|---|
| `api/main.py` | Routes, validation, CORS, temporary file handling |
| `services/llm_analyzer.py` | Runs the pipeline and calls the LLM |
| `services/text_extractor.py` | Reads PDF/DOCX and removes personal details |
| `services/skill_matcher.py` | Finds skills and aliases using word-boundary regex |
| `services/tfidf_similarity.py` | Text similarity score |
| `services/prompt.py` | Report prompt template |
| `LogHandler/custome_exception.py` | Adds file name and line number to errors |
| `data/` | `skill_dictionary.json`, `skill_aliases.json` |
