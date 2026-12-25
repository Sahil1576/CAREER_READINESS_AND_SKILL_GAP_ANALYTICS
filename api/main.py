import os
import tempfile
import logging

from pathlib import Path

from fastapi import (
    FastAPI,
    APIRouter,
    UploadFile,
    File,
    Form,
    HTTPException
)

from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

from services.llm_analyzer import analyze_resume


# ==========================================
# CONFIGURATION
# ==========================================

logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

BASE_DIR = Path(__file__).resolve().parent.parent

FRONTEND_DIR = BASE_DIR / "frontend"


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Career Readiness and Skill Gap Analytics",
    description="AI-powered Resume and Job Description Analysis",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

# Local development only.
# Do not allow null origins in public production.

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "null",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
    allow_credentials=False,
)


# ==========================================
# STATIC FILES
# ==========================================

app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)


# ==========================================
# API ROUTER
# ==========================================

router = APIRouter(
    prefix="/api",
    tags=["Career Analysis"]
)


# ==========================================
# RESUME ANALYSIS ENDPOINT
# ==========================================

@router.post("/analyze")
def analyze_candidate(
    resume: UploadFile = File(...),
    jd_text: str = Form(...)
):

    temp_path = None

    try:

        # ----------------------------------
        # Validate Job Description
        # ----------------------------------

        if not jd_text.strip():
            raise HTTPException(
                status_code=400,
                detail="Job description cannot be empty."
            )

        # ----------------------------------
        # Validate Resume Extension
        # ----------------------------------

        extension = Path(
            resume.filename or ""
        ).suffix.lower()

        if extension not in [".pdf", ".docx"]:
            raise HTTPException(
                status_code=400,
                detail="Only PDF and DOCX files are supported."
            )

        # ----------------------------------
        # Read Uploaded File
        # ----------------------------------

        file_content = resume.file.read(
            MAX_FILE_SIZE + 1
        )

        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Resume file must be under 5 MB."
            )

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="Resume file cannot be empty."
            )

        # ----------------------------------
        # Validate File Signature
        # ----------------------------------

        if extension == ".pdf":

            if not file_content.startswith(b"%PDF-"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid PDF file."
                )

        elif extension == ".docx":

            if not file_content.startswith(b"PK"):
                raise HTTPException(
                    status_code=400,
                    detail="Invalid DOCX file."
                )

        # ----------------------------------
        # Create Temporary Resume File
        # ----------------------------------

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=extension
        ) as temp_file:

            temp_file.write(file_content)

            temp_path = temp_file.name

        # ----------------------------------
        # Stream Resume Analysis
        # ----------------------------------

        def generate_stream():

            try:

                yield from analyze_resume(
                    resume_path=temp_path,
                    jd_text=jd_text
                )

            except Exception:

                logger.exception(
                    "Resume streaming failed"
                )

                yield (
                    "\n\nError: Resume analysis failed. "
                    "Please try again."
                )

            finally:

                # Delete temporary resume after streaming
                if temp_path and os.path.exists(temp_path):

                    try:
                        os.remove(temp_path)

                    except OSError:
                        logger.exception(
                            "Failed to delete temporary resume."
                        )

        # ----------------------------------
        # Return Streaming Response
        # ----------------------------------

        return StreamingResponse(
            generate_stream(),
            media_type="text/plain; charset=utf-8"
        )

    except HTTPException:
        raise

    except Exception:

        logger.exception(
            "Resume analysis failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Resume analysis failed. Please try again."
        )

    finally:

        # ----------------------------------
        # Close Uploaded File
        # ----------------------------------

        resume.file.close()


# ==========================================
# REGISTER API ROUTER
# ==========================================

app.include_router(router)


# ==========================================
# FRONTEND ROUTE
# ==========================================

@app.get("/", include_in_schema=False)
def serve_frontend():

    return FileResponse(
        str(FRONTEND_DIR / "index.html")
    )


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/api/health")
def health_check():

    return {
        "status": "success",
        "message": "Career Analytics API is running."
    }