import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  LayoutDashboard,
  UploadCloud,
  FileText,
  Briefcase,
  History as HistoryIcon,
  BarChart3,
  Settings,
  ShieldAlert,
  LogOut,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FolderSync,
  Trash2,
  Search,
  Eye,
  Plus,
  ArrowRightLeft,
  ChevronRight,
  TrendingUp,
  Award,
  Users
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'upload' | 'match' | 'compare' | 'history' | 'admin'>('overview');
  const [resumes, setResumes] = useState<any[]>([]);
  const [jobDescriptions, setJobDescriptions] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalResumes: 0,
    avgScore: 0,
    bestScore: 0,
    skillsFrequency: [],
    matchHistory: []
  });
  
  // Search & filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');

  // Loading and feedback states
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboardData = async () => {
    try {
      const resumesRes = await axios.get('/api/resumes');
      setResumes(resumesRes.data);

      const jdRes = await axios.get('/api/job-descriptions');
      setJobDescriptions(jdRes.data);

      const historyRes = await axios.get('/api/analysis/history');
      setHistory(historyRes.data);

      const analyticsRes = await axios.get('/api/analysis/dashboard');
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  return (
    <div className="flex min-h-screen bg-background text-textPrimary">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-border flex flex-col justify-between">
        <div>
          <div className="h-16 flex items-center px-6 border-b border-border gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg tracking-tight">ResumeIQ AI</span>
          </div>
          
          <nav className="p-4 space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'overview'
                  ? 'bg-primary/10 text-primary'
                  : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
              }`}
            >
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'upload'
                  ? 'bg-primary/10 text-primary'
                  : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
              }`}
            >
              <UploadCloud className="mr-3 h-5 w-5" />
              Upload Resumes
            </button>
            <button
              onClick={() => setActiveTab('match')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'match'
                  ? 'bg-primary/10 text-primary'
                  : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
              }`}
            >
              <Briefcase className="mr-3 h-5 w-5" />
              Job Matcher
            </button>
            <button
              onClick={() => setActiveTab('compare')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'compare'
                  ? 'bg-primary/10 text-primary'
                  : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
              }`}
            >
              <ArrowRightLeft className="mr-3 h-5 w-5" />
              Compare Resumes
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'history'
                  ? 'bg-primary/10 text-primary'
                  : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
              }`}
            >
              <HistoryIcon className="mr-3 h-5 w-5" />
              Analysis History
            </button>
            {user?.role === 'ADMIN' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  activeTab === 'admin'
                    ? 'bg-primary/10 text-primary'
                    : 'text-textSecondary hover:bg-secondary hover:text-textPrimary'
                }`}
              >
                <ShieldAlert className="mr-3 h-5 w-5" />
                Admin Dashboard
              </button>
            )}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
              {user?.name?.[0].toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-mutedText truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center px-4 py-2 text-sm font-medium text-error hover:bg-error/10 rounded-lg transition-colors"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Dashboard Content */}
      <main className="flex-1 flex flex-col min-h-0 bg-[#FAFAFA]">
        <header className="h-16 border-b border-border bg-white flex items-center justify-between px-8">
          <h1 className="text-xl font-bold tracking-tight text-textPrimary">
            {activeTab === 'overview' && 'Overview'}
            {activeTab === 'upload' && 'Upload Resumes'}
            {activeTab === 'match' && 'Job Description Matcher'}
            {activeTab === 'compare' && 'Compare Resumes'}
            {activeTab === 'history' && 'Analysis History'}
            {activeTab === 'admin' && 'Admin Control Console'}
          </h1>
          <div className="text-sm text-textSecondary font-medium">
            Welcome, <span className="text-primary font-semibold">{user?.name}</span> ({user?.role})
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {activeTab === 'overview' && (
            <Overview analytics={analytics} resumes={resumes} />
          )}

          {activeTab === 'upload' && (
            <UploadResumes
              resumes={resumes}
              onRefresh={fetchDashboardData}
              showToast={showToast}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              scoreFilter={scoreFilter}
              setScoreFilter={setScoreFilter}
            />
          )}

          {activeTab === 'match' && (
            <JobMatcher
              resumes={resumes}
              jobDescriptions={jobDescriptions}
              onRefresh={fetchDashboardData}
              showToast={showToast}
            />
          )}

          {activeTab === 'compare' && (
            <CompareResumes
              resumes={resumes}
              jobDescriptions={jobDescriptions}
              showToast={showToast}
            />
          )}

          {activeTab === 'history' && (
            <AnalysisHistory
              history={history}
              onRefresh={fetchDashboardData}
              showToast={showToast}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanel showToast={showToast} />
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2 bg-white px-4 py-3 rounded-lg shadow-xl border border-border">
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-success" />
          ) : (
            <XCircle className="h-5 w-5 text-error" />
          )}
          <span className="text-sm font-medium text-textPrimary">{toast.message}</span>
        </div>
      )}
    </div>
  );
};

