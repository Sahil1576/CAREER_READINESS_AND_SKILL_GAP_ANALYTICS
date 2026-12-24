# Known issues and possible fixes

| Issue | Possible fix |
|---|---|
| The UI served at `http://127.0.0.1:8000/` has no CSS or JS (`/style.css` returns 404) | Serve the assets at paths that match `index.html`, or change the links to work with `/static` |
| Live Server (port 5500) sends `/api/analyze` to port 5500 | Point `API_URL` to port 8000 for that case |
| A job description with no recognised skills causes a 500 error (division by zero) | Return 0% or a clear message when the JD skill list is empty |
| `python-multipart` is missing from `requirements.txt` | Add it |
| The report's Markdown is shown as plain text | Render it with a Markdown library plus an HTML sanitizer |
| Names are removed only when written as `Name:` | Do not treat cleaned text as anonymous |
| Some skills are counted twice (e.g. NLP and Natural Language Processing) | Merge them into one entry with an alias |
| `nltk` and `langchain-mistralai` are listed but not imported | Remove them if unused |

Resume text and the job description are sent to an external LLM provider (Groq).
