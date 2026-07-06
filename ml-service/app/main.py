import re
import spacy
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

app = FastAPI(title="ResumeIQ AI - ML & NLP Service", version="1.0.0")

# Load spaCy English pipeline
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    # Fallback to loading blank English if en_core_web_sm is missing
    nlp = spacy.blank("en")

# Pre-defined keyword lists for extraction
TECHNICAL_SKILLS = {
    "javascript", "typescript", "python", "java", "c++", "c#", "go", "rust", "ruby", "php", "sql", "nosql",
    "react", "angular", "vue", "next.js", "nuxt", "svelte", "express", "nest.js", "django", "flask", "fastapi",
    "spring boot", "node.js", "laravel", "rails", "html", "css", "tailwind", "sass", "bootstrap",
    "mongodb", "postgresql", "mysql", "redis", "elasticsearch", "cassandra", "dynamodb", "firebase",
    "aws", "azure", "gcp", "docker", "kubernetes", "git", "github", "gitlab", "ci/cd", "jenkins", "terraform",
    "graphql", "rest api", "grpc", "microservices", "machine learning", "deep learning", "nlp", "pandas",
    "numpy", "scikit-learn", "tensorflow", "pytorch", "keras", "opencv", "hadoop", "spark", "tableau", "powerbi"
}

SOFT_SKILLS = {
    "communication", "teamwork", "leadership", "problem solving", "critical thinking", "time management",
    "adaptability", "creativity", "collaboration", "conflict resolution", "negotiation", "decision making",
    "mentoring", "empathy", "interpersonal", "organization", "presentation", "active listening"
}

COMMON_CERTIFICATIONS = [
    "AWS Certified Solutions Architect", "AWS Certified Developer", "Google Cloud Professional",
    "Microsoft Certified", "CompTIA A+", "CompTIA Network+", "CompTIA Security+", "Cisco CCNA",
    "PMP", "Certified Scrum Master", "CSM", "ITIL", "Certified Ethical Hacker", "CEH", "CISSP"
]

COMMON_DEGREES = [
    "bachelor", "master", "ph.d", "phd", "b.s", "m.s", "b.tech", "m.tech", "bca", "mca", "b.sc", "m.sc",
    "computer science", "information technology", "software engineering", "data science", "engineering"
]

class ResumeParseRequest(BaseModel):
    text: str

class MatchRequest(BaseModel):
    resume_text: str
    job_description: str
    resume_skills: List[str]

class CompareRequest(BaseModel):
    resume_text_1: str
    resume_text_2: str
    skills_1: List[str]
    skills_2: List[str]
    job_description: Optional[str] = None

def extract_contact_info(text: str) -> Dict[str, Any]:
    email_regex = r"[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+"
    phone_regex = r"\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}"
    links_regex = r"(https?://[^\s]+)"
    
    emails = re.findall(email_regex, text)
    phones = re.findall(phone_regex, text)
    all_links = re.findall(links_regex, text)
    
    linkedin = [link for link in all_links if "linkedin.com" in link]
    github = [link for link in all_links if "github.com" in link]
    portfolio = [link for link in all_links if "linkedin.com" not in link and "github.com" not in link]
    
    return {
        "email": emails[0] if emails else "",
        "phone": phones[0] if phones else "",
        "links": {
            "linkedin": linkedin[0] if linkedin else "",
            "github": github[0] if github else "",
            "portfolio": portfolio[0] if portfolio else ""
        }
    }

def extract_skills_and_keywords(text: str) -> Dict[str, List[str]]:
    text_lower = text.lower()
    extracted_tech = []
    extracted_soft = []
    
    # Simple direct matching for predefined lists
    for skill in TECHNICAL_SKILLS:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            extracted_tech.append(skill)
            
    for skill in SOFT_SKILLS:
        if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
            extracted_soft.append(skill)
            
    return {
        "technical_skills": sorted(list(set(extracted_tech))),
        "soft_skills": sorted(list(set(extracted_soft)))
    }

def extract_education(text: str) -> List[str]:
    education = []
    lines = text.split("\n")
    for line in lines:
        line_lower = line.lower()
        if any(degree in line_lower for degree in COMMON_DEGREES):
            education.append(line.strip())
    return education[:3]

