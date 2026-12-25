import re
import json
from .text_extractor import text_extractor
from LogHandler.custome_exception import CustomException

with open("./data/skill_dictionary.json", "r") as f:
    SKILLS = json.load(f)

with open("./data/skill_aliases.json", "r") as f:
    ALIASES = json.load(f)

def extract_skills(text: str) -> list[str]:

    found_skills = set()

    for skill in SKILLS:

        names = [skill] + ALIASES.get(skill, [])

        for name in names:

            pattern = (
                r"(?<!\w)"
                + re.escape(name)
                + r"(?!\w)"
            )

            if re.search(pattern, text, flags=re.IGNORECASE):

                found_skills.add(skill)
                break

    return sorted(found_skills)


def skill_matcher_details(
    resume_text:str, 
    jd_text:str
) -> tuple[list[str], list[str], list[str], list[str], float]:

    try:

        # Extract skills
        resume_skills = extract_skills(resume_text)
        job_skills = extract_skills(jd_text)

        # Calculate match skill, missing skill and percentage
        match_skills = list(set(job_skills) & set(resume_skills))
        missing_skills = list(set(job_skills) - set(resume_skills))
        match_skill_percentage = round((len(match_skills) / len(job_skills)) * 100,2)

        return (
            resume_skills,
            job_skills,
            match_skills,
            missing_skills,
            match_skill_percentage
        )

    except Exception as e:
        raise CustomException(e)




if __name__ == "__main__":

    with open("./uploads/JOB_DESC.txt",'r') as f:
        job_description = f.read()

    resume_description = text_extractor(path="./uploads/RAHUL_SHARMA.docx")

    resume_skills, job_skills, match_skills, missing_skills, match_skill_percentage = skill_matcher_details(
        resume_text=resume_description,
        jd_text=job_description
    )

    print(
        f"resume skills : {resume_skills}\n\n"
        f"job skills : {job_skills}\n\n"
        f"match skills : {match_skills}\n\n"
        f"missing skills : {missing_skills}\n\n"
        f"match skill percentage : {round(match_skill_percentage,2)}%"
    )