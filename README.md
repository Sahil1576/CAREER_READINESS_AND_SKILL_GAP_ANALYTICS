# CareerLens AI — Career Readiness and Skill Gap Analytics

Upload a resume (PDF/DOCX), paste a job description, and get matched skills, missing skills, a text similarity score and an LLM-written learning roadmap.

![Home page](docs/images/home.png)

## Features
- PDF and DOCX resume parsing (max 5 MB)
- Removal of emails, phone numbers, URLs and labelled personal fields before analysis
- Dictionary-based skill extraction (1,391 skills, aliases for 102)
- Skill match percentage and TF-IDF cosine similarity
- AI report: evaluation, strengths, skill gaps, roadmap and a 4–6 week action plan (Groq via LangChain)
- FastAPI backend with a plain HTML/CSS/JS frontend

## Tech stack
| Layer | Tools |
|---|---|
| Backend | Python, FastAPI, Uvicorn |
| LLM | LangChain, ChatGroq |
| Text processing | PyMuPDF, docx2txt, regex |
| Similarity | scikit-learn (TF-IDF, cosine) |
| Frontend | HTML, CSS, JavaScript |

## Workflow
```mermaid
flowchart TD
    A[Resume + Job Description] --> B[API validation]
    B --> C[Text extraction]
    C --> D[Personal info removal]
    D --> E[Skill extraction and matching]
    D --> F[TF-IDF similarity]
    E --> G[Prompt]
    F --> G
    G --> H[Groq LLM]
    H --> I[Report in browser]
```

## Quick start
```bash
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt python-multipart
```
Create `.env` in the project root:
```env
GROQ_API_KEY=your_key
GROQ_MODEL_NAME=your_groq_model
```
Run from the project root:
```bash
python -m uvicorn api.main:app --reload
```
Then open `frontend/index.html` directly in your browser. Full steps: [docs/setup.md](docs/setup.md).

## Screenshots
### Analyzer
![Analyzer with resume and job description](docs/images/analyzer-filled.png)

### API docs
![Swagger UI](docs/images/api-docs.png)

## Project structure
```text
├── api/main.py              FastAPI app and endpoints
├── services/                extraction, matching, similarity, prompt, LLM
├── data/                    skill dictionary and aliases
├── frontend/                index.html, script.js, style.css
├── LogHandler/              custom exception
├── uploads/                 sample resume and job description
├── docs/                    documentation and images
└── requirements.txt
```

## Documentation
| File | Contents |
|---|---|
| [Setup](docs/setup.md) | Install, configure, run |
| [Workflow](docs/workflow.md) | What happens in one request |
| [Architecture](docs/architecture.md) | Modules and their roles |
| [API](docs/api.md) | Endpoints, inputs, errors |
| [Frontend](docs/frontend.md) | UI sections and behaviour |
| [Limitations](docs/limitations.md) | Known issues and fixes |

## College Project & Contributors

**CareerLens AI — Career Readiness and Skill Gap Analytics** is a college project developed collaboratively by three students:

1. **Yash Danej** — [GitHub](https://github.com/yashdanej07-cmyk) · [LinkedIn](https://linkedin.com/in/yash-danej-ba1118455)
2. **Sahil Katve** — [GitHub](https://github.com/Sahil1576) · [LinkedIn](https://linkedin.com/in/sahilkatve)
3. **Akshar Makwane** — [GitHub](https://github.com/makwaneakshar-bit) · [LinkedIn](https://linkedin.com/in/akshar-makwane)

All three students are credited as project contributors. This project represents their joint effort in building an AI-powered career readiness and skill gap analysis application.

## License
[MIT](LICENSE)
