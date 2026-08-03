import React from 'react';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Folder,
  Heart,
  EyeOff,
  Trash2,
  Upload,
  Search,
  Settings,
  LogOut,
  Lock,
  HardDrive,
  Sparkles,
  X,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { NavView } from '../types';

export const Sidebar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    systemStatus,
    logout,
    setIsUploadModalOpen,
    user,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useGallery();

  const navItems: { id: NavView; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'gallery', label: 'Library', icon: <ImageIcon size={18} /> },
    { id: 'albums', label: 'Albums', icon: <Folder size={18} /> },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={18} /> },
    { id: 'hidden', label: 'Hidden', icon: <EyeOff size={18} /> },
    { id: 'trash', label: 'Recycle Bin', icon: <Trash2 size={18} />, badge: systemStatus?.stats?.trashCount },
    { id: 'search', label: 'Search', icon: <Search size={18} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={18} /> },
  ];

  const driveConnected = systemStatus?.googleDriveConnected;

  const sidebarContent = (
    <div className="flex-1 flex flex-col justify-between p-4 h-full select-none overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3 py-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] flex items-center justify-center shadow-lg shadow-[#4F8CFF]/20">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-base tracking-tight leading-tight">Private Gallery</h1>
              <p className="text-xs text-white/50 font-normal">Personal Cloud</p>
            </div>
          </div>
          {/* Close button for mobile drawer */}
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10"
          >
            <X size={20} />
          </button>
        </div>

        {/* Upload Action Button */}
        <button
          onClick={() => {
            setIsUploadModalOpen(true);
            setIsMobileMenuOpen(false);
          }}
          className="w-full mb-6 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-[#4F8CFF]/20 active:scale-[0.98]"
        >
          <Upload size={16} />
          <span>Upload Photos</span>
        </button>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#4F8CFF]/20 to-[#8B5CF6]/15 text-white font-semibold border border-[#4F8CFF]/30 shadow-md shadow-[#4F8CFF]/10 hover:border-[#4F8CFF]/60 hover:bg-gradient-to-r hover:from-[#4F8CFF]/30 hover:to-[#8B5CF6]/25'
                    : 'text-white/60 hover:text-white hover:bg-white/10 hover:border-white/10 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-[#60A5FA]' : 'text-white/50'}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white/10 text-white/70">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Status & User Profile */}
      <div className="space-y-3 pt-4 border-t border-white/10 mt-6">
        {/* Drive Connection Status Pill */}
        <button
          onClick={() => {
            setCurrentView('settings');
            setIsMobileMenuOpen(false);
          }}
          className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
            driveConnected
              ? 'bg-[#22C55E]/10 border-[#22C55E]/30 text-[#22C55E]'
              : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]'
          }`}
        >
          <div className="flex items-center gap-2">
            <HardDrive size={15} />
            <span className="font-medium">
              {driveConnected ? 'Google Drive Active' : 'Setup Drive Connection'}
            </span>
          </div>
          <span className={`w-2 h-2 rounded-full ${driveConnected ? 'bg-[#22C55E] animate-pulse' : 'bg-[#EF4444]'}`} />
        </button>

        {/* User Card & Lock Site Action */}
        <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] flex items-center justify-center text-xs font-bold text-white shadow-md">
              {user?.email?.[0].toUpperCase() || 'A'}
            </div>
            <div className="max-w-[100px] overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{user?.name || 'Owner'}</p>
              <p className="text-[10px] text-white/50 truncate">Website Protected</p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Lock Website (વેબસાઈટ લોક કરો)"
            className="px-2 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 text-[11px] font-semibold flex items-center gap-1 transition-all"
          >
            <Lock size={13} />
            <span>Lock</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden md:flex w-64 h-screen bg-[#050505]/80 backdrop-blur-2xl border-r border-white/10 flex-col sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
          />
          {/* Drawer Panel */}
          <div className="relative w-72 max-w-[80vw] h-full bg-[#080808] border-r border-white/15 shadow-2xl z-10 flex flex-col animate-in slide-in-from-left duration-300">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
