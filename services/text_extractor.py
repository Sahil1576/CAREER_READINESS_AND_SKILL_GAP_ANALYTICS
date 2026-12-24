from langchain_community.document_loaders import PyMuPDFLoader, Docx2txtLoader
from LogHandler.custome_exception import CustomException
import re


def remove_personal_info(text: str) -> str:

    # Remove email addresses
    text = re.sub(
        r'\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b',
        '',
        text
    )

    # Remove phone numbers (Indian format)
    text = re.sub(
        r'(?<!\w)(?:\+91[\s-]?|91[\s-]?)?[6-9]\d{9}(?!\w)',
        '',
        text
    )

    # Remove LinkedIn, GitHub and portfolio URLs
    text = re.sub(
        r'https?://[^\s]+|www\.[^\s]+',
        '',
        text,
        flags=re.IGNORECASE
    )

    # Remove labeled personal information
    personal_patterns = [
        r'(?im)^\s*Name\s*:\s*.*$',
        r'(?im)^\s*Date of Birth\s*:\s*.*$',
        r'(?im)^\s*DOB\s*:\s*.*$',
        r'(?im)^\s*Gender\s*:\s*.*$',
        r'(?im)^\s*Marital Status\s*:\s*.*$',
        r'(?im)^\s*Address\s*:\s*.*$',
        r'(?im)^\s*Phone\s*:\s*.*$',
        r'(?im)^\s*Mobile\s*:\s*.*$',
        r'(?im)^\s*Email\s*:\s*.*$',
        r'(?im)^\s*LinkedIn\s*:\s*.*$',
        r'(?im)^\s*GitHub\s*:\s*.*$',
        r'(?im)^\s*Portfolio\s*:\s*.*$',
    ]

    for pattern in personal_patterns:
        text = re.sub(pattern, '', text)

    # Remove extra blank lines
    text = re.sub(r'\n{3,}', '\n\n', text)

    return text.strip()


def text_extractor(path: str) -> str:

    try:

        if path.lower().endswith(".docx"):
            loader = Docx2txtLoader(file_path=path)

        elif path.lower().endswith(".pdf"):
            loader = PyMuPDFLoader(file_path=path)

        else:
            raise ValueError("Only PDF and DOCX files are supported.")

        # Load all pages
        documents = loader.load()

        # Combine text from all pages
        resume_text = "\n".join(
            doc.page_content for doc in documents
        )

        # Remove personal information
        cleaned_text = remove_personal_info(resume_text)

        return cleaned_text

    except Exception as e:
        raise CustomException(e)




if __name__ == "__main__":

    content = text_extractor(path="./uploads/RAHUL_SHARMA.docx")
    print(content)