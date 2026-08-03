import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  EyeOff,
  Trash2,
  Download,
  Info,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Play,
  Pause,
  Folder,
  Tag,
  Camera,
  Calendar,
  HardDrive,
  Edit2,
  Check,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { Photo } from '../types';

export const PhotoViewer: React.FC = () => {
  const {
    selectedPhoto,
    setSelectedPhoto,
    photos,
    toggleFavorite,
    toggleHide,
    trashPhoto,
    albums,
    updatePhotoDetails,
  } = useGallery();

  const [rotation, setRotation] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [showInfo, setShowInfo] = useState<boolean>(true);
  const [isSlideshow, setIsSlideshow] = useState<boolean>(false);

  // Edit fields
  const [isEditingTitle, setIsEditingTitle] = useState<boolean>(false);
  const [titleText, setTitleText] = useState<string>('');
  const [descText, setDescText] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');

  useEffect(() => {
    if (selectedPhoto) {
      setTitleText(selectedPhoto.title || '');
      setDescText(selectedPhoto.description || '');
      setRotation(0);
      setZoom(1);
    }
  }, [selectedPhoto]);

  const currentIndex = photos.findIndex((p) => p._id === selectedPhoto?._id);

  const handleNext = useCallback(() => {
    if (currentIndex !== -1 && currentIndex < photos.length - 1) {
      setSelectedPhoto(photos[currentIndex + 1]);
    } else if (photos.length > 0) {
      setSelectedPhoto(photos[0]);
    }
  }, [currentIndex, photos, setSelectedPhoto]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setSelectedPhoto(photos[currentIndex - 1]);
    } else if (photos.length > 0) {
      setSelectedPhoto(photos[photos.length - 1]);
    }
  }, [currentIndex, photos, setSelectedPhoto]);

  // Keyboard navigation listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedPhoto) return;
      if (e.key === 'Escape') setSelectedPhoto(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'f' || e.key === 'F') toggleFavorite(selectedPhoto._id);
      if (e.key === 'i' || e.key === 'I') setShowInfo((prev) => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedPhoto, handleNext, handlePrev, toggleFavorite, setSelectedPhoto]);

  // Auto Slideshow
  useEffect(() => {
    if (!isSlideshow) return;
    const interval = setInterval(() => {
      handleNext();
    }, 3500);
    return () => clearInterval(interval);
  }, [isSlideshow, handleNext]);

  if (!selectedPhoto) return null;

  const currentAlbum = albums.find((a) => a._id === selectedPhoto.albumId);

  const saveMetadata = async () => {
    await updatePhotoDetails(selectedPhoto._id, {
      title: titleText,
      description: descText,
    });
    setIsEditingTitle(false);
  };

  const handleAddTag = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const newTag = tagInput.trim();
      if (!selectedPhoto.tags.includes(newTag)) {
        const newTags = [...selectedPhoto.tags, newTag];
        await updatePhotoDetails(selectedPhoto._id, { tags: newTags });
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    const newTags = selectedPhoto.tags.filter((t) => t !== tagToRemove);
    await updatePhotoDetails(selectedPhoto._id, { tags: newTags });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-2xl overflow-hidden select-none">
      {/* Blurred Image Backdrop Effect */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 blur-3xl scale-125 pointer-events-none transition-all duration-700"
        style={{ backgroundImage: `url(/api/photos/${selectedPhoto._id}/file)` }}
      />

      {/* Main Lightbox Content Area */}
      <div className="relative w-full h-full flex flex-col justify-between p-6 z-10">
        {/* Top Floating Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 z-20">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-xl border border-white/15 transition-all"
            >
              <X size={18} />
            </button>
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-white truncate max-w-[120px] sm:max-w-xs">{selectedPhoto.title}</h3>
              <p className="text-[10px] sm:text-[11px] text-white/50">
                {currentIndex + 1} of {photos.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 bg-white/10 backdrop-blur-xl border border-white/15 p-1 sm:p-1.5 rounded-2xl overflow-x-auto max-w-full">
            <button
              onClick={() => setIsSlideshow(!isSlideshow)}
              title={isSlideshow ? 'Pause Slideshow' : 'Start Slideshow'}
              className={`p-1.5 sm:p-2 rounded-xl transition-all ${
                isSlideshow ? 'bg-[#4F8CFF] text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {isSlideshow ? <Pause size={16} /> : <Play size={16} />}
            </button>

            <button
              onClick={() => setZoom((prev) => Math.min(prev + 0.25, 3))}
              title="Zoom In"
              className="p-1.5 sm:p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={() => setZoom((prev) => Math.max(prev - 0.25, 0.5))}
              title="Zoom Out"
              className="p-1.5 sm:p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ZoomOut size={16} />
            </button>
            <button
              onClick={() => setRotation((prev) => (prev + 90) % 360)}
              title="Rotate 90°"
              className="p-1.5 sm:p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <RotateCw size={16} />
            </button>

            <div className="w-px h-5 bg-white/20 my-auto" />

            <button
              onClick={() => toggleFavorite(selectedPhoto._id)}
              title="Favorite"
              className={`p-1.5 sm:p-2 rounded-xl transition-colors ${
                selectedPhoto.isFavorite ? 'text-pink-500' : 'text-white/70 hover:text-white'
              }`}
            >
              <Heart size={16} fill={selectedPhoto.isFavorite ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={() => toggleHide(selectedPhoto._id)}
              title="Hide Photo"
              className={`p-1.5 sm:p-2 rounded-xl transition-colors ${
                selectedPhoto.isHidden ? 'text-[#8B5CF6]' : 'text-white/70 hover:text-white'
              }`}
            >
              <EyeOff size={16} />
            </button>

            <a
              href={`/api/photos/${selectedPhoto._id}/file`}
              download={`${selectedPhoto.title}.jpg`}
              title="Download Original"
              className="p-1.5 sm:p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Download size={16} />
            </a>

            <button
              onClick={() => trashPhoto(selectedPhoto._id)}
              title="Move to Trash"
              className="p-1.5 sm:p-2 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors"
            >
              <Trash2 size={16} />
            </button>

            <button
              onClick={() => setShowInfo(!showInfo)}
              title="Info Panel"
              className={`p-1.5 sm:p-2 rounded-xl transition-colors ${
                showInfo ? 'bg-white/20 text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              <Info size={16} />
            </button>
          </div>
        </div>

        {/* Middle Viewer Canvas & Navigation Arrows */}
        <div className="relative flex-1 flex items-center justify-center my-2 sm:my-4 overflow-hidden">
          {/* Previous Arrow */}
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-20 p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/10 transition-all hover:scale-110"
          >
            <ChevronLeft size={20} />
          </button>

          {/* Image Display */}
          <div
            className="relative max-w-full max-h-full transition-transform duration-300 ease-out flex items-center justify-center"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
            }}
          >
            <img
              src={`/api/photos/${selectedPhoto._id}/file`}
              alt={selectedPhoto.title}
              className="max-h-[70vh] sm:max-h-[80vh] max-w-[85vw] sm:max-w-[80vw] object-contain rounded-2xl shadow-2xl border border-white/10"
            />
          </div>

          {/* Next Arrow */}
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-20 p-2 sm:p-3 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/10 transition-all hover:scale-110"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Bottom Drawer EXIF & Metadata Sidebar */}
        {showInfo && (
          <div className="fixed sm:absolute inset-x-4 top-20 bottom-20 sm:inset-auto sm:top-20 sm:right-6 sm:bottom-20 sm:w-80 bg-[#050505]/95 backdrop-blur-2xl border border-white/15 rounded-3xl p-5 sm:p-6 z-30 overflow-y-auto space-y-5 sm:space-y-6 shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-sm font-semibold text-white">File Information</h4>
              <button onClick={() => setShowInfo(false)} className="text-white/50 hover:text-white">
                <X size={16} />
              </button>
            </div>

            {/* Editable Title & Description */}
            <div className="space-y-3">
              {isEditingTitle ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={titleText}
                    onChange={(e) => setTitleText(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-[#4F8CFF]"
                  />
                  <textarea
                    value={descText}
                    onChange={(e) => setDescText(e.target.value)}
                    placeholder="Add description..."
                    rows={2}
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-[#4F8CFF] resize-none"
                  />
                  <button
                    onClick={saveMetadata}
                    className="w-full py-1.5 bg-[#4F8CFF] text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1"
                  >
                    <Check size={14} /> Save
                  </button>
                </div>
              ) : (
                <div className="group relative">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-white">{selectedPhoto.title}</p>
                    <button
                      onClick={() => setIsEditingTitle(true)}
                      className="text-white/40 hover:text-white p-1"
                    >
                      <Edit2 size={14} />
                    </button>
                  </div>
                  {selectedPhoto.description && (
                    <p className="text-xs text-white/60 mt-1">{selectedPhoto.description}</p>
                  )}
                </div>
              )}
            </div>

            {/* Metadata Rows */}
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 text-white/70">
                <Calendar size={16} className="text-[#4F8CFF]" />
                <div>
                  <p className="font-medium text-white">Uploaded On</p>
                  <p className="text-white/50">{new Date(selectedPhoto.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-white/70">
                <Folder size={16} className="text-[#8B5CF6]" />
                <div>
                  <p className="font-medium text-white">Album</p>
                  <p className="text-white/50">{currentAlbum ? currentAlbum.title : 'Unorganized'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-white/70">
                <HardDrive size={16} className="text-[#22C55E]" />
                <div>
                  <p className="font-medium text-white">Google Drive File ID</p>
                  <p className="text-white/50 font-mono text-[10px] truncate max-w-[180px]">
                    {selectedPhoto.driveFileId || 'Local Buffer'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-white/70">
                <Camera size={16} className="text-amber-400" />
                <div>
                  <p className="font-medium text-white">File Format & Size</p>
                  <p className="text-white/50">
                    {selectedPhoto.mimeType} • {(selectedPhoto.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
            </div>

            {/* Tags Manager */}
            <div className="space-y-2 pt-3 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs font-medium text-white">
                <Tag size={14} className="text-[#4F8CFF]" />
                <span>Tags</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selectedPhoto.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-lg bg-white/10 text-white/80 text-[10px] flex items-center gap-1 border border-white/10"
                  >
                    #{tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-400 ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <input
                type="text"
                placeholder="Add tag and press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white placeholder-white/30 outline-none focus:border-[#4F8CFF]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
