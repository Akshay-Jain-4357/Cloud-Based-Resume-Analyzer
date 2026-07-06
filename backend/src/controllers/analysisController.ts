import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/db';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

export const analyzeResumeAgainstJD = async (req: AuthRequest, res: Response) => {
  const { resumeId, jobDescriptionId } = req.body;
  const userId = req.user?.id;

  if (!resumeId || !jobDescriptionId || !userId) {
    return res.status(400).json({ error: 'Resume and Job Description IDs are required.' });
  }

  try {
    const resumeRaw = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
    const jd = await prisma.jobDescription.findFirst({ where: { id: jobDescriptionId, userId } });

    if (!resumeRaw || !jd) {
      return res.status(404).json({ error: 'Resume or Job Description not found.' });
    }

    const resume = parseResumeJsonFields(resumeRaw);

    // Try parsing resume file text locally or use cached parsedData
    let resumeText = "";
    const uploadDir = path.join(__dirname, '../../uploads');
    const localFilePath = path.join(uploadDir, resume.s3Key);
    
    if (fs.existsSync(localFilePath)) {
      resumeText = fs.readFileSync(localFilePath, 'utf-8');
    } else {
      resumeText = JSON.stringify(resume.parsedData);
    }

    const skills = (resume.parsedData as any)?.skills?.technical_skills || [];

    let matchDetails = null;
    let score = 50;

    try {
      const mlResponse = await axios.post(`${ML_SERVICE_URL}/match`, {
        resume_text: resumeText,
        job_description: jd.content,
        resume_skills: skills
      });
      matchDetails = mlResponse.data;
      score = mlResponse.data.match_percentage;
    } catch (mlErr) {
      console.warn('ML Service matching error, using fallback matching:', mlErr);
      const jdKeywords = jd.content.toLowerCase().split(/\W+/);
      const matched = skills.filter((s: string) => jdKeywords.includes(s.toLowerCase()));
      const missing = ["docker", "kubernetes", "aws"].filter(s => !skills.includes(s));
      score = Math.min(Math.max(matched.length * 15, 30), 95);
      
      matchDetails = {
        match_percentage: score,
        matching_skills: matched,
        missing_skills: missing,
        recommended_skills: missing,
        keyword_coverage: matched.length * 10,
        experience_match: "Medium",
        education_match: "Verified"
      };
    }

    // Save Analysis Report
    const analysis = await prisma.resumeAnalysis.create({
      data: {
        resumeId,
        jobDescriptionId,
        score,
        matchDetails: JSON.stringify(matchDetails)
      },
      include: {
        resume: true,
        jobDescription: true
      }
    });

    res.status(201).json(parseAnalysisJsonFields(analysis));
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

const parseAnalysisJsonFields = (analysis: any) => {
  if (!analysis) return analysis;
  try {
    return {
      ...analysis,
      matchDetails: analysis.matchDetails ? JSON.parse(analysis.matchDetails) : null,
      resume: analysis.resume ? parseResumeJsonFields(analysis.resume) : null,
    };
  } catch (e) {
    return analysis;
  }
};

export const getAnalysisHistory = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const history = await prisma.resumeAnalysis.findMany({
      where: {
        resume: { userId }
      },
      include: {
        resume: true,
        jobDescription: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(history.map(parseAnalysisJsonFields));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteAnalysisReport = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const report = await prisma.resumeAnalysis.findFirst({
      where: {
        id,
        resume: { userId }
      }
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    await prisma.resumeAnalysis.delete({ where: { id } });
    res.json({ message: 'Analysis report deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getDashboardAnalytics = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const resumesRaw = await prisma.resume.findMany({ where: { userId } });
    const resumes = resumesRaw.map(parseResumeJsonFields);
    
    const analyses = await prisma.resumeAnalysis.findMany({
      where: { resume: { userId } },
      orderBy: { createdAt: 'asc' }
    });

    const totalResumes = resumes.length;
    const scores = resumes.map(r => r.score);
    const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const bestScore = scores.length > 0 ? Math.max(...scores) : 0;

    // Collect all technical skills and calculate frequencies
    const skillCounts: Record<string, number> = {};
    resumes.forEach(r => {
      const skills = r.parsedData?.skills?.technical_skills || [];
      skills.forEach((s: string) => {
        skillCounts[s] = (skillCounts[s] || 0) + 1;
      });
    });

    const skillsFrequency = Object.entries(skillCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    const matchHistory = analyses.map(a => ({
      date: a.createdAt.toLocaleDateString(),
      score: a.score
    }));

    res.json({
      totalResumes,
      avgScore,
      bestScore,
      skillsFrequency,
      matchHistory
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
