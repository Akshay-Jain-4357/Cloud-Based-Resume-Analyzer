import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { Sparkles, Mail, Lock, User, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'USER' | 'ADMIN'>('USER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const url = isRegister ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegister ? { email, password, name, role } : { email, password };

    try {
      const res = await axios.post(url, payload);
      login(res.data.token, res.data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleMock = async () => {
    setLoading(true);
    setError('');
    try {
      const mockEmail = 'candidate@gmail.com';
      const mockName = 'Google Candidate';
      const res = await axios.post('/api/auth/google', {
        email: mockEmail,
        name: mockName,
        googleToken: 'mock_google_oauth_token_val_abc123'
      });
      login(res.data.token, res.data.user);
    } catch (err: any) {
      setError('Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-border shadow-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-textPrimary">ResumeIQ AI</h2>
          <p className="text-sm text-mutedText">Cloud-based ATS matching & resume analyzer</p>
        </div>

        {error && (
          <div className="p-3 bg-error/10 border border-error/20 text-error text-xs font-semibold rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-mutedText uppercase mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-mutedText" />
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-mutedText uppercase mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-mutedText" />
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-mutedText uppercase mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-mutedText" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:border-primary"
                required
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-mutedText uppercase mb-1">Role Type</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'USER' | 'ADMIN')}
                className="w-full p-2 border border-border rounded-lg text-sm bg-white"
              >
                <option value="USER">User Account</option>
                <option value="ADMIN">System Admin</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary-hover transition-colors flex items-center justify-center gap-2"
          >
            {loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-border"></div>
          <span className="flex-shrink mx-4 text-xs text-mutedText font-semibold">OR</span>
          <div className="flex-grow border-t border-border"></div>
        </div>

        {/* Google OAuth Button */}
        <button
          onClick={handleGoogleMock}
          disabled={loading}
          className="w-full py-2.5 bg-white border border-border rounded-lg hover:bg-secondary text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          {/* SVG logo for Google */}
          <svg className="h-4 w-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
            <g transform="matrix(1, 0, 0, 1, 0, 0)">
              <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.6 -0.05,-1.2 -0.15,-1.7H21.35z" fill="#4285F4" />
              <path d="M12,20.6c2.43,0 4.47,-0.8 5.96,-2.2l-3.3,-2.58c-0.9,0.6 -2.07,0.98 -3.3,0.98c-2.37,0 -4.38,-1.6 -5.1,-3.78H2.9v2.66c1.5,3 4.6,5 8.1,5z" fill="#34A853" />
              <path d="M6.9,13.02c-0.18,-0.54 -0.28,-1.1 -0.28,-1.7s0.1,-1.16 0.28,-1.7V6.96H2.9C2.26,8.22 1.9,9.64 1.9,11.3s0.36,3.08 1,4.34L6.9,13.02z" fill="#FBBC05" />
              <path d="M12,5.2c1.3,0 2.5,0.45 3.4,1.3l2.6,-2.6C16.4,2.5 14.4,1.7 12,1.7c-3.5,0 -6.6,2 -8.1,5l4,3.14c0.7,-2.18 2.7,-3.78 5.1,-3.78z" fill="#EA4335" />
            </g>
          </svg>
          Continue with Google
        </button>

        <div className="text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-primary font-semibold hover:underline"
          >
            {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
          </button>
        </div>
      </div>
    </div>
  );
};