def extract_experience(text: str) -> List[str]:
    # Extract lines mentioning work, experience, job titles, or companies
    experience = []
    lines = text.split("\n")
    is_exp_section = False
    
    for line in lines:
        line_strip = line.strip()
        if not line_strip:
            continue
        
        # Detect start of Experience section
        if any(keyword in line_strip.lower() for keyword in ["work experience", "professional experience", "employment history", "experience"]):
            is_exp_section = True
            continue
        
        # Detect end of section
        if is_exp_section and any(keyword in line_strip.lower() for keyword in ["education", "skills", "certifications", "projects", "languages"]):
            is_exp_section = False
            
        if is_exp_section:
            if len(line_strip) > 10:
                experience.append(line_strip)
                
    return experience[:5] if experience else ["General professional history identified in text."]

def extract_certifications(text: str) -> List[str]:
    certs = []
    for cert in COMMON_CERTIFICATIONS:
        if cert.lower() in text.lower():
            certs.append(cert)
    return certs

def calculate_ats_score(parsed_data: Dict[str, Any], text: str) -> int:
    score = 0
    
    # 1. Skills coverage (max 30 points)
    tech_count = len(parsed_data.get("skills", {}).get("technical_skills", []))
    soft_count = len(parsed_data.get("skills", {}).get("soft_skills", []))
    score += min(tech_count * 3, 20)
    score += min(soft_count * 2, 10)
    
    # 2. Contact details present (max 10 points)
    if parsed_data.get("email"):
        score += 4
    if parsed_data.get("phone"):
        score += 3
    links = parsed_data.get("links", {})
    if links.get("linkedin") or links.get("github"):
        score += 3
        
    # 3. Experience section check (max 20 points)
    exp = parsed_data.get("experience", [])
    if exp and len(exp) > 0:
        score += 15
        if len(text.split()) > 200:
            score += 5
            
    # 4. Education section check (max 10 points)
    edu = parsed_data.get("education", [])
    if edu and len(edu) > 0:
        score += 10
        
    # 5. Format & Certifications (max 20 points)
    certs = parsed_data.get("certifications", [])
    score += min(len(certs) * 5, 10)
    
    # Readability / Length (max 10 points)
    word_count = len(text.split())
    if 300 <= word_count <= 800:
        score += 10
    elif 150 <= word_count < 300 or 800 < word_count <= 1200:
        score += 5
        
    return int(score)

def generate_feedback(parsed_data: Dict[str, Any], text: str, score: int) -> Dict[str, Any]:
    strengths = []
    weaknesses = []
    suggestions = []
    
    skills = parsed_data.get("skills", {})
    tech_skills = skills.get("technical_skills", [])
    soft_skills = skills.get("soft_skills", [])
    
    if len(tech_skills) >= 8:
        strengths.append("Strong technical skill representation with clear keywords.")
    else:
        weaknesses.append("Low density of technical skills/keywords.")
        suggestions.append("Add specific tools, frameworks, and programming languages relevant to target roles.")
        
    if parsed_data.get("email") and parsed_data.get("phone"):
        strengths.append("Complete contact details including email and phone.")
    else:
        weaknesses.append("Missing primary contact details (email/phone).")
        suggestions.append("Ensure your email and active phone number are in the header.")
        
    links = parsed_data.get("links", {})
    if links.get("linkedin") or links.get("github"):
        strengths.append("Professional online presence links provided.")
    else:
        suggestions.append("Add links to your LinkedIn profile and GitHub portfolio.")
        
    word_count = len(text.split())
    if word_count < 250:
        weaknesses.append("Resume is too short.")
        suggestions.append("Expand on your achievements, roles, and project responsibilities (target 400-600 words).")
    elif word_count > 1000:
        weaknesses.append("Resume is too long.")
        suggestions.append("Condense experience summaries to keep the resume length around 1-2 pages.")
        
    if not parsed_data.get("certifications"):
        suggestions.append("Add relevant industry certifications to boost credibility.")
        
    return {
        "strengths": strengths if strengths else ["Basic contact details and structure found."],
        "weaknesses": weaknesses if weaknesses else ["No critical formatting or content weaknesses found."],
        "suggestions": suggestions if suggestions else ["Looks great! Keep updating keywords for specific jobs."]
    }

