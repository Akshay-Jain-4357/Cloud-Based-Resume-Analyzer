import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/db';
import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

export const getAdminMetrics = async (req: AuthRequest, res: Response) => {
  try {
    const usersCount = await prisma.user.count();
    const resumesCount = await prisma.resume.count();
    const analysesCount = await prisma.resumeAnalysis.count();
    const jobsCount = await prisma.jobDescription.count();

    // Check ML service status
    let mlStatus = "OFFLINE";
    try {
      const mlHealth = await axios.get(`${ML_SERVICE_URL}/health`);
      if (mlHealth.data.status === "healthy") {
        mlStatus = "ONLINE";
      }
    } catch (e) {
      mlStatus = "OFFLINE";
    }

    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });

    const recentResumes = await prisma.resume.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } }
    });

    res.json({
      metrics: {
        usersCount,
        resumesCount,
        analysesCount,
        jobsCount,
        mlStatus
      },
      recentUsers,
      recentResumes
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllUsers = async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteUserByAdmin = async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User and all related records deleted by administrator.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
