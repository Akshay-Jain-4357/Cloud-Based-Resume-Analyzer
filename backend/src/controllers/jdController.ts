import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/db';

export const createJobDescription = async (req: AuthRequest, res: Response) => {
  const { title, content } = req.body;
  const userId = req.user?.id;

  if (!title || !content || !userId) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  try {
    const jd = await prisma.jobDescription.create({
      data: {
        userId,
        title,
        content,
      },
    });
    res.status(201).json(jd);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getJobDescriptions = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;
  try {
    const jds = await prisma.jobDescription.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(jds);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getJobDescriptionById = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const jd = await prisma.jobDescription.findFirst({
      where: { id, userId },
    });
    if (!jd) {
      return res.status(404).json({ error: 'Job description not found.' });
    }
    res.json(jd);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteJobDescription = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.id;
  try {
    const jd = await prisma.jobDescription.findFirst({
      where: { id, userId },
    });

    if (!jd) {
      return res.status(404).json({ error: 'Job description not found.' });
    }

    await prisma.jobDescription.delete({ where: { id } });
    res.json({ message: 'Job description deleted.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
