import React from 'react';
import {
  Image as ImageIcon,
  Folder,
  Heart,
  HardDrive,
  Upload,
  Plus,
  Sparkles,
  ArrowUpRight,
  Database,
  CheckCircle2,
  AlertTriangle,
  Sliders,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';

function formatBytes(bytes: number) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export const DashboardView: React.FC = () => {
  const {
    systemStatus,
    photos,
    albums,
    setCurrentView,
    setIsUploadModalOpen,
    setSelectedPhoto,
  } = useGallery();

  const stats = systemStatus?.stats || {
    totalPhotos: photos.length,
    totalAlbums: albums.length,
    favoritesCount: photos.filter((p) => p.isFavorite).length,
    hiddenCount: photos.filter((p) => p.isHidden).length,
    trashCount: photos.filter((p) => p.isDeleted).length,
    storageUsedBytes: photos.reduce((acc, p) => acc + (p.size || 0), 0),
  };

  const recentPhotos = photos.filter((p) => !p.isDeleted && !p.isHidden).slice(0, 10);

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 md:space-y-8 max-w-7xl mx-auto">
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-white/10 via-white/5 to-transparent border border-white/15 p-4 sm:p-6 md:p-8 shadow-xl backdrop-blur-xl">
        <div className="absolute -right-20 -top-20 w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-[#4F8CFF]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-60 h-60 sm:w-80 sm:h-80 rounded-full bg-[#8B5CF6]/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-6">
          <div className="space-y-1 sm:space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/10 border border-white/20 text-[10px] sm:text-xs text-white/90 font-medium">
              <Sparkles size={12} className="text-[#4F8CFF] shrink-0" />
              <span>Apple Inspired Personal Storage</span>
            </div>
            <h1 className="text-lg sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
              Welcome to Private Gallery
            </h1>
            <p className="text-[11px] sm:text-sm text-white/70 leading-normal sm:leading-relaxed">
              Your photos are safely encrypted and synced directly to your personal Google Drive account.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 pt-1 sm:pt-0">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex-1 sm:flex-none px-3.5 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-md shadow-[#4F8CFF]/20 transition-all active:scale-95"
            >
              <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Upload Photos</span>
            </button>
            <button
              onClick={() => setCurrentView('gallery')}
              className="flex-1 sm:flex-none px-3.5 py-2 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all active:scale-95"
            >
              <span>Explore Library</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards Grid - 2x2 layout on mobile (2 top, 2 bottom) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div
          onClick={() => setCurrentView('gallery')}
          className="group cursor-pointer p-3.5 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center border border-[#4F8CFF]/30">
              <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/40 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-lg sm:text-2xl font-bold text-white tracking-tight">{stats.totalPhotos}</p>
            <p className="text-[11px] sm:text-xs text-white/60 font-medium truncate">Total Photos</p>
          </div>
        </div>

        <div
          onClick={() => setCurrentView('albums')}
          className="group cursor-pointer p-3.5 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6] flex items-center justify-center border border-[#8B5CF6]/30">
              <Folder className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/40 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-lg sm:text-2xl font-bold text-white tracking-tight">{stats.totalAlbums}</p>
            <p className="text-[11px] sm:text-xs text-white/60 font-medium truncate">Organized Albums</p>
          </div>
        </div>

        <div
          onClick={() => setCurrentView('favorites')}
          className="group cursor-pointer p-3.5 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center border border-pink-500/30">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/40 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-lg sm:text-2xl font-bold text-white tracking-tight">{stats.favoritesCount}</p>
            <p className="text-[11px] sm:text-xs text-white/60 font-medium truncate">Favorite Memories</p>
          </div>
        </div>

        <div
          onClick={() => setCurrentView('settings')}
          className="group cursor-pointer p-3.5 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center border border-[#22C55E]/30">
              <HardDrive className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/40 group-hover:text-white transition-colors" />
          </div>
          <div>
            <p className="text-lg sm:text-2xl font-bold text-white tracking-tight">{formatBytes(stats.storageUsedBytes)}</p>
            <p className="text-[11px] sm:text-xs text-white/60 font-medium truncate">Drive Storage Used</p>
          </div>
        </div>
      </div>

      {/* System Health Status Panel */}
      <div className="p-4 sm:p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white shrink-0">
              <Database size={18} />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-white">System & Storage Connections</h3>
              <p className="text-[11px] sm:text-xs text-white/50">Real-time status check for Google Drive and MongoDB</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('settings')}
            className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
          >
            Configure Connection
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {/* Google Drive Status */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 overflow-hidden">
              {systemStatus?.googleDriveConnected ? (
                <CheckCircle2 className="text-[#22C55E] shrink-0" size={20} />
              ) : (
                <AlertTriangle className="text-amber-400 shrink-0" size={20} />
              )}
              <div className="overflow-hidden">
                <p className="text-xs sm:text-sm font-medium text-white truncate">Google Drive API</p>
                <p className="text-[10px] sm:text-xs text-white/60 truncate">
                  {systemStatus?.googleDriveConnected
                    ? `Connected to folder "${systemStatus.driveFolderName}"`
                    : 'Credentials required for direct Drive sync'}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-medium ${
                systemStatus?.googleDriveConnected
                  ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              }`}
            >
              {systemStatus?.googleDriveConnected ? 'Active' : 'Setup Needed'}
            </span>
          </div>

          {/* MongoDB Status */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 overflow-hidden">
              <CheckCircle2 className="text-[#22C55E] shrink-0" size={20} />
              <div className="overflow-hidden">
                <p className="text-xs sm:text-sm font-medium text-white truncate">Database Engine</p>
                <p className="text-[10px] sm:text-xs text-white/60 truncate">
                  {systemStatus?.mongoDbMode === 'mongodb'
                    ? 'Connected to remote MongoDB cluster'
                    : 'Running in high-performance local store mode'}
                </p>
              </div>
            </div>
            <span className="shrink-0 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-medium bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              {systemStatus?.mongoDbMode === 'mongodb' ? 'MongoDB Online' : 'Local Fallback'}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Uploads Carousel Strip */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white tracking-tight">Recent Additions</h3>
          <button
            onClick={() => setCurrentView('gallery')}
            className="text-xs text-[#4F8CFF] hover:underline font-medium"
          >
            View All ({photos.length})
          </button>
        </div>

        {recentPhotos.length === 0 ? (
          <div className="p-12 rounded-3xl bg-white/5 border border-dashed border-white/15 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-white/60 mx-auto flex items-center justify-center">
              <ImageIcon size={24} />
            </div>
            <p className="text-sm font-medium text-white">Your gallery is empty</p>
            <p className="text-xs text-white/50 max-w-sm mx-auto">
              Upload your first photo to start building your personal gallery.
            </p>
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="mt-2 px-4 py-2 rounded-xl bg-[#4F8CFF] hover:bg-[#4F8CFF]/90 text-white text-xs font-medium inline-flex items-center gap-2"
            >
              <Upload size={14} />
              <span>Upload Photos Now</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-none">
            {recentPhotos.map((photo) => (
              <div
                key={photo._id}
                onClick={() => setSelectedPhoto(photo)}
                className="group relative flex-shrink-0 w-48 h-64 rounded-2xl overflow-hidden border border-white/10 bg-white/5 cursor-pointer hover:border-white/30 transition-all shadow-lg hover:scale-[1.02]"
              >
                <img
                  src={`/api/photos/${photo._id}/file`}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                  <p className="text-xs font-semibold text-white truncate">{photo.title}</p>
                  <p className="text-[10px] text-white/60">
                    {new Date(photo.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
