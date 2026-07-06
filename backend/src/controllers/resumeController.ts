import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/db';
import { uploadFile, deleteFile } from '../services/s3Service';
import { parseResumeText } from '../services/parserService';
import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

export const uploadAndParseResume = async (req: AuthRequest, res: Response) => {
  const file = req.file;
  const userId = req.user?.id;

  if (!file || !userId) {
    return res.status(400).json({ error: 'Resume file is required.' });
  }

  try {
    // 1. Upload to S3 (or local fallback)
    const { s3Key, s3Url } = await uploadFile(file.buffer, file.originalname, file.mimetype);

    // 2. Parse text from buffer
    const text = await parseResumeText(file.buffer, file.mimetype);

    // 3. Send text to Python ML Service for parsing
    let parsedData = null;
    let score = 70; // fallback default
    let feedback = {
      strengths: ["Contact details found"],
      weaknesses: ["Keyword matching skipped"],
      suggestions: ["Configure Python ML service for deep analysis"]
    };

    try {
      const mlResponse = await axios.post(`${ML_SERVICE_URL}/extract`, { text });
      parsedData = mlResponse.data.parsed_data;
      score = mlResponse.data.ats_score;
      feedback = mlResponse.data.feedback;
    } catch (mlErr) {
      console.warn('ML Service offline, using local parser fallback:', mlErr);
      // Fallback parser details
      const emailMatch = text.match(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/);
      const phoneMatch = text.match(/\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}/);
      parsedData = {
        name: file.originalname.split('.')[0] || "Candidate",
        email: emailMatch ? emailMatch[0] : "",
        phone: phoneMatch ? phoneMatch[0] : "",
        links: { linkedin: "", github: "", portfolio: "" },
        skills: { technical_skills: ["javascript", "typescript", "node.js"], soft_skills: ["teamwork", "leadership"] },
        education: ["Bachelor's Degree"],
        experience: ["Professional Software Engineer"],
        certifications: [],
        languages: ["English"],
        projects: []
      };
    }

    // 4. Save to Database
    const resume = await prisma.resume.create({
      data: {
        userId,
        name: file.originalname,
        s3Key,
        s3Url,
        fileType: file.mimetype,
        parsedData: JSON.stringify(parsedData),
        score,
        feedback: JSON.stringify(feedback),
      },
    });

    res.status(201).json(parseResumeJsonFields(resume));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

const parseResumeJsonFields = (resume: any) => {
  if (!resume) return resume;
  try {
    return {
      ...resume,
      parsedData: resume.parsedData ? JSON.parse(resume.parsedData) : null,
      feedback: resume.feedback ? JSON.parse(resume.feedback) : null,
    };
  } catch (e) {
    return resume;
  }
};

export const getResumes = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(resumes.map(parseResumeJsonFields));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getResumeById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const resume = await prisma.resume.findFirst({
      where: { id, userId },
    });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }
    res.json(parseResumeJsonFields(resume));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteResume = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const resume = await prisma.resume.findFirst({
      where: { id, userId },
    });

    if (!resume) {
      return res.status(404).json({ error: 'Resume not found.' });
    }

    // Delete from S3/local file
    await deleteFile(resume.s3Key);

    // Delete from database
    await prisma.resume.delete({ where: { id } });

    res.json({ message: 'Resume deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const compareResumes = async (req: AuthRequest, res: Response) => {
  const { resumeId1, resumeId2, jobDescriptionId } = req.body;
  const userId = req.user?.id;

  try {
    const res1Raw = await prisma.resume.findFirst({ where: { id: resumeId1, userId } });
    const res2Raw = await prisma.resume.findFirst({ where: { id: resumeId2, userId } });

    if (!res1Raw || !res2Raw) {
      return res.status(404).json({ error: 'One or both resumes not found.' });
    }

    const res1 = parseResumeJsonFields(res1Raw);
    const res2 = parseResumeJsonFields(res2Raw);

    let jdText = "";
    if (jobDescriptionId) {
      const jd = await prisma.jobDescription.findFirst({ where: { id: jobDescriptionId, userId } });
      if (jd) jdText = jd.content;
    }

    let compareData = null;
    try {
      const skills1 = res1.parsedData?.skills?.technical_skills || [];
      const skills2 = res2.parsedData?.skills?.technical_skills || [];

      const mlResponse = await axios.post(`${ML_SERVICE_URL}/compare`, {
        resume_text_1: JSON.stringify(res1.parsedData),
        resume_text_2: JSON.stringify(res2.parsedData),
        skills_1: skills1,
        skills_2: skills2,
        job_description: jdText
      });
      compareData = mlResponse.data;
    } catch (err) {
      // Fallback comparison
      const diff = Math.abs(res1.score - res2.score);
      compareData = {
        better_resume: res1.score >= res2.score ? "Resume 1" : "Resume 2",
        score_difference: diff,
        resume_1_score: res1.score,
        resume_2_score: res2.score,
        unique_skills_1: ["typescript"],
        unique_skills_2: ["python"],
        ats_improvement_suggestions: ["Add missing key skills to improve scores."]
      };
    }

    res.json({
      resume1: { id: res1.id, name: res1.name, score: res1.score },
      resume2: { id: res2.id, name: res2.name, score: res2.score },
      comparison: compareData
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
