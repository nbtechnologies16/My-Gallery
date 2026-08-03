import React from 'react';
import {
  LayoutDashboard,
  Image as ImageIcon,
  Folder,
  Plus,
  Settings,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useGallery } from '../store/useGalleryStore';
import { NavView } from '../types';

export const MobileBottomNav: React.FC = () => {
  const { currentView, setCurrentView, setIsUploadModalOpen } = useGallery();

  const leftTabs: { id: NavView; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Home', icon: <LayoutDashboard size={19} /> },
    { id: 'gallery', label: 'Library', icon: <ImageIcon size={19} /> },
  ];

  const rightTabs: { id: NavView; label: string; icon: React.ReactNode }[] = [
    { id: 'albums', label: 'Albums', icon: <Folder size={19} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={19} /> },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pt-1 pointer-events-none">
      <div className="pointer-events-auto max-w-sm mx-auto bg-[#07070a]/85 backdrop-blur-2xl border border-white/15 rounded-3xl p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.8)] flex items-center justify-between ring-1 ring-white/10 relative overflow-hidden">
        {/* Left Side Tabs */}
        <div className="flex items-center flex-1 justify-around">
          {leftTabs.map((tab) => {
            const isActive = currentView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentView(tab.id)}
                className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-colors duration-200 active:scale-95 text-white"
              >
                {isActive && (
                  <motion.div
                    layoutId="liquidGlassActive"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#4F8CFF]/30 via-white/10 to-[#8B5CF6]/25 border border-white/30 backdrop-blur-md shadow-[0_4px_20px_rgba(79,140,255,0.3),inset_0_1px_1px_rgba(255,255,255,0.5)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <div className={`relative z-10 transition-transform duration-200 ${isActive ? 'scale-110 text-[#60A5FA]' : 'text-white/50 hover:text-white/80'}`}>
                  {tab.icon}
                </div>
                <span className={`relative z-10 text-[10px] tracking-tight mt-0.5 ${isActive ? 'font-bold text-white drop-shadow-[0_0_8px_rgba(96,165,250,0.6)]' : 'font-medium text-white/50'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Floating Center Liquid Action Button */}
        <div className="px-2">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="relative group w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] text-white flex items-center justify-center shadow-[0_4px_20px_rgba(79,140,255,0.4)] hover:scale-105 active:scale-95 transition-all border border-white/40 overflow-hidden"
            title="Upload Photos"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent opacity-60 pointer-events-none" />
            <Plus size={22} className="stroke-[2.5] relative z-10" />
          </button>
        </div>

        {/* Right Side Tabs */}
        <div className="flex items-center flex-1 justify-around">
          {rightTabs.map((tab) => {
            const isActive = currentView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentView(tab.id)}
                className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-colors duration-200 active:scale-95 text-white"
              >
                {isActive && (
                  <motion.div
                    layoutId="liquidGlassActive"
                    className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#4F8CFF]/30 via-white/10 to-[#8B5CF6]/25 border border-white/30 backdrop-blur-md shadow-[0_4px_20px_rgba(79,140,255,0.3),inset_0_1px_1px_rgba(255,255,255,0.5)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <div className={`relative z-10 transition-transform duration-200 ${isActive ? 'scale-110 text-[#60A5FA]' : 'text-white/50 hover:text-white/80'}`}>
                  {tab.icon}
                </div>
                <span className={`relative z-10 text-[10px] tracking-tight mt-0.5 ${isActive ? 'font-bold text-white drop-shadow-[0_0_8px_rgba(96,165,250,0.6)]' : 'font-medium text-white/50'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

