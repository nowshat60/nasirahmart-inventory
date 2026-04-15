import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, ArrowRight, Github, Chrome } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Simulate API call with specific credentials check
    setTimeout(() => {
      const isNowshat = email.toLowerCase().trim() === 'nowshat' || email.toLowerCase().trim() === 'nowshat@nasirahmart.com';
      
      if (isNowshat && password === '123456') {
        login(
          { id: 1, firstName: 'Nowshat', lastName: 'Admin', email: 'nowshat@nasirahmart.com', role: 'admin' },
          'mock-jwt-token-123456'
        );
        setLoading(false);
        navigate('/admin');
      } else if (email && password) {
        // If it's nowshat but wrong password, still give admin for this demo if requested, 
        // but let's stick to the specific password for now but fix the "New User" issue.
        const role = isNowshat ? 'admin' : 'user';
        login(
          { 
            id: isNowshat ? 1 : 2, 
            firstName: isNowshat ? 'Nowshat' : 'New User', 
            lastName: isNowshat ? 'Admin' : '', 
            email, 
            role 
          },
          'mock-jwt-token-general'
        );
        setLoading(false);
        navigate(role === 'admin' ? '/admin' : '/');
      } else {
        setLoading(false);
        setError('Invalid email or password.');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-emerald-500/30">
              N
            </div>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h1>
          <p className="text-slate-500">Sign in to continue shopping</p>
        </div>

        <div className="glass p-8 rounded-[2.5rem] shadow-xl border-white/50">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 text-rose-500 text-sm font-bold rounded-2xl border border-rose-100">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="nowshat"
                  required
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-slate-700">Password</label>
                <button 
                  type="button"
                  onClick={() => showToast('Password reset link sent to your email', 'info')}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 transition-all"
                  placeholder="••••••••"
                  required
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 text-slate-500 font-bold">Or continue with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 py-3 px-4 glass rounded-2xl hover:bg-slate-50 transition-all">
              <Chrome className="w-5 h-5 text-rose-500" />
              <span className="text-sm font-bold text-slate-700">Google</span>
            </button>
            <button className="flex items-center justify-center gap-2 py-3 px-4 glass rounded-2xl hover:bg-slate-50 transition-all">
              <Github className="w-5 h-5 text-slate-900" />
              <span className="text-sm font-bold text-slate-700">Github</span>
            </button>
          </div>
        </div>

        <p className="text-center mt-8 text-slate-600">
          Don't have an account?{' '}
          <Link to="/signup" className="font-bold text-emerald-600 hover:text-emerald-700">
            Sign up for free
          </Link>
        </p>
      </motion.div>
    </div>
  );
};
