import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Key,
  Folder,
  Database,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  HardDrive,
  Shield,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../services/api';
import { useGallery } from '../store/useGalleryStore';

export const SetupWizardModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { refreshSystemStatus, systemStatus } = useGallery();

  const [step, setStep] = useState<number>(1);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Form Fields
  const [clientId, setClientId] = useState<string>('');
  const [clientSecret, setClientSecret] = useState<string>('');
  const [refreshToken, setRefreshToken] = useState<string>('');
  const [folderId, setFolderId] = useState<string>('');
  const [mongoUri, setMongoUri] = useState<string>('');

  // Testing status
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleTestDriveConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const result = await api.testDriveConfig({
        clientId: clientId.trim(),
        clientSecret: clientSecret.trim(),
        refreshToken: refreshToken.trim(),
        folderId: folderId.trim(),
      });
      setTestResult(result);
    } catch (err: any) {
      setTestResult({ success: false, message: err.message || 'Connection test failed' });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveAndApply = async () => {
    setIsSaving(true);
    try {
      await api.saveConfig({
        GOOGLE_DRIVE_CLIENT_ID: clientId.trim(),
        GOOGLE_DRIVE_CLIENT_SECRET: clientSecret.trim(),
        GOOGLE_DRIVE_REFRESH_TOKEN: refreshToken.trim(),
        GOOGLE_DRIVE_FOLDER_ID: folderId.trim(),
        MONGODB_URI: mongoUri.trim(),
      });
      await refreshSystemStatus();
      setIsSaving(false);
      onClose();
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-2xl p-4 select-none">
      <div className="relative w-full max-w-2xl bg-[#050505] border border-white/15 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-6 overflow-hidden max-h-[90vh] flex flex-col justify-between">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 rounded-2xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] text-white">
              <HardDrive size={20} />
            </div>
            <div>
              <h3 className="text-sm sm:text-lg font-bold text-white tracking-tight">
                Google Drive & System Setup Wizard
              </h3>
              <p className="text-[11px] sm:text-xs text-white/50">Step {step} of 3 • Configuration & Verification</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white p-2 rounded-xl">
            <X size={18} />
          </button>
        </div>

        {/* Wizard Steps Indicator */}
        <div className="grid grid-cols-3 gap-2 px-1">
          {[
            { num: 1, title: 'Instructions' },
            { num: 2, title: 'Credentials' },
            { num: 3, title: 'Test & Save' },
          ].map((s) => (
            <div
              key={s.num}
              onClick={() => setStep(s.num)}
              className={`p-2 sm:p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
                step === s.num
                  ? 'bg-[#4F8CFF]/20 border-[#4F8CFF] text-white font-semibold'
                  : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <p className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold">Step {s.num}</p>
              <p className="text-[11px] sm:text-xs truncate">{s.title}</p>
            </div>
          ))}
        </div>

        {/* STEP 1: INSTRUCTIONS */}
        {step === 1 && (
          <div className="space-y-4 overflow-y-auto pr-2 text-xs text-white/80 max-h-[50vh]">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <h4 className="font-semibold text-white text-sm flex items-center gap-2">
                <Shield size={16} className="text-[#4F8CFF]" />
                How to obtain Google Drive API Credentials
              </h4>
              <p className="text-white/60 leading-relaxed">
                Private Gallery requires a Google Cloud OAuth 2.0 Client and Refresh Token to safely upload and stream photos directly from your personal Google Drive account.
              </p>
            </div>

            <ol className="space-y-3 list-decimal list-inside text-white/70">
              <li className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="font-semibold text-white">Google Cloud Console:</span> Create a project at{' '}
                <a
                  href="https://console.cloud.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4F8CFF] underline inline-flex items-center gap-1"
                >
                  console.cloud.google.com <ExternalLink size={12} />
                </a>
              </li>

              <li className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="font-semibold text-white">Enable Google Drive API:</span> Search for "Google Drive API" in the API Library and click <span className="text-white font-medium">Enable</span>.
              </li>

              <li className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="font-semibold text-white">OAuth Consent Screen:</span> Configure consent screen as "External", add your email as a test user, and add scope <code className="bg-white/10 px-1 py-0.5 rounded text-[10px] text-white">https://www.googleapis.com/auth/drive.file</code>.
              </li>

              <li className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="font-semibold text-white">Create OAuth 2.0 Credentials:</span> Under Credentials, create OAuth Client ID for "Web Application" with redirect URI{' '}
                <code className="bg-white/10 px-1 py-0.5 rounded text-[10px] text-white">https://developers.google.com/oauthplayground</code>.
              </li>

              <li className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                <span className="font-semibold text-white">Generate Refresh Token:</span> Open{' '}
                <a
                  href="https://developers.google.com/oauthplayground"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4F8CFF] underline inline-flex items-center gap-1"
                >
                  OAuth Playground <ExternalLink size={12} />
                </a>
                , click gear icon (top right), check "Use your own OAuth credentials", input Client ID & Secret, authorize Drive scope, and exchange code for Refresh Token.
              </li>
            </ol>
          </div>
        )}

        {/* STEP 2: CREDENTIALS FORM */}
        {step === 2 && (
          <div className="space-y-4 overflow-y-auto pr-2 max-h-[50vh]">
            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">
                GOOGLE_DRIVE_CLIENT_ID
              </label>
              <input
                type="text"
                placeholder="e.g. 123456789-abc.apps.googleusercontent.com"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">
                GOOGLE_DRIVE_CLIENT_SECRET
              </label>
              <input
                type="password"
                placeholder="e.g. GOCSPX-xxxxxxxxxxxx"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">
                GOOGLE_DRIVE_REFRESH_TOKEN
              </label>
              <input
                type="password"
                placeholder="e.g. 1//04xxxxxxxxxxxxxx"
                value={refreshToken}
                onChange={(e) => setRefreshToken(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">
                GOOGLE_DRIVE_FOLDER_ID (Optional - Auto-creates "Private Gallery" if empty)
              </label>
              <input
                type="text"
                placeholder="Leave blank to auto-create folder"
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-white/70 block mb-1">
                MONGODB_URI (Optional - Uses local database if empty)
              </label>
              <input
                type="text"
                placeholder="e.g. mongodb+srv://user:pass@cluster.mongodb.net/private_gallery"
                value={mongoUri}
                onChange={(e) => setMongoUri(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none font-mono"
              />
            </div>
          </div>
        )}

        {/* STEP 3: TEST & SAVE */}
        {step === 3 && (
          <div className="space-y-5 overflow-y-auto pr-2 max-h-[50vh]">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <h4 className="text-sm font-semibold text-white">Connection Verification</h4>
              <p className="text-xs text-white/60">
                Click test to verify Google Drive credentials before saving into the application configuration.
              </p>

              <button
                onClick={handleTestDriveConnection}
                disabled={isTesting}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-xs inline-flex items-center gap-2 border border-white/15"
              >
                <RefreshCw size={14} className={isTesting ? 'animate-spin' : ''} />
                <span>{isTesting ? 'Testing Drive Connection...' : 'Test Google Drive Credentials'}</span>
              </button>

              {testResult && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    testResult.success
                      ? 'bg-[#22C55E]/15 border-[#22C55E]/30 text-[#22C55E]'
                      : 'bg-red-500/15 border-red-500/30 text-red-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={18} className="flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">{testResult.success ? 'Success!' : 'Test Failed'}</p>
                    <p className="text-[11px] opacity-90">{testResult.message}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
              <h4 className="text-sm font-semibold text-white">Active Environment Summary</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-black/40">
                  <span className="text-white/60">Google Drive:</span>
                  <span className={systemStatus?.googleDriveConnected ? 'text-[#22C55E]' : 'text-amber-400'}>
                    {systemStatus?.googleDriveConnected ? 'Active' : 'Pending'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-black/40">
                  <span className="text-white/60">MongoDB:</span>
                  <span className="text-[#22C55E]">
                    {systemStatus?.mongoDbMode === 'mongodb' ? 'Connected' : 'Local Fallback'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button
            onClick={() => setStep((prev) => Math.max(prev - 1, 1))}
            disabled={step === 1}
            className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold disabled:opacity-40 flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Back
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep((prev) => Math.min(prev + 1, 3))}
              className="px-5 py-2 rounded-xl bg-[#4F8CFF] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              Next <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleSaveAndApply}
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/20"
            >
              <CheckCircle2 size={16} />
              <span>{isSaving ? 'Saving...' : 'Save & Apply Configuration'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
