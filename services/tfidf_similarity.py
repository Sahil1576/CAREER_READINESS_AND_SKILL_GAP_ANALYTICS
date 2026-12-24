
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .text_extractor import text_extractor


def overall_match_score(
    jd_text:str,
    resume_text:str
) -> float:

    # Initialize TfidfVectorizer
    vectorizer = TfidfVectorizer(stop_words='english')

    # Fit transform on job description and resume description
    tfidf_matrix = vectorizer.fit_transform([jd_text, resume_text])

    # Cosine Similarity
    score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    score = round((score * 100), 2)

    return score



if __name__ == "__main__":

    with open("./uploads/JOB_DESC.txt",'r') as f:
        job_description = f.read()

    resume_description = text_extractor(path="./uploads/RAHUL_SHARMA.docx")

    score = overall_match_score(
        jd_text=job_description,
        resume_text=resume_description
    )
    print(f"similarity score : {score}%")