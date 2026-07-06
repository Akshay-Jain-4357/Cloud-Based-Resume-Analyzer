import { Router } from 'express';
import multer from 'multer';
import { register, login, googleLogin, getProfile } from '../controllers/authController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import {
  uploadAndParseResume,
  getResumes,
  getResumeById,
  deleteResume,
  compareResumes
} from '../controllers/resumeController';
import {
  createJobDescription,
  getJobDescriptions,
  getJobDescriptionById,
  deleteJobDescription
} from '../controllers/jdController';
import {
  analyzeResumeAgainstJD,
  getAnalysisHistory,
  deleteAnalysisReport,
  getDashboardAnalytics
} from '../controllers/analysisController';
import {
  getAdminMetrics,
  getAllUsers,
  deleteUserByAdmin
} from '../controllers/adminController';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Authentication routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/google', googleLogin);
router.get('/auth/profile', authenticateToken, getProfile);

// Resume upload & CRUD
router.post('/resumes/upload', authenticateToken, upload.single('resume'), uploadAndParseResume);
router.get('/resumes', authenticateToken, getResumes);
router.get('/resumes/:id', authenticateToken, getResumeById);
router.delete('/resumes/:id', authenticateToken, deleteResume);
router.post('/resumes/compare', authenticateToken, compareResumes);

// Job description management
router.post('/job-descriptions', authenticateToken, createJobDescription);
router.get('/job-descriptions', authenticateToken, getJobDescriptions);
router.get('/job-descriptions/:id', authenticateToken, getJobDescriptionById);
router.delete('/job-descriptions/:id', authenticateToken, deleteJobDescription);

// Resume Matching & Analysis reports
router.post('/analysis/match', authenticateToken, analyzeResumeAgainstJD);
router.get('/analysis/history', authenticateToken, getAnalysisHistory);
router.delete('/analysis/reports/:id', authenticateToken, deleteAnalysisReport);
router.get('/analysis/dashboard', authenticateToken, getDashboardAnalytics);

// Admin controls
router.get('/admin/metrics', authenticateToken, requireAdmin, getAdminMetrics);
router.get('/admin/users', authenticateToken, requireAdmin, getAllUsers);
router.delete('/admin/users/:id', authenticateToken, requireAdmin, deleteUserByAdmin);

export default router;
