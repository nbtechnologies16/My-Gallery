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
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-white/10 via-white/5 to-transparent border border-white/15 p-5 sm:p-6 md:p-8 shadow-2xl backdrop-blur-xl">
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#4F8CFF]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-[#8B5CF6]/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs text-white/90 font-medium">
              <Sparkles size={14} className="text-[#4F8CFF]" />
              <span>Apple Inspired Personal Storage</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
              Welcome to Private Gallery
            </h1>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Your photos are safely encrypted and synced directly to your personal Google Drive account with local metadata caching.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/25 transition-all active:scale-95"
            >
              <Upload size={18} />
              <span>Upload Photos</span>
            </button>
            <button
              onClick={() => setCurrentView('gallery')}
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm flex items-center gap-2 transition-all active:scale-95"
            >
              <span>Explore Library</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div
          onClick={() => setCurrentView('gallery')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center border border-[#4F8CFF]/30">
              <ImageIcon size={20} />
            </div>
            <ArrowUpRight size={16} className="text-white/40 group-hover:text-white transition-colors" />
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">{stats.totalPhotos}</p>
          <p className="text-xs text-white/60 font-medium">Total Photos</p>
        </div>

        <div
          onClick={() => setCurrentView('albums')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6] flex items-center justify-center border border-[#8B5CF6]/30">
              <Folder size={20} />
            </div>
            <ArrowUpRight size={16} className="text-white/40 group-hover:text-white transition-colors" />
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">{stats.totalAlbums}</p>
          <p className="text-xs text-white/60 font-medium">Organized Albums</p>
        </div>

        <div
          onClick={() => setCurrentView('favorites')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center border border-pink-500/30">
              <Heart size={20} />
            </div>
            <ArrowUpRight size={16} className="text-white/40 group-hover:text-white transition-colors" />
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">{stats.favoritesCount}</p>
          <p className="text-xs text-white/60 font-medium">Favorite Memories</p>
        </div>

        <div
          onClick={() => setCurrentView('settings')}
          className="group cursor-pointer p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/25 hover:bg-white/10 transition-all shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center border border-[#22C55E]/30">
              <HardDrive size={20} />
            </div>
            <ArrowUpRight size={16} className="text-white/40 group-hover:text-white transition-colors" />
          </div>
          <p className="text-2xl font-bold text-white tracking-tight">{formatBytes(stats.storageUsedBytes)}</p>
          <p className="text-xs text-white/60 font-medium">Drive Storage Used</p>
        </div>
      </div>

      {/* System Health Status Panel */}
      <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-white/10 text-white">
              <Database size={18} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">System & Storage Connections</h3>
              <p className="text-xs text-white/50">Real-time status check for Google Drive and MongoDB</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('settings')}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
          >
            Configure Connection
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Google Drive Status */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {systemStatus?.googleDriveConnected ? (
                <CheckCircle2 className="text-[#22C55E]" size={22} />
              ) : (
                <AlertTriangle className="text-amber-400" size={22} />
              )}
              <div>
                <p className="text-sm font-medium text-white">Google Drive API</p>
                <p className="text-xs text-white/60">
                  {systemStatus?.googleDriveConnected
                    ? `Connected to folder "${systemStatus.driveFolderName}"`
                    : 'Credentials required for direct Drive sync'}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                systemStatus?.googleDriveConnected
                  ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              }`}
            >
              {systemStatus?.googleDriveConnected ? 'Active' : 'Setup Needed'}
            </span>
          </div>

          {/* MongoDB Status */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-[#22C55E]" size={22} />
              <div>
                <p className="text-sm font-medium text-white">Database Engine</p>
                <p className="text-xs text-white/60">
                  {systemStatus?.mongoDbMode === 'mongodb'
                    ? 'Connected to remote MongoDB cluster'
                    : 'Running in high-performance local store mode'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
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
