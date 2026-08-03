import React, { useState } from 'react';
import {
  Folder,
  Plus,
  FolderPlus,
  Trash2,
  Edit2,
  ArrowRight,
  X,
  Check,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';

export const AlbumsView: React.FC = () => {
  const {
    albums,
    setCurrentView,
    createAlbum,
    deleteAlbum,
  } = useGallery();

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await createAlbum(newTitle.trim(), newDesc.trim());
    setNewTitle('');
    setNewDesc('');
    setIsCreateOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 md:space-y-8 max-w-7xl mx-auto">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Photo Albums</h2>
          <p className="text-xs text-white/50">Organize your memories into custom collections</p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/20"
        >
          <FolderPlus size={16} />
          <span>Create New Album</span>
        </button>
      </div>

      {/* Albums Grid */}
      {albums.length === 0 ? (
        <div className="p-8 sm:p-16 text-center space-y-4 rounded-3xl bg-white/5 border border-dashed border-white/10 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-white/10 text-[#8B5CF6] mx-auto flex items-center justify-center">
            <Folder size={32} />
          </div>
          <h3 className="text-base font-semibold text-white">No Albums Yet</h3>
          <p className="text-xs text-white/50">Create your first album to categorize photos</p>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <Plus size={14} />
            <span>Create Album</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {albums.map((album) => (
            <div
              key={album._id}
              onClick={() => setCurrentView('album_detail', album._id)}
              className="group cursor-pointer rounded-3xl bg-white/5 border border-white/10 hover:border-white/30 overflow-hidden transition-all shadow-xl hover:scale-[1.02] flex flex-col justify-between"
            >
              {/* Cover Image Area */}
              <div className="relative aspect-[4/3] w-full bg-black/40 overflow-hidden">
                {album.coverPhotoUrl ? (
                  <img
                    src={album.coverPhotoUrl}
                    alt={album.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/30 bg-white/5">
                    <Folder size={40} />
                  </div>
                )}
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold border border-white/10">
                  {album.photoCount || 0} Photos
                </div>
              </div>

              {/* Info Bottom Bar */}
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white truncate max-w-[150px]">{album.title}</h3>
                  {album.description && (
                    <p className="text-xs text-white/50 truncate max-w-[150px]">{album.description}</p>
                  )}
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete album "${album.title}"? Photos inside will not be deleted.`)) {
                      deleteAlbum(album._id);
                    }
                  }}
                  title="Delete Album"
                  className="p-2 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Album Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-[#050505] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-semibold text-white">New Photo Album</h3>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="text-white/50 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-white/70 block mb-1">Album Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Vacation 2026"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-white/70 block mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Brief description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] text-white text-xs font-semibold"
              >
                Create Album
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
