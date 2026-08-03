import React, { useState } from 'react';
import { Sparkles, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';

export const LoginView: React.FC = () => {
  const { login } = useGallery();

  const [email, setEmail] = useState<string>('admin@privategallery.com');
  const [password, setPassword] = useState<string>('admin123');
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const autofillDemo = () => {
    setEmail('admin@privategallery.com');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#4F8CFF]/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[#8B5CF6]/20 blur-3xl pointer-events-none" />

      {/* Login Glass Card */}
      <div className="relative z-10 w-full max-w-md bg-white/5 border border-white/15 rounded-3xl p-8 shadow-2xl backdrop-blur-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] mx-auto flex items-center justify-center shadow-xl shadow-[#4F8CFF]/30">
            <Sparkles size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Private Gallery</h1>
            <p className="text-xs text-white/50 mt-1">Sign in to access your Google Drive photos</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70 block">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@privategallery.com"
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] focus:bg-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70 block">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] focus:bg-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-white/70">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded bg-white/10 border-white/20 text-[#4F8CFF] focus:ring-0"
              />
              <span>Remember Me</span>
            </label>
            <button
              type="button"
              onClick={autofillDemo}
              className="text-[#4F8CFF] hover:underline font-medium text-[11px]"
            >
              Fill Demo Login
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#4F8CFF]/25 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <span>{isLoading ? 'Authenticating...' : 'Sign In to Gallery'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Footnote */}
        <div className="pt-4 border-t border-white/10 text-center text-[11px] text-white/40 flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} className="text-[#22C55E]" />
          <span>Encrypted Session • Single Owner Access</span>
        </div>
      </div>
    </div>
  );
};
