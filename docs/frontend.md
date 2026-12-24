# Frontend

Plain HTML, CSS and JavaScript in `frontend/`.

## Analyzer
![Empty analyzer](images/analyzer.png)

- Click or drag and drop to choose a resume
- Checks file type, size and empty files in the browser
- Character counter for the job description
- Loading state, error messages and "New Analysis" reset
- Results are inserted with `textContent`, so model output is never run as HTML

## Filled form
![Filled analyzer](images/analyzer-filled.png)

## Features section
![Features](images/features.png)

## How it works
![How it works](images/how-it-works.png)

## Privacy section
![Privacy](images/privacy.png)

## API address
Opened as a file, `script.js` calls `http://127.0.0.1:8000/api/analyze`. Otherwise it calls `/api/analyze` on the same origin.
