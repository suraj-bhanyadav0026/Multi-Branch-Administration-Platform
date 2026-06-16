import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Shield, Building, Lock, User, Mail, Phone, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [branchName, setBranchName] = useState('');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchPhone, setBranchPhone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!branchName || !username || !password) {
          throw new Error('Please fill in all required fields');
        }
        const data = await api.register({
          username,
          email,
          password,
          branchName,
          branchAddress,
          branchPhone,
        });
        login(data.user, data.token);
        navigate('/');
      } else {
        if (!username || !password) {
          throw new Error('Please fill in all fields');
        }
        const data = await api.login({ username, password });
        login(data.user, data.token);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#66fcf1]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#c5c6c7]/5 rounded-full blur-3xl" />

      {/* Card */}
      <div className="w-full max-w-md bg-[#1f2833]/80 border border-[#66fcf1]/20 rounded-2xl p-8 shadow-2xl backdrop-blur-md z-10 transition-all duration-300">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] flex items-center justify-center text-[#0b0c10] font-black text-2xl shadow-xl shadow-[#66fcf1]/10 mb-3">
            G
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">GogaTrack System</h1>
          <p className="text-xs text-slate-400 mt-1">Smart Hotel & Sweet Shop Management</p>
        </div>

        {/* Tab Header */}
        <div className="flex gap-2 p-1 bg-[#0b0c10] rounded-lg mb-6 border border-slate-800">
          <button
            onClick={() => { setIsRegister(false); setError(''); }}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold tracking-wide uppercase transition-all ${
              !isRegister ? 'bg-[#1f2833] text-[#66fcf1] border border-[#66fcf1]/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsRegister(true); setError(''); }}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold tracking-wide uppercase transition-all ${
              isRegister ? 'bg-[#1f2833] text-[#66fcf1] border border-[#66fcf1]/20' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register Branch
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Username *</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="E.g., admin"
                className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@gogatrack.com"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
              />
            </div>
          </div>

          {isRegister && (
            <div className="border-t border-[#45f3ff]/10 pt-4 mt-4 space-y-4">
              <h3 className="text-xs font-extrabold text-[#66fcf1] uppercase tracking-wider flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                Branch Information
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Branch Name *</label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="E.g., Bhan Sweet Palace"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 px-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={branchPhone}
                    onChange={(e) => setBranchPhone(e.target.value)}
                    placeholder="+91 9999988888"
                    className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 px-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Address</label>
                  <input
                    type="text"
                    value={branchAddress}
                    onChange={(e) => setBranchAddress(e.target.value)}
                    placeholder="Patna, Bihar"
                    className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg py-2 px-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#66fcf1]/50 transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] hover:opacity-90 active:scale-95 text-[#0b0c10] font-bold text-sm py-2.5 rounded-lg shadow-lg shadow-[#66fcf1]/10 transition-all mt-6 cursor-pointer"
          >
            {loading ? 'Processing...' : (isRegister ? 'Register & Setup Branch' : 'Sign In')}
          </button>
        </form>

        <div className="mt-6 text-center text-[10px] text-slate-500 font-mono">
          <span>GogaTrack Core v1.0.0 • Role-Based System Security</span>
        </div>
      </div>
    </div>
  );
}
