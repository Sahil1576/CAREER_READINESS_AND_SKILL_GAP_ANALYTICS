from dotenv import load_dotenv
load_dotenv()

import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from .skill_matcher import skill_matcher_details
from .tfidf_similarity import overall_match_score
from .text_extractor import text_extractor
from .prompt import SYSTEM_PROMPT
from langchain_core.prompts import ChatPromptTemplate
from LogHandler.custome_exception import CustomException

# Initiate LLM
llm = ChatGoogleGenerativeAI(
    model=os.getenv("GEMINI_MODEL_NAME"),
    temperature=0.2,
    max_traies=2,
    timeout=120
)


def analyze_resume(
    resume_path,
    jd_text:str
):

    try:

        # Extracting text
        resume_description = text_extractor(resume_path)
        job_description = jd_text

        # Extract skill related details
        resume_skills, jd_skills, match_skills, missing_skills, match_skill_percentage = skill_matcher_details(
            resume_text=resume_description,
            jd_text=job_description
        )

        # Extract overall similarity score between job description and resume description
        similarity_score = overall_match_score(
            jd_text=job_description,
            resume_text=resume_description
        )

        # Initiate prompt
        prompt = ChatPromptTemplate.from_template(SYSTEM_PROMPT)

        # Create chain
        chain = prompt | llm

        # Invoke chain to generate full summary of answer
        for chunk in chain.stream({
            "jd_text": job_description,
            "resume_text": resume_description,
            "jd_skills": jd_skills,
            "resume_skills": resume_skills,
            "matched_skills": match_skills,
            "missing_skills": missing_skills,
            "skill_match_percentage": match_skill_percentage,
            "overall_similarity_score": similarity_score
        }) : 
            if chunk.text:
                yield chunk.text

        # return response.text

    except Exception as e:
        raise CustomException(e)



if __name__ == "__main__":

    with open("./uploads/JOB_DESC.txt",'r') as f:
        job_description = f.read()

    response = analyze_resume(
        resume_path="./uploads/RAHUL_SHARMA.docx",
        jd_text=job_description
    )

    print(response)