/* --- Overview Sub-Component --- */
const Overview: React.FC<{ analytics: any; resumes: any[] }> = ({ analytics, resumes }) => {
  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-mutedText">Total Resumes</p>
            <h3 className="text-3xl font-extrabold mt-1">{analytics.totalResumes || 0}</h3>
          </div>
          <div className="p-3 bg-primary/10 text-primary rounded-xl">
            <FileText className="h-6 w-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-mutedText">Average ATS Score</p>
            <h3 className="text-3xl font-extrabold mt-1">{analytics.avgScore || 0} / 100</h3>
          </div>
          <div className="p-3 bg-accent/10 text-accent rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-mutedText">Best ATS Score</p>
            <h3 className="text-3xl font-extrabold mt-1">{analytics.bestScore || 0} / 100</h3>
          </div>
          <div className="p-3 bg-success/10 text-success rounded-xl">
            <Award className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Score Trend Area Chart */}
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <h4 className="text-base font-bold mb-4">ATS Match Percentage History</h4>
          <div className="h-80">
            {analytics.matchHistory && analytics.matchHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.matchHistory}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={12} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-mutedText text-sm">
                Analyze resumes against job roles to view performance trends.
              </div>
            )}
          </div>
        </div>

        {/* Skills Frequency Chart */}
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <h4 className="text-base font-bold mb-4">Skills Frequency Analysis</h4>
          <div className="h-80">
            {analytics.skillsFrequency && analytics.skillsFrequency.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.skillsFrequency} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                  <XAxis type="number" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={12} tickLine={false} width={100} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#2563EB" radius={[0, 4, 4, 0]}>
                    {analytics.skillsFrequency.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#2563EB' : '#0EA5E9'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-mutedText text-sm">
                Upload resumes to extract and map professional skills.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Upload Resume Component --- */
const UploadResumes: React.FC<{
  resumes: any[];
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  scoreFilter: string;
  setScoreFilter: (v: string) => void;
}> = ({ resumes, onRefresh, showToast, searchQuery, setSearchQuery, scoreFilter, setScoreFilter }) => {
  const [uploading, setUploading] = useState(false);
  const [selectedResume, setSelectedResume] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      showToast('Only PDF and DOCX formats are supported.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);

    try {
      await axios.post('/api/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      showToast('Resume uploaded and parsed successfully!', 'success');
      onRefresh();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Failed to process resume.', 'error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this resume?')) return;
    try {
      await axios.delete(`/api/resumes/${id}`);
      showToast('Resume deleted.', 'success');
      if (selectedResume?.id === id) setSelectedResume(null);
      onRefresh();
    } catch (err) {
      showToast('Failed to delete resume.', 'error');
    }
  };

  // Filtering resumes
  const filteredResumes = resumes.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (res.parsedData?.name && res.parsedData.name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (scoreFilter === 'all') return matchesSearch;
    if (scoreFilter === 'high') return matchesSearch && res.score >= 80;
    if (scoreFilter === 'medium') return matchesSearch && res.score >= 50 && res.score < 80;
    if (scoreFilter === 'low') return matchesSearch && res.score < 50;
    return matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* File Upload & List panel */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <h4 className="font-bold mb-4">Add Resumes</h4>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-[#FAFAFA]"
          >
            <UploadCloud className="h-10 w-10 text-mutedText mb-3" />
            <p className="text-sm font-semibold text-textPrimary">Click to upload resume</p>
            <p className="text-xs text-mutedText mt-1">Supports PDF, DOCX (Max 10MB)</p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUpload}
              className="hidden"
              accept=".pdf,.docx"
            />
          </div>
          {uploading && (
            <div className="mt-4 flex items-center space-x-2 text-xs text-primary font-semibold">
              <FolderSync className="h-4 w-4 animate-spin" />
              <span>Parsing keywords & structuring experience data...</span>
            </div>
          )}
        </div>

        {/* List of resumes */}
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm flex flex-col max-h-[500px]">
          <h4 className="font-bold mb-3">Your Resumes</h4>
          
          <div className="relative mb-3">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-mutedText" />
            <input
              type="text"
              placeholder="Search resumes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex gap-2 mb-3">
            {['all', 'high', 'medium', 'low'].map((f) => (
              <button
                key={f}
                onClick={() => setScoreFilter(f)}
                className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                  scoreFilter === f ? 'bg-primary text-white border-primary' : 'bg-white border-border text-textSecondary'
                }`}
              >
                {f.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredResumes.map((res) => (
              <div
                key={res.id}
                onClick={() => setSelectedResume(res)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between ${
                  selectedResume?.id === res.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate text-textPrimary">{res.name}</p>
                  <p className="text-xs text-mutedText">Score: <span className="font-bold text-primary">{res.score}/100</span></p>
                </div>
                <button 
                  onClick={(e) => handleDelete(res.id, e)}
                  className="p-1.5 hover:bg-error/10 hover:text-error text-mutedText rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {filteredResumes.length === 0 && (
              <p className="text-center text-xs text-mutedText py-8">No resumes found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Parser Details View panel */}
      <div className="lg:col-span-2">
        {selectedResume ? (
          <div className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-8">
            <div className="flex items-start justify-between border-b border-border pb-6">
              <div>
                <h3 className="text-2xl font-bold text-textPrimary">{selectedResume.parsedData?.name || selectedResume.name}</h3>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-textSecondary mt-2">
                  <span>Email: <strong className="text-textPrimary">{selectedResume.parsedData?.email || 'N/A'}</strong></span>
                  <span>Phone: <strong className="text-textPrimary">{selectedResume.parsedData?.phone || 'N/A'}</strong></span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-mutedText uppercase">ATS Quality Score</p>
                <div className="text-3xl font-extrabold text-primary mt-1">{selectedResume.score} <span className="text-sm font-normal text-mutedText">/100</span></div>
              </div>
            </div>

            {/* Links and Profiles */}
            <div>
              <h4 className="font-bold text-sm text-mutedText uppercase tracking-wider mb-2">Links & Portfolio</h4>
              <div className="flex flex-wrap gap-3">
                {selectedResume.parsedData?.links?.linkedin && (
                  <a href={selectedResume.parsedData.links.linkedin} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-secondary text-xs font-semibold rounded-lg hover:text-primary">LinkedIn</a>
                )}
                {selectedResume.parsedData?.links?.github && (
                  <a href={selectedResume.parsedData.links.github} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-secondary text-xs font-semibold rounded-lg hover:text-primary">GitHub</a>
                )}
                {selectedResume.parsedData?.links?.portfolio && (
                  <a href={selectedResume.parsedData.links.portfolio} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-secondary text-xs font-semibold rounded-lg hover:text-primary">Portfolio</a>
                )}
                {!selectedResume.parsedData?.links?.linkedin && !selectedResume.parsedData?.links?.github && !selectedResume.parsedData?.links?.portfolio && (
                  <span className="text-xs text-mutedText">No social links extracted.</span>
                )}
              </div>
            </div>

            {/* Skills tags */}
            <div>
              <h4 className="font-bold text-sm text-mutedText uppercase tracking-wider mb-3">Extracted Skills</h4>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-textSecondary mb-2">Technical Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedResume.parsedData?.skills?.technical_skills?.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 bg-primary/5 text-primary text-xs font-medium rounded-full">{s}</span>
                    )) || <span className="text-xs text-mutedText">None found.</span>}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-textSecondary mb-2">Soft Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedResume.parsedData?.skills?.soft_skills?.map((s: string) => (
                      <span key={s} className="px-2.5 py-1 bg-accent/5 text-accent text-xs font-medium rounded-full">{s}</span>
                    )) || <span className="text-xs text-mutedText">None found.</span>}
                  </div>
                </div>
              </div>
            </div>

            {/* Experience and Education */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-sm text-mutedText uppercase tracking-wider mb-3">Professional Experience</h4>
                <ul className="space-y-2 list-disc pl-5 text-sm text-textSecondary">
                  {selectedResume.parsedData?.experience?.map((exp: string, idx: number) => (
                    <li key={idx}>{exp}</li>
                  )) || <li>No structured experience detected.</li>}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-sm text-mutedText uppercase tracking-wider mb-3">Education History</h4>
                <ul className="space-y-2 list-disc pl-5 text-sm text-textSecondary">
                  {selectedResume.parsedData?.education?.map((edu: string, idx: number) => (
                    <li key={idx}>{edu}</li>
                  )) || <li>No structured degrees detected.</li>}
                </ul>
              </div>
            </div>

            {/* AI Feedback Recommendations */}
            <div className="bg-[#FAFAFA] p-6 rounded-2xl border border-border">
              <h4 className="font-bold text-base mb-4 flex items-center"><Sparkles className="h-5 w-5 text-primary mr-2" /> ResumeIQ Improvement Feedback</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                <div>
                  <p className="font-bold text-success mb-2">Strengths</p>
                  <ul className="space-y-1.5 text-textSecondary list-inside list-disc">
                    {selectedResume.feedback?.strengths?.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    )) || <li>Ready to evaluate.</li>}
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-error mb-2">Weaknesses</p>
                  <ul className="space-y-1.5 text-textSecondary list-inside list-disc">
                    {selectedResume.feedback?.weaknesses?.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    )) || <li>None found.</li>}
                  </ul>
                </div>
                <div>
                  <p className="font-bold text-warning mb-2">Suggestions</p>
                  <ul className="space-y-1.5 text-textSecondary list-inside list-disc">
                    {selectedResume.feedback?.suggestions?.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    )) || <li>Format looks solid.</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-96 bg-white border border-border rounded-2xl flex flex-col items-center justify-center text-mutedText">
            <FileText className="h-12 w-12 text-border mb-3" />
            <p className="text-sm font-semibold">Select a resume to view parsed data analysis.</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* --- Job Description Matcher Component --- */
const JobMatcher: React.FC<{
  resumes: any[];
  jobDescriptions: any[];
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
}> = ({ resumes, jobDescriptions, onRefresh, showToast }) => {
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedJdId, setSelectedJdId] = useState('');
  const [jdTitle, setJdTitle] = useState('');
  const [jdContent, setJdContent] = useState('');
  
  const [isCreatingJd, setIsCreatingJd] = useState(false);
  const [matching, setMatching] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleCreateJd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jdTitle || !jdContent) {
      showToast('Please enter both title and job details.', 'error');
      return;
    }
    try {
      const res = await axios.post('/api/job-descriptions', { title: jdTitle, content: jdContent });
      showToast('Job description saved successfully.', 'success');
      setJdTitle('');
      setJdContent('');
      setIsCreatingJd(false);
      onRefresh();
      setSelectedJdId(res.data.id);
    } catch (err) {
      showToast('Failed to save job description.', 'error');
    }
  };

  const handleMatch = async () => {
    if (!selectedResumeId || !selectedJdId) {
      showToast('Select both a resume and job description to compare.', 'error');
      return;
    }

    setMatching(true);
    try {
      const res = await axios.post('/api/analysis/match', {
        resumeId: selectedResumeId,
        jobDescriptionId: selectedJdId
      });
      setReport(res.data);
      showToast('ATS Skill Match calculated!', 'success');
    } catch (err) {
      showToast('Failed to run match query.', 'error');
    } finally {
      setMatching(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Selector Panels */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm space-y-4">
          <h4 className="font-bold">1. Select Target Resume</h4>
          <select
            value={selectedResumeId}
            onChange={(e) => setSelectedResumeId(e.target.value)}
            className="w-full p-2.5 border border-border rounded-lg text-sm bg-white"
          >
            <option value="">-- Choose Resume --</option>
            {resumes.map(r => (
              <option key={r.id} value={r.id}>{r.name} (Score: {r.score})</option>
            ))}
          </select>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold">2. Job Description</h4>
            <button
              onClick={() => setIsCreatingJd(!isCreatingJd)}
              className="text-xs font-semibold text-primary hover:text-primary-hover flex items-center"
            >
              <Plus className="h-4 w-4 mr-1" /> Create New
            </button>
          </div>

          {isCreatingJd ? (
            <form onSubmit={handleCreateJd} className="space-y-3">
              <input
                type="text"
                placeholder="Job Title (e.g. Frontend Engineer)"
                value={jdTitle}
                onChange={(e) => setJdTitle(e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
              <textarea
                placeholder="Paste key responsibilities, experience criteria, and tech stack details here..."
                value={jdContent}
                rows={5}
                onChange={(e) => setJdContent(e.target.value)}
                className="w-full p-2 border border-border rounded-lg text-sm"
              />
              <div className="flex gap-2">
                <button type="submit" className="px-3 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-hover">Save</button>
                <button type="button" onClick={() => setIsCreatingJd(false)} className="px-3 py-1.5 bg-secondary text-xs font-semibold rounded-lg">Cancel</button>
              </div>
            </form>
          ) : (
            <select
              value={selectedJdId}
              onChange={(e) => setSelectedJdId(e.target.value)}
              className="w-full p-2.5 border border-border rounded-lg text-sm bg-white"
            >
              <option value="">-- Choose Job Description --</option>
              {jobDescriptions.map(jd => (
                <option key={jd.id} value={jd.id}>{jd.title}</option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={handleMatch}
          disabled={matching || !selectedResumeId || !selectedJdId}
          className="w-full py-3 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-hover transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {matching ? <FolderSync className="h-5 w-5 animate-spin" /> : 'Run ATS Match Report'}
        </button>
      </div>

      {/* Match Report View */}
      <div className="lg:col-span-2">
        {report ? (
          <div className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-8">
            <div className="flex items-center justify-between border-b border-border pb-6">
              <div>
                <h3 className="text-xl font-bold">ATS Alignment: {report.jobDescription?.title}</h3>
                <p className="text-sm text-mutedText mt-1">Matched with {report.resume?.name}</p>
              </div>
              <div className="text-center">
                <span className="text-xs font-semibold text-mutedText uppercase block">Match Rating</span>
                <span className="text-4xl font-extrabold text-primary">{report.score}%</span>
              </div>
            </div>

            {/* Progress indicators */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-secondary/50 rounded-xl border border-border">
                <span className="text-xs text-mutedText font-semibold uppercase">Keyword Overlap</span>
                <div className="text-xl font-bold mt-1 text-textPrimary">{report.matchDetails?.keyword_coverage}%</div>
              </div>
              <div className="p-4 bg-secondary/50 rounded-xl border border-border">
                <span className="text-xs text-mutedText font-semibold uppercase">Experience Match</span>
                <div className="text-xl font-bold mt-1 text-textPrimary">{report.matchDetails?.experience_match}</div>
              </div>
              <div className="p-4 bg-secondary/50 rounded-xl border border-border">
                <span className="text-xs text-mutedText font-semibold uppercase">Education Alignment</span>
                <div className="text-xl font-bold mt-1 text-textPrimary">{report.matchDetails?.education_match}</div>
              </div>
            </div>

            {/* Matching & Missing Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-sm text-success flex items-center mb-3">
                  <CheckCircle2 className="h-5 w-5 mr-2" /> Matching Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {report.matchDetails?.matching_skills?.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-success/10 text-success text-xs font-medium rounded-full">{s}</span>
                  )) || <span className="text-xs text-mutedText">No skills matched yet.</span>}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-sm text-error flex items-center mb-3">
                  <AlertTriangle className="h-5 w-5 mr-2" /> Missing Keywords
                </h4>
                <div className="flex flex-wrap gap-2">
                  {report.matchDetails?.missing_skills?.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-error/10 text-error text-xs font-medium rounded-full">{s}</span>
                  )) || <span className="text-xs text-mutedText">Perfect skill alignment!</span>}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-6 bg-accent/5 rounded-xl border border-accent/20">
              <h4 className="font-bold text-accent text-sm mb-2">Recommended Optimization Strategy</h4>
              <ul className="space-y-1.5 text-sm list-inside list-disc text-textSecondary">
                {report.matchDetails?.recommended_skills?.map((s: string, idx: number) => (
                  <li key={idx}>Integrate keywords relating to <strong className="text-textPrimary">{s}</strong> naturally into your work history descriptions.</li>
                )) || <li>Your resume matches the target job description well. No structural adjustments needed.</li>}
              </ul>
            </div>
          </div>
        ) : (
          <div className="h-96 bg-white border border-border rounded-2xl flex flex-col items-center justify-center text-mutedText">
            <Briefcase className="h-12 w-12 text-border mb-3" />
            <p className="text-sm font-semibold">Run a match assessment to identify skill and keyword alignment.</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* --- Resume Comparison Component --- */
const CompareResumes: React.FC<{
  resumes: any[];
  jobDescriptions: any[];
  showToast: (msg: string, type: 'success' | 'error') => void;
}> = ({ resumes, jobDescriptions, showToast }) => {
  const [res1, setRes1] = useState('');
  const [res2, setRes2] = useState('');
  const [jdId, setJdId] = useState('');
  const [comparing, setComparing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleCompare = async () => {
    if (!res1 || !res2) {
      showToast('Select two resumes to compare side-by-side.', 'error');
      return;
    }
    setComparing(true);
    try {
      const res = await axios.post('/api/resumes/compare', {
        resumeId1: res1,
        resumeId2: res2,
        jobDescriptionId: jdId || undefined
      });
      setResult(res.data);
      showToast('Side-by-side comparison complete!', 'success');
    } catch (err) {
      showToast('Failed to compare resumes.', 'error');
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Selectors */}
      <div className="bg-white p-6 rounded-2xl border border-border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-mutedText uppercase mb-2">Resume 1</label>
          <select value={res1} onChange={(e) => setRes1(e.target.value)} className="w-full p-2 border border-border rounded-lg text-sm bg-white">
            <option value="">-- Choose Resume 1 --</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-mutedText uppercase mb-2">Resume 2</label>
          <select value={res2} onChange={(e) => setRes2(e.target.value)} className="w-full p-2 border border-border rounded-lg text-sm bg-white">
            <option value="">-- Choose Resume 2 --</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-mutedText uppercase mb-2">Job Description (Optional)</label>
          <select value={jdId} onChange={(e) => setJdId(e.target.value)} className="w-full p-2 border border-border rounded-lg text-sm bg-white">
            <option value="">-- Target Job JD --</option>
            {jobDescriptions.map(jd => <option key={jd.id} value={jd.id}>{jd.title}</option>)}
          </select>
        </div>
        <button
          onClick={handleCompare}
          disabled={comparing || !res1 || !res2}
          className="w-full py-2 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
        >
          {comparing ? <FolderSync className="h-4 w-4 animate-spin" /> : 'Compare Resumes'}
        </button>
      </div>

      {result && (
        <div className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-8">
          <div className="flex items-center justify-between border-b border-border pb-6">
            <div>
              <h3 className="text-xl font-bold">Analysis Recommendation</h3>
              <p className="text-sm text-textSecondary mt-1">
                Optimized Resume: <strong className="text-success">{result.comparison?.better_resume}</strong> (Score Difference: <strong className="text-primary">{result.comparison?.score_difference} pts</strong>)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-secondary/30 rounded-xl border border-border">
              <h4 className="font-bold text-sm text-textPrimary mb-3">{result.resume1?.name}</h4>
              <div className="text-2xl font-black text-primary mb-4">{result.resume1?.score} / 100</div>
              <p className="text-xs font-bold text-mutedText mb-2 uppercase">Unique Core Skills</p>
              <div className="flex flex-wrap gap-2">
                {result.comparison?.unique_skills_1?.map((s: string) => (
                  <span key={s} className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-semibold rounded">{s}</span>
                )) || <span className="text-xs text-mutedText">None.</span>}
              </div>
            </div>

            <div className="p-6 bg-secondary/30 rounded-xl border border-border">
              <h4 className="font-bold text-sm text-textPrimary mb-3">{result.resume2?.name}</h4>
              <div className="text-2xl font-black text-primary mb-4">{result.resume2?.score} / 100</div>
              <p className="text-xs font-bold text-mutedText mb-2 uppercase">Unique Core Skills</p>
              <div className="flex flex-wrap gap-2">
                {result.comparison?.unique_skills_2?.map((s: string) => (
                  <span key={s} className="px-2 py-0.5 bg-accent/10 text-accent text-xs font-semibold rounded">{s}</span>
                )) || <span className="text-xs text-mutedText">None.</span>}
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#FAFAFA] rounded-xl border border-border">
            <h4 className="font-bold text-sm text-textPrimary mb-3">Actionable Optimization Plan</h4>
            <ul className="space-y-2 text-sm text-textSecondary list-disc pl-5">
              {result.comparison?.ats_improvement_suggestions?.map((item: string, idx: number) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

/* --- Analysis History Component --- */
const AnalysisHistory: React.FC<{
  history: any[];
  onRefresh: () => void;
  showToast: (msg: string, type: 'success' | 'error') => void;
}> = ({ history, onRefresh, showToast }) => {
  const [selectedReport, setSelectedReport] = useState<any>(null);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await axios.delete(`/api/analysis/reports/${id}`);
      showToast('Report deleted.', 'success');
      if (selectedReport?.id === id) setSelectedReport(null);
      onRefresh();
    } catch (err) {
      showToast('Failed to delete report.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Reports List */}
      <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-border shadow-sm max-h-[600px] overflow-y-auto space-y-3">
        <h4 className="font-bold mb-2">Previous Evaluations</h4>
        {history.map((h) => (
          <div
            key={h.id}
            onClick={() => setSelectedReport(h)}
            className={`p-4 rounded-xl border cursor-pointer transition-colors relative flex flex-col justify-between ${
              selectedReport?.id === h.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-semibold text-mutedText">{new Date(h.createdAt).toLocaleDateString()}</span>
              <button 
                onClick={(e) => handleDelete(h.id, e)}
                className="text-mutedText hover:text-error transition-colors p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm font-semibold truncate text-textPrimary">{h.resume?.name}</p>
            <p className="text-xs text-textSecondary truncate mt-1">JD: {h.jobDescription?.title}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-bold text-primary">Match Rating:</span>
              <span className="text-sm font-black text-primary">{h.score}%</span>
            </div>
          </div>
        ))}
        {history.length === 0 && (
          <p className="text-center text-xs text-mutedText py-8">No historical analysis records found.</p>
        )}
      </div>

      {/* Reports Details view */}
      <div className="lg:col-span-2">
        {selectedReport ? (
          <div className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-xl font-bold">Role: {selectedReport.jobDescription?.title}</h3>
                <p className="text-xs text-mutedText mt-1">Evaluated on {new Date(selectedReport.createdAt).toLocaleString()}</p>
              </div>
              <div className="text-center">
                <span className="text-xs font-semibold text-mutedText uppercase block">Match Score</span>
                <span className="text-4xl font-extrabold text-primary">{selectedReport.score}%</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs font-bold text-mutedText uppercase block mb-1">Resume File</span>
                <span className="font-semibold text-textPrimary">{selectedReport.resume?.name}</span>
              </div>
              <div>
                <span className="text-xs font-bold text-mutedText uppercase block mb-1">Upload Source Link</span>
                <a href={selectedReport.resume?.s3Url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-semibold block truncate">{selectedReport.resume?.s3Url}</a>
              </div>
            </div>

            <div className="border-t border-border pt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-sm text-success mb-2">Matching Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedReport.matchDetails?.matching_skills?.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-success/10 text-success text-xs font-medium rounded-full">{s}</span>
                  )) || <span className="text-xs text-mutedText">None.</span>}
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-sm text-error mb-2">Missing Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedReport.matchDetails?.missing_skills?.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-error/10 text-error text-xs font-medium rounded-full">{s}</span>
                  )) || <span className="text-xs text-mutedText">None.</span>}
                </div>
              </div>
            </div>

            {selectedReport.jobDescription?.content && (
              <div className="border-t border-border pt-4">
                <h4 className="font-bold text-sm text-textPrimary mb-2">Evaluated Job Details</h4>
                <p className="text-xs text-textSecondary bg-[#FAFAFA] p-3 rounded-lg border border-border max-h-40 overflow-y-auto whitespace-pre-line">{selectedReport.jobDescription.content}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="h-96 bg-white border border-border rounded-2xl flex flex-col items-center justify-center text-mutedText">
            <HistoryIcon className="h-12 w-12 text-border mb-3" />
            <p className="text-sm font-semibold">Select an analysis card from the history to view full reports.</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* --- Admin Panel Sub-Component --- */
const AdminPanel: React.FC<{ showToast: (msg: string, type: 'success' | 'error') => void }> = ({ showToast }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    try {
      const metricsRes = await axios.get('/api/admin/metrics');
      setMetrics(metricsRes.data.metrics);
      
      const usersRes = await axios.get('/api/admin/users');
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user? All their uploaded resumes and reports will be removed.')) return;
    try {
      await axios.delete(`/api/admin/users/${id}`);
      showToast('User deleted from database.', 'success');
      fetchAdminData();
    } catch (err) {
      showToast('Failed to delete user.', 'error');
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (loading) return <div className="text-center py-8">Loading system logs...</div>;

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <p className="text-xs font-semibold text-mutedText uppercase">Total Users Registered</p>
          <h3 className="text-3xl font-extrabold mt-1">{metrics?.usersCount || 0}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <p className="text-xs font-semibold text-mutedText uppercase">Resumes Uploaded</p>
          <h3 className="text-3xl font-extrabold mt-1">{metrics?.resumesCount || 0}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <p className="text-xs font-semibold text-mutedText uppercase">NLP Analyses Run</p>
          <h3 className="text-3xl font-extrabold mt-1">{metrics?.analysesCount || 0}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-border shadow-sm">
          <p className="text-xs font-semibold text-mutedText uppercase">FastAPI ML Status</p>
          <h3 className={`text-xl font-bold mt-2.5 flex items-center ${metrics?.mlStatus === 'ONLINE' ? 'text-success' : 'text-error'}`}>
            <span className={`inline-block w-2.5 h-2.5 rounded-full mr-2 ${metrics?.mlStatus === 'ONLINE' ? 'bg-success animate-pulse' : 'bg-error'}`}></span>
            {metrics?.mlStatus || 'OFFLINE'}
          </h3>
        </div>
      </div>

      {/* User Management List */}
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-[#FAFAFA]">
          <h4 className="font-bold">System Users Management</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-mutedText font-semibold">
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email Address</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Joined Date</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-secondary/30">
                  <td className="px-6 py-4 font-semibold text-textPrimary">{u.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-textSecondary">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                      u.role === 'ADMIN' ? 'bg-primary/10 text-primary' : 'bg-secondary text-textSecondary'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-mutedText">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleDeleteUser(u.id)}
                      disabled={u.role === 'ADMIN'}
                      className="text-error hover:bg-error/10 disabled:opacity-30 p-1.5 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
