import React from 'react';
import {
  Search,
  Trash2,
  Heart,
  EyeOff,
  X,
  HardDrive,
  RefreshCw,
  Menu,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';

export const Header: React.FC = () => {
  const {
    currentView,
    activeAlbum,
    searchQuery,
    setSearchQuery,
    setCurrentView,
    multiSelectedIds,
    clearMultiSelect,
    selectAllPhotos,
    executeBulkAction,
    refreshPhotos,
    systemStatus,
    setIsMobileMenuOpen,
  } = useGallery();

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Dashboard Overview';
      case 'gallery': return 'All Photos';
      case 'albums': return 'Photo Albums';
      case 'album_detail': return activeAlbum ? activeAlbum.title : 'Album View';
      case 'favorites': return 'Favorite Photos';
      case 'hidden': return 'Hidden Space';
      case 'trash': return 'Recycle Bin';
      case 'search': return 'Search Results';
      case 'settings': return 'Settings & Setup';
      default: return 'Private Gallery';
    }
  };

  const isBatchActive = multiSelectedIds.length > 0;

  return (
    <header className="sticky top-0 z-20 bg-[#050505]/80 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 md:px-8 py-3 md:py-4 flex flex-wrap items-center justify-between gap-3">
      {/* Left: Mobile Menu Toggle & View Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          title="Open Menu"
          className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 transition-colors"
        >
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-2 sm:gap-4">
          <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight truncate max-w-[160px] sm:max-w-xs md:max-w-none">
            {getTitle()}
          </h2>
          {systemStatus?.mongoDbMode === 'local_fallback' && (
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-amber-500/10 border border-amber-500/30 text-amber-400">
              Local Storage Mode
            </span>
          )}
        </div>
      </div>

      {/* Center: Search Input or Multi-Select Actions Bar */}
      {isBatchActive ? (
        <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 border border-white/20 backdrop-blur-md px-3 sm:px-4 py-1.5 rounded-2xl shadow-xl animate-in fade-in zoom-in-95 duration-200 overflow-x-auto max-w-full">
          <span className="text-xs font-semibold text-white whitespace-nowrap mr-1">
            {multiSelectedIds.length} Selected
          </span>
          <button
            onClick={selectAllPhotos}
            className="px-2 py-1 text-[11px] sm:text-xs rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors whitespace-nowrap"
          >
            Select All
          </button>
          <div className="w-px h-4 bg-white/20 my-auto mx-0.5" />
          <button
            onClick={() => executeBulkAction('favorite')}
            title="Favorite selected"
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
          >
            <Heart size={16} />
          </button>
          <button
            onClick={() => executeBulkAction('hide')}
            title="Hide selected"
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
          >
            <EyeOff size={16} />
          </button>
          <button
            onClick={() => executeBulkAction(currentView === 'trash' ? 'restore' : 'trash')}
            title={currentView === 'trash' ? 'Restore selected' : 'Move selected to trash'}
            className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/15 transition-colors"
          >
            <Trash2 size={16} />
          </button>
          <div className="w-px h-4 bg-white/20 my-auto mx-0.5" />
          <button
            onClick={clearMultiSelect}
            className="p-1.5 rounded-lg text-white/50 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <div className="relative w-full sm:w-64 md:w-80 order-3 sm:order-2">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search photos, tags, date..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (currentView !== 'search' && e.target.value.trim().length > 0) {
                setCurrentView('search');
              }
            }}
            className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] focus:bg-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/40 outline-none transition-all"
          />
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 order-2 sm:order-3 ml-auto sm:ml-0">
        <button
          onClick={() => refreshPhotos()}
          title="Refresh"
          className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
        >
          <RefreshCw size={16} />
        </button>

        <button
          onClick={() => setCurrentView('settings')}
          className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-medium text-white/80 hover:text-white transition-all"
        >
          <HardDrive size={14} className={systemStatus?.googleDriveConnected ? 'text-[#22C55E]' : 'text-amber-400'} />
          <span className="hidden xs:inline sm:inline">
            {systemStatus?.googleDriveConnected ? 'Drive Connected' : 'Drive Pending'}
          </span>
        </button>
      </div>
    </header>
  );
};