@app.post("/extract")
def extract_resume(request: ResumeParseRequest):
    text = request.text
    doc = nlp(text)
    
    # Try to extract Name using spaCy PERSON NER
    name = ""
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            name = ent.text.strip()
            # Clean up obvious non-name strings
            if len(name.split()) >= 2 and len(name) < 40 and not any(kw in name.lower() for kw in ["resume", "curriculum", "cv", "experience"]):
                break
    
    if not name:
        # Fallback to first line
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        name = lines[0] if lines else "Candidate Name"
        
    contact = extract_contact_info(text)
    skills = extract_skills_and_keywords(text)
    education = extract_education(text)
    experience = extract_experience(text)
    certifications = extract_certifications(text)
    
    parsed = {
        "name": name,
        "email": contact["email"],
        "phone": contact["phone"],
        "links": contact["links"],
        "skills": skills,
        "education": education,
        "experience": experience,
        "certifications": certifications,
        "languages": ["English"],  # Default fallback
        "projects": []
    }
    
    score = calculate_ats_score(parsed, text)
    feedback = generate_feedback(parsed, text, score)
    
    return {
        "parsed_data": parsed,
        "ats_score": score,
        "feedback": feedback
    }

@app.post("/match")
def match_resume_to_jd(request: MatchRequest):
    resume_text = request.resume_text
    jd_text = request.job_description
    resume_skills = [s.lower() for s in request.resume_skills]
    
    # Extract keywords from Job Description
    jd_skills_extracted = []
    jd_text_lower = jd_text.lower()
    for skill in TECHNICAL_SKILLS.union(SOFT_SKILLS):
        if re.search(r'\b' + re.escape(skill) + r'\b', jd_text_lower):
            jd_skills_extracted.append(skill)
            
    matching_skills = [s for s in resume_skills if s in jd_skills_extracted]
    missing_skills = [s for s in jd_skills_extracted if s not in resume_skills]
    
    # Semantic/TF-IDF Similarity
    vectorizer = TfidfVectorizer()
    try:
        tfidf = vectorizer.fit_transform([resume_text, jd_text])
        similarity = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
    except Exception:
        similarity = 0.0
        
    match_percentage = int(similarity * 100)
    # Adjust match percentage based on explicit skill overlaps
    if jd_skills_extracted:
        overlap_ratio = len(matching_skills) / len(jd_skills_extracted)
        match_percentage = int((match_percentage * 0.4) + (overlap_ratio * 60))
        
    match_percentage = min(max(match_percentage, 10), 98) # Keep it within reasonable bounds
    
    # Recommended skills (top missing skills)
    recommended = missing_skills[:5]
    
    return {
        "match_percentage": match_percentage,
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "recommended_skills": recommended,
        "keyword_coverage": int((len(matching_skills) / len(jd_skills_extracted) * 100) if jd_skills_extracted else 0),
        "experience_match": "High" if len(resume_skills) > 10 else "Medium",
        "education_match": "Matching" if "bachelor" in resume_text.lower() or "degree" in resume_text.lower() else "Needs Verification"
    }

@app.post("/compare")
def compare_resumes(request: CompareRequest):
    # Vectorizer for quick TF-IDF comparison
    vectorizer = TfidfVectorizer()
    
    text1 = request.resume_text_1
    text2 = request.resume_text_2
    
    skills1 = [s.lower() for s in request.skills_1]
    skills2 = [s.lower() for s in request.skills_2]
    
    score1 = len(skills1) * 3 + (15 if len(text1) > 200 else 0)
    score2 = len(skills2) * 3 + (15 if len(text2) > 200 else 0)
    
    score1 = min(score1, 95)
    score2 = min(score2, 95)
    
    better_resume = "Resume 1" if score1 >= score2 else "Resume 2"
    score_diff = abs(score1 - score2)
    
    # Find unique skills
    unique_to_1 = [s for s in skills1 if s not in skills2]
    unique_to_2 = [s for s in skills2 if s not in skills1]
    
    return {
        "better_resume": better_resume,
        "score_difference": score_diff,
        "resume_1_score": score1,
        "resume_2_score": score2,
        "unique_skills_1": unique_to_1[:8],
        "unique_skills_2": unique_to_2[:8],
        "ats_improvement_suggestions": [
            "Add missing core keywords to align with industry expectations.",
            "Expand on specific project outcomes instead of task lists.",
            "Verify formatting and contact linkages work correctly."
        ]
    }

@app.get("/health")
def health():
    return {"status": "healthy", "nlp_loaded": nlp is not None}
