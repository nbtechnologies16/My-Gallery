import React, { useState } from 'react';
import {
  Heart,
  Eye,
  Trash2,
  CheckCircle2,
  Maximize2,
  RotateCcw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useGallery } from '../store/useGalleryStore';

export const GalleryGrid: React.FC = () => {
  const {
    photos,
    isLoadingPhotos,
    setSelectedPhoto,
    multiSelectedIds,
    toggleMultiSelect,
    toggleFavorite,
    trashPhoto,
    restorePhoto,
    deletePhotoPermanently,
    currentView,
    setIsUploadModalOpen,
  } = useGallery();

  const [gridCols, setGridCols] = useState<number>(4);

  if (isLoadingPhotos) {
    return (
      <motion.div
        key="loading"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="p-12 text-center space-y-4"
      >
        <div className="w-10 h-10 border-2 border-[#4F8CFF] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-white/60 font-medium">Loading photos...</p>
      </motion.div>
    );
  }

  if (photos.length === 0) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={`empty-${currentView}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="p-16 text-center space-y-4 max-w-md mx-auto"
        >
          <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-white/40 shadow-inner">
            <Maximize2 size={28} />
          </div>
          <h3 className="text-lg font-semibold text-white">No photos found</h3>
          <p className="text-xs text-white/50 leading-relaxed">
            {currentView === 'favorites'
              ? 'You have not favorited any photos yet. Click the heart icon on any photo to save it here.'
              : currentView === 'hidden'
              ? 'No hidden photos. Move private memories here for safe keeping.'
              : currentView === 'trash'
              ? 'Recycle bin is empty.'
              : 'Get started by uploading photos to your private gallery.'}
          </p>
          {currentView === 'gallery' && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#4F8CFF] hover:bg-[#4F8CFF]/90 text-white text-xs font-semibold inline-flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-[#4F8CFF]/25"
            >
              <span>Upload Photos</span>
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    );
  }

  const getColClass = () => {
    switch (gridCols) {
      case 2:
        return 'grid-cols-1 sm:grid-cols-2';
      case 3:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';
      case 5:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5';
      case 4:
      default:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: 'easeOut',
        staggerChildren: 0.04,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      transition: { duration: 0.2 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.94, y: 12 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.25, ease: 'easeOut' },
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.15 },
    },
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`view-${currentView}`}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6"
      >
        {/* Density & Layout Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-white/50 font-medium">
            Showing <span className="text-white font-semibold">{photos.length}</span> items
          </p>

          <div className="flex items-center gap-1.5 sm:gap-2 bg-white/5 border border-white/10 p-1 rounded-xl backdrop-blur-md">
            <span className="text-[10px] text-white/50 px-1.5 font-medium">Density:</span>
            {[2, 3, 4, 5].map((cols) => (
              <button
                key={cols}
                onClick={() => setGridCols(cols)}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg text-xs font-semibold transition-all ${
                  gridCols === cols ? 'bg-white/20 text-white shadow' : 'text-white/40 hover:text-white'
                }`}
              >
                {cols}x
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Responsive Grid */}
        <motion.div layout className={`grid ${getColClass()} gap-3 sm:gap-5`}>
          <AnimatePresence>
            {photos.map((photo) => {
              const isSelected = multiSelectedIds.includes(photo._id);

              return (
                <motion.div
                  key={photo._id}
                  layout
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className={`group relative rounded-2xl overflow-hidden border transition-all duration-300 bg-white/5 shadow-xl hover:shadow-2xl hover:scale-[1.01] ${
                    isSelected
                      ? 'border-[#4F8CFF] ring-2 ring-[#4F8CFF]/40'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  {/* Aspect Ratio Box / Image Container */}
                  <div
                    onClick={() => setSelectedPhoto(photo)}
                    className="relative aspect-square w-full cursor-pointer overflow-hidden bg-black/40"
                  >
                    <img
                      src={`/api/photos/${photo._id}/file`}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Top Left Selection Checkbox */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMultiSelect(photo._id);
                      }}
                      className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 p-1 rounded-xl transition-all z-10 ${
                        isSelected
                          ? 'bg-[#4F8CFF] text-white'
                          : 'bg-black/50 backdrop-blur-md text-white/80 opacity-100 sm:opacity-0 group-hover:opacity-100 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 size={18} />
                    </button>

                    {/* Top Right Favorite Indicator/Toggle */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(photo._id);
                      }}
                      className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 p-2 rounded-xl backdrop-blur-md transition-all z-10 ${
                        photo.isFavorite
                          ? 'bg-pink-500 text-white'
                          : 'bg-black/50 text-white/80 opacity-100 sm:opacity-0 group-hover:opacity-100 hover:text-white'
                      }`}
                    >
                      <Heart size={16} fill={photo.isFavorite ? 'currentColor' : 'none'} />
                    </button>

                    {/* Bottom Overlay Gradient & Controls */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 sm:p-4 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between gap-2">
                      <div className="max-w-[70%]">
                        <p className="text-xs font-semibold text-white truncate">{photo.title}</p>
                        <p className="text-[10px] text-white/60">
                          {new Date(photo.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        {currentView === 'trash' ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                restorePhoto(photo._id);
                              }}
                              title="Restore"
                              className="p-2 sm:p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                            >
                              <RotateCcw size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm('Permanently delete this photo?')) {
                                  deletePhotoPermanently(photo._id);
                                }
                              }}
                              title="Delete Permanently"
                              className="p-2 sm:p-1.5 rounded-lg bg-red-500/30 hover:bg-red-500/50 text-red-300 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPhoto(photo);
                              }}
                              title="Preview Lightbox"
                              className="p-2 sm:p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                trashPhoto(photo._id);
                              }}
                              title="Move to Trash"
                              className="p-2 sm:p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

