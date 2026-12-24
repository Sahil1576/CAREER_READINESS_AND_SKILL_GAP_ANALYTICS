# API reference

Base URL: `http://127.0.0.1:8000`

![Swagger UI](images/api-docs.png)

## POST `/api/analyze`
`multipart/form-data`

| Field | Type | Rules |
|---|---|---|
| `resume` | file | `.pdf` or `.docx`, up to 5 MB |
| `jd_text` | string | not empty |

```bash
curl -X POST http://127.0.0.1:8000/api/analyze \
  -F "resume=@uploads/RAHUL_SHARMA.docx" \
  -F "jd_text=<uploads/JOB_DESC.txt"
```

Success:
```json
{"status": "success", "message": "Resume analyzed successfully.", "analysis": "### 1. Overall Evaluation ..."}
```

| Code | Reason |
|---|---|
| 400 | Empty job description, empty or invalid file, unsupported type |
| 413 | File over 5 MB |
| 422 | Missing field |
| 500 | Analysis failed (LLM, parsing, or no skills found in the job description) |

![Analyze endpoint](images/api-analyze.png)

## GET `/api/health`
```json
{"status": "success", "message": "Career Analytics API is running."}
```
