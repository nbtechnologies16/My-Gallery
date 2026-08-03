import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Folder,
  Tag,
  CheckCircle2,
  AlertCircle,
  FileImage,
  Sparkles,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { api } from '../services/api';

export const UploadModal: React.FC = () => {
  const {
    isUploadModalOpen,
    setIsUploadModalOpen,
    albums,
    refreshPhotos,
    refreshSystemStatus,
  } = useGallery();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [targetAlbumId, setTargetAlbumId] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isUploadModalOpen) return null;

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const validFiles = Array.from(files).filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    setSelectedFiles((prev) => [...prev, ...validFiles]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (t: string) => {
    setTags(tags.filter((x) => x !== t));
  };

  const handleStartUpload = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);
    setError('');
    setProgress(0);
    setStatusMessage('Syncing media to Google Drive & database...');

    try {
      await api.uploadPhotos(
        selectedFiles,
        targetAlbumId || null,
        tags,
        (p) => setProgress(p)
      );

      setStatusMessage('Upload complete!');
      await refreshPhotos();
      await refreshSystemStatus();
      setTimeout(() => {
        setIsUploading(false);
        setIsUploadModalOpen(false);
        setSelectedFiles([]);
        setTags([]);
      }, 1000);
    } catch (err: any) {
      setIsUploading(false);
      setError(err.message || 'Upload failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4 select-none">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#050505] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 sm:space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-[#4F8CFF] to-[#8B5CF6] text-white">
              <Upload size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Upload Media</h3>
              <p className="text-xs text-white/50">Store directly in Google Drive</p>
            </div>
          </div>
          <button
            onClick={() => setIsUploadModalOpen(false)}
            className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-white/20 hover:border-[#4F8CFF] bg-white/5 hover:bg-white/10 rounded-2xl p-8 text-center cursor-pointer transition-all space-y-3 group"
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
          />
          <div className="w-12 h-12 rounded-2xl bg-white/10 text-[#4F8CFF] mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
            <FileImage size={24} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Click or Drag & Drop Photos Here
            </p>
            <p className="text-xs text-white/40 mt-1">Supports PNG, JPG, WEBP, RAW up to 100MB</p>
          </div>
        </div>

        {/* Selected Queue Files Preview */}
        {selectedFiles.length > 0 && (
          <div className="space-y-2 max-h-36 overflow-y-auto pr-1 scrollbar-none">
            <p className="text-xs font-semibold text-white/70">
              Selected Files ({selectedFiles.length})
            </p>
            <div className="space-y-1.5">
              {selectedFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                >
                  <div className="flex items-center gap-2 truncate max-w-[80%]">
                    <FileImage size={14} className="text-[#4F8CFF] flex-shrink-0" />
                    <span className="truncate">{file.name}</span>
                  </div>
                  <span className="text-[10px] text-white/50">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Album Assignment & Tags Option */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70 flex items-center gap-1.5">
              <Folder size={14} className="text-[#8B5CF6]" /> Target Album
            </label>
            <select
              value={targetAlbumId}
              onChange={(e) => setTargetAlbumId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white outline-none"
            >
              <option value="" className="bg-[#050505]">No Album (Unorganized)</option>
              {albums.map((a) => (
                <option key={a._id} value={a._id} className="bg-[#050505]">
                  {a.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70 flex items-center gap-1.5">
              <Tag size={14} className="text-[#4F8CFF]" /> Add Tags
            </label>
            <input
              type="text"
              placeholder="Tag name + Enter"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 outline-none"
            />
          </div>
        </div>

        {/* Tags Pills */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs border border-white/10 flex items-center gap-1"
              >
                #{t}
                <button onClick={() => handleRemoveTag(t)} className="hover:text-red-400">
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-white">
              <span>{statusMessage}</span>
              <span className="font-bold">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            onClick={() => setIsUploadModalOpen(false)}
            disabled={isUploading}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleStartUpload}
            disabled={selectedFiles.length === 0 || isUploading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/20 disabled:opacity-50 transition-all"
          >
            <Upload size={14} />
            <span>{isUploading ? 'Uploading...' : `Upload ${selectedFiles.length} Photos`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
