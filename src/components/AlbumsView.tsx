import React, { useState } from 'react';
import {
  Folder,
  Plus,
  FolderPlus,
  Trash2,
  Lock,
  Unlock,
  KeyRound,
  X,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { Album } from '../types';

export const AlbumsView: React.FC = () => {
  const {
    albums,
    setCurrentView,
    createAlbum,
    deleteAlbum,
    unlockAlbum,
    lockAlbum,
    removeAlbumLock,
    isAlbumUnlocked,
  } = useGallery();

  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [shouldLockNew, setShouldLockNew] = useState<boolean>(false);
  const [newPinCode, setNewPinCode] = useState<string>('');

  // Lock Prompt Modal State
  const [selectedAlbumToUnlock, setSelectedAlbumToUnlock] = useState<Album | null>(null);
  const [enteredPin, setEnteredPin] = useState<string>('');
  const [unlockError, setUnlockError] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);

  // Manage Lock Modal State (Lock existing album)
  const [selectedAlbumToManageLock, setSelectedAlbumToManageLock] = useState<Album | null>(null);
  const [managePin, setManagePin] = useState<string>('');
  const [showManagePin, setShowManagePin] = useState<boolean>(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (shouldLockNew && !newPinCode.trim()) {
      alert('કૃપા કરીને ફોલ્ડર માટે PIN કે પાસવર્ડ લખો (Please set a PIN for the folder)');
      return;
    }
    await createAlbum(
      newTitle.trim(),
      newDesc.trim(),
      shouldLockNew,
      shouldLockNew ? newPinCode.trim() : undefined
    );
    setNewTitle('');
    setNewDesc('');
    setShouldLockNew(false);
    setNewPinCode('');
    setIsCreateOpen(false);
  };

  const handleAlbumClick = (album: Album) => {
    if (!album.isLocked || isAlbumUnlocked(album._id)) {
      setCurrentView('album_detail', album._id);
    } else {
      setSelectedAlbumToUnlock(album);
      setEnteredPin('');
      setUnlockError('');
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbumToUnlock) return;
    const success = unlockAlbum(selectedAlbumToUnlock._id, enteredPin.trim());
    if (success) {
      const albumId = selectedAlbumToUnlock._id;
      setSelectedAlbumToUnlock(null);
      setEnteredPin('');
      setUnlockError('');
      setCurrentView('album_detail', albumId);
    } else {
      setUnlockError('ખોટો ફોલ્ડર પાસવર્ડ/PIN છે! (Invalid Folder PIN)');
    }
  };

  const handleSaveManageLock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAlbumToManageLock) return;

    if (selectedAlbumToManageLock.isLocked) {
      // Removing lock
      await removeAlbumLock(selectedAlbumToManageLock._id);
    } else {
      // Setting lock
      if (!managePin.trim()) {
        alert('કૃપા કરીને PIN દાખલ કરો (Please enter a PIN)');
        return;
      }
      await lockAlbum(selectedAlbumToManageLock._id, managePin.trim());
    }

    setSelectedAlbumToManageLock(null);
    setManagePin('');
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 space-y-6 md:space-y-8 max-w-7xl mx-auto">
      {/* View Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Photo Albums</h2>
          <p className="text-xs text-white/50">Organize your memories & protect private folders with PIN locks</p>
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
          {albums.map((album) => {
            const unlocked = isAlbumUnlocked(album._id);
            const isLocked = album.isLocked;

            return (
              <div
                key={album._id}
                onClick={() => handleAlbumClick(album)}
                className="group cursor-pointer rounded-3xl bg-white/5 border border-white/10 hover:border-white/30 overflow-hidden transition-all shadow-xl hover:scale-[1.02] flex flex-col justify-between relative"
              >
                {/* Cover Image Area */}
                <div className="relative aspect-[4/3] w-full bg-black/40 overflow-hidden">
                  {isLocked && !unlocked ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-amber-400/80 bg-gradient-to-b from-black/80 to-amber-950/40 p-4 text-center space-y-2 backdrop-blur-md">
                      <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30">
                        <Lock size={32} className="text-amber-400" />
                      </div>
                      <span className="text-xs font-bold text-amber-300">Locked Folder</span>
                      <span className="text-[10px] text-white/60">Click to enter PIN & unlock</span>
                    </div>
                  ) : album.coverPhotoUrl ? (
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

                  {/* Photo Count Badge */}
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold border border-white/10">
                    {album.photoCount || 0} Photos
                  </div>

                  {/* Lock Indicator Badge */}
                  {isLocked && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-500/20 backdrop-blur-md text-amber-300 text-[10px] font-semibold border border-amber-500/30 flex items-center gap-1">
                      {unlocked ? <Unlock size={12} className="text-emerald-400" /> : <Lock size={12} />}
                      <span>{unlocked ? 'Unlocked' : 'Protected'}</span>
                    </div>
                  )}
                </div>

                {/* Info Bottom Bar */}
                <div className="p-4 flex items-center justify-between">
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-semibold text-white truncate max-w-[130px]">{album.title}</h3>
                      {isLocked && <Lock size={12} className="text-amber-400 shrink-0" />}
                    </div>
                    {album.description && (
                      <p className="text-xs text-white/50 truncate max-w-[130px]">{album.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Lock / Unlock Settings Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAlbumToManageLock(album);
                        setManagePin(album.pinCode || '');
                      }}
                      title={album.isLocked ? 'Manage / Unlock Folder Lock' : 'Lock Folder with PIN'}
                      className={`p-2 rounded-xl transition-colors ${
                        album.isLocked
                          ? 'text-amber-400 hover:bg-amber-500/20'
                          : 'text-white/40 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <KeyRound size={16} />
                    </button>

                    {/* Delete Album Button */}
                    <button
                      type="button"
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
              </div>
            );
          })}
        </div>
      )}

      {/* Unlock Folder PIN Modal */}
      {selectedAlbumToUnlock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <form
            onSubmit={handleUnlockSubmit}
            className="w-full max-w-sm bg-[#050505] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-5"
          >
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-400 mx-auto flex items-center justify-center shadow-lg">
                <Lock size={28} />
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">Folder Locked</h3>
              <p className="text-xs text-amber-200/80 font-medium">
                "{selectedAlbumToUnlock.title}" ઓપન કરવા PIN નાખો
              </p>
              <p className="text-[11px] text-white/40">Enter folder PIN or Master Password to access</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-white/70 block">Enter Folder PIN / Password</label>
              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  autoFocus
                  value={enteredPin}
                  onChange={(e) => setEnteredPin(e.target.value)}
                  placeholder="Enter PIN..."
                  className="w-full bg-white/5 border border-white/10 focus:border-amber-400 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {unlockError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300 text-center font-medium">
                {unlockError}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedAlbumToUnlock(null)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 text-white text-xs font-semibold shadow-lg shadow-amber-500/20"
              >
                Unlock Folder
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage Lock Modal */}
      {selectedAlbumToManageLock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <form
            onSubmit={handleSaveManageLock}
            className="w-full max-w-sm bg-[#050505] border border-white/15 rounded-3xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <KeyRound size={18} className="text-[#4F8CFF]" />
                <h3 className="text-base font-semibold text-white">
                  {selectedAlbumToManageLock.isLocked ? 'Unlock Folder Settings' : 'Lock Folder with PIN'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlbumToManageLock(null)}
                className="text-white/50 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-white/70">
              Folder: <strong className="text-white">{selectedAlbumToManageLock.title}</strong>
            </p>

            {selectedAlbumToManageLock.isLocked ? (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 space-y-2">
                <p>આ ફોલ્ડર હાલમાં PIN વડે લોક કરેલું છે.</p>
                <p className="text-[11px] text-amber-300/70">
                  Click below if you want to remove PIN lock from this folder.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/70 block">
                  Set Folder PIN / Password (ફોલ્ડર પાસવર્ડ નાખો)
                </label>
                <div className="relative">
                  <input
                    type={showManagePin ? 'text' : 'password'}
                    required
                    value={managePin}
                    onChange={(e) => setManagePin(e.target.value)}
                    placeholder="e.g. 1234 or mysecret"
                    className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowManagePin(!showManagePin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                  >
                    {showManagePin ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setSelectedAlbumToManageLock(null)}
                className="px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-5 py-2 rounded-xl text-white text-xs font-semibold shadow-lg ${
                  selectedAlbumToManageLock.isLocked
                    ? 'bg-red-500/80 hover:bg-red-600'
                    : 'bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6]'
                }`}
              >
                {selectedAlbumToManageLock.isLocked ? 'Remove Lock' : 'Enable Folder Lock'}
              </button>
            </div>
          </form>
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

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-white/70 block mb-1">Album Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Personal Photos 2026"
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

              {/* Folder Lock Checkbox & PIN input */}
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-white/90 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={shouldLockNew}
                    onChange={(e) => setShouldLockNew(e.target.checked)}
                    className="w-4 h-4 rounded bg-white/10 border-white/20 text-[#4F8CFF] focus:ring-0"
                  />
                  <Lock size={14} className="text-amber-400" />
                  <span>Lock this folder with PIN (આ ફોલ્ડરને લોક કરો)</span>
                </label>

                {shouldLockNew && (
                  <div className="space-y-1 pl-6 pt-1">
                    <label className="text-[11px] font-medium text-white/70 block">Folder PIN / Password</label>
                    <input
                      type="password"
                      required={shouldLockNew}
                      placeholder="e.g. 1234"
                      value={newPinCode}
                      onChange={(e) => setNewPinCode(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white outline-none"
                    />
                  </div>
                )}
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

