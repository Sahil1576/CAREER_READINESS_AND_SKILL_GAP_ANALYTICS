# Setup

## Requirements
- Python 3 (the project was run with 3.12)
- A Groq API key

## Install
```bash
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt python-multipart
```
`python-multipart` is needed by FastAPI for file uploads and is not yet listed in `requirements.txt`.

## Environment variables
| Name | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq authentication |
| `GROQ_MODEL_NAME` | Model used for the report |

Keep `.env` out of Git (it is already in `.gitignore`).

## Run
```bash
python -m uvicorn api.main:app --reload
```
Run it from the project root, because the skill files are loaded from `./data/`.

- UI: open `frontend/index.html` directly
- API docs: http://127.0.0.1:8000/docs
- Health: http://127.0.0.1:8000/api/health

## Run modules on their own
These use the sample files in `uploads/`.
```bash
python -m services.text_extractor
python -m services.skill_matcher
python -m services.tfidf_similarity
python -m services.llm_analyzer     # calls Groq
```
