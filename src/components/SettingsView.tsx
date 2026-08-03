import React, { useState } from 'react';
import {
  HardDrive,
  Database,
  Key,
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Sparkles,
  Lock,
  UserCheck,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { api } from '../services/api';
import { SetupWizardModal } from './SetupWizardModal';

export const SettingsView: React.FC = () => {
  const { systemStatus, refreshSystemStatus, user } = useGallery();

  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);

  // Password Change
  const [currentPass, setCurrentPass] = useState<string>('');
  const [newPass, setNewPass] = useState<string>('');
  const [passMsg, setPassMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    try {
      await api.changePassword(currentPass, newPass);
      setPassMsg({ type: 'success', text: 'Password updated successfully' });
      setCurrentPass('');
      setNewPass('');
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err.message || 'Password update failed' });
    }
  };

  const handleExportBackup = () => {
    window.open('/api/system/export', '_blank');
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 md:space-y-8 max-w-5xl mx-auto">
      {/* Settings Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">System & Account Settings</h2>
          <p className="text-xs text-white/50">Manage storage connections, security, and backups</p>
        </div>

        <button
          onClick={() => setIsWizardOpen(true)}
          className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/20"
        >
          <Sliders size={16} />
          <span>Launch Setup Wizard</span>
        </button>
      </div>

      {/* Diagnostics / Connection Health Panel */}
      <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-5 backdrop-blur-xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-white/10 text-white">
              <HardDrive size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Live System Diagnostics</h3>
              <p className="text-xs text-white/50">Direct response from GET /api/system/check</p>
            </div>
          </div>
          <button
            onClick={() => refreshSystemStatus()}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Drive Status Card */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-2">
                <HardDrive size={16} className="text-[#4F8CFF]" /> Google Drive API
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  systemStatus?.googleDriveConnected
                    ? 'bg-[#22C55E]/15 text-[#22C55E]'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {systemStatus?.googleDriveConnected ? 'CONNECTED' : 'ACTION NEEDED'}
              </span>
            </div>
            <p className="text-white/60">
              Folder ID:{' '}
              <span className="font-mono text-white/90">
                {systemStatus?.driveFolderId || 'Auto-created Private Gallery'}
              </span>
            </p>
          </div>

          {/* MongoDB Status Card */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-2">
                <Database size={16} className="text-[#8B5CF6]" /> Database Engine
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#22C55E]/15 text-[#22C55E]">
                {systemStatus?.mongoDbMode === 'mongodb' ? 'MONGODB' : 'LOCAL FALLBACK'}
              </span>
            </div>
            <p className="text-white/60">
              Status:{' '}
              <span className="text-white/90">
                {systemStatus?.mongoDbMode === 'mongodb'
                  ? 'Connected to remote MONGODB_URI'
                  : 'Embedded persistent JSON engine (data/db.json)'}
              </span>
            </p>
          </div>
        </div>

        {/* Environment Variable Audit Table */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
          <h4 className="text-xs font-semibold text-white">Required Environment Variable Audit</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {systemStatus?.envVariables &&
              Object.entries(systemStatus.envVariables).map(([key, isSet]) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-2 rounded-xl bg-black/40 border border-white/5"
                >
                  <span className="font-mono text-[10px] text-white/70 truncate max-w-[120px]">
                    {key}
                  </span>
                  {isSet ? (
                    <CheckCircle2 size={14} className="text-[#22C55E]" />
                  ) : (
                    <AlertTriangle size={14} className="text-amber-400" />
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Account & Security Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Change Password Card */}
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            <Lock size={18} className="text-[#4F8CFF]" />
            <h3 className="text-base font-semibold text-white">Change Password</h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="text-white/70 block mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-[#4F8CFF]"
              />
            </div>

            <div>
              <label className="text-white/70 block mb-1">New Password</label>
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-[#4F8CFF]"
              />
            </div>

            {passMsg && (
              <p
                className={`text-xs ${
                  passMsg.type === 'success' ? 'text-[#22C55E]' : 'text-red-400'
                }`}
              >
                {passMsg.text}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* Data Backup Card */}
        <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
            <Download size={18} className="text-[#8B5CF6]" />
            <h3 className="text-base font-semibold text-white">Metadata Backup</h3>
          </div>

          <p className="text-xs text-white/60 leading-relaxed">
            Export a complete JSON snapshot containing all photo metadata, tags, album structures, and Google Drive file IDs.
          </p>

          <button
            onClick={handleExportBackup}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#4F8CFF]/20"
          >
            <Download size={16} />
            <span>Download Backup JSON</span>
          </button>
        </div>
      </div>

      {/* Setup Wizard Modal */}
      <SetupWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
    </div>
  );
};
