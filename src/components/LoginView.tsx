import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';

export const LoginView: React.FC = () => {
  const { login } = useGallery();

  const [email, setEmail] = useState<string>('admin@privategallery.com');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Mr. Jadav (Password is required)');
      return;
    }

    setIsLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Incorrect password! Please enter the correct password.. (Invalid Password)');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#4F8CFF]/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[#8B5CF6]/20 blur-3xl pointer-events-none" />

      {/* Lock Glass Card */}
      <div className="relative z-10 w-full max-w-md bg-white/5 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-2xl space-y-6">
        {/* Brand Lock Header */}
        <div className="text-center space-y-3">
          <div className="relative w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] mx-auto flex items-center justify-center shadow-xl shadow-[#4F8CFF]/30 border border-white/20 group">
            <Lock size={28} className="text-white" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-[#050505] animate-pulse" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-white tracking-tight">Website Protected</h1>
            <p className="text-xs text-white/70 font-medium">
              Enter the password to open the website.
            </p>
            <p className="text-[11px] text-white/40">
              Enter owner password to unlock and access Private Gallery
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70 block">
              Owner Account Email
            </label>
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
            <label className="text-xs font-medium text-white/70 block flex items-center justify-between">
              <span>Enter Password</span>
              <span className="text-[10px] text-white/40">Required</span>
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] focus:bg-white/10 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 space-y-0.5 animate-in fade-in zoom-in-95">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#4F8CFF]/25 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            <span>{isLoading ? 'Unlocking Website...' : 'Unlock Website'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Footnote */}
        <div className="pt-4 border-t border-white/10 text-center text-[11px] text-white/40 flex items-center justify-center gap-1.5">
          <ShieldCheck size={14} className="text-[#22C55E]" />
          <span>Protected Gallery • Single Owner Access</span>
        </div>
      </div>
    </div>
  );
};
