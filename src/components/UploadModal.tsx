import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Folder,
  Tag,
  CheckCircle2,
  AlertCircle,
  FileImage,
  Sparkles,
  HardDrive,
  Settings,
} from 'lucide-react';
import { useGallery } from '../store/useGalleryStore';
import { api } from '../services/api';

export interface QueueFileItem {
  id: string;
  file: File;
  previewUrl: string;
  progress: number;
  stage: 'idle' | 'uploading' | 'processing' | 'synced' | 'local_only' | 'error';
  errorMessage?: string;
}

export const UploadModal: React.FC = () => {
  const {
    isUploadModalOpen,
    setIsUploadModalOpen,
    albums,
    systemStatus,
    setCurrentView,
    refreshPhotos,
    refreshSystemStatus,
  } = useGallery();

  const [queueItems, setQueueItems] = useState<QueueFileItem[]>([]);
  const [targetAlbumId, setTargetAlbumId] = useState<string>('');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [overallProgress, setOverallProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [uploadResultInfo, setUploadResultInfo] = useState<{
    driveCount: number;
    totalCount: number;
    driveError?: string | null;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up Object URLs on unmount
  useEffect(() => {
    return () => {
      queueItems.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  if (!isUploadModalOpen) return null;

  const isDriveConnected = systemStatus?.googleDriveConnected ?? false;

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    const validFiles = Array.from(files).filter(
      (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
    );

    const newItems: QueueFileItem[] = validFiles.map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
      file: f,
      previewUrl: f.type.startsWith('image/') ? URL.createObjectURL(f) : '',
      progress: 0,
      stage: 'idle',
    }));

    setQueueItems((prev) => [...prev, ...newItems]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  };

  const handleRemoveFile = (id: string) => {
    setQueueItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearAll = () => {
    queueItems.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setQueueItems([]);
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
    const pendingItems = queueItems.filter((q) => q.stage === 'idle' || q.stage === 'error');
    if (pendingItems.length === 0) return;

    setIsUploading(true);
    setError('');
    setUploadResultInfo(null);
    setOverallProgress(0);
    setStatusMessage('Preparing upload pipeline...');

    let driveSuccessCount = 0;
    let totalSuccessCount = 0;
    let failedCount = 0;
    let lastDriveError: string | null = null;

    for (let i = 0; i < pendingItems.length; i++) {
      const currentItem = pendingItems[i];
      const itemIndexInFullQueue = queueItems.findIndex((q) => q.id === currentItem.id);

      // Set current file status to uploading
      setQueueItems((prev) =>
        prev.map((q) =>
          q.id === currentItem.id ? { ...q, stage: 'uploading', progress: 0, errorMessage: undefined } : q
        )
      );

      setStatusMessage(
        `[File ${i + 1}/${pendingItems.length}] Uploading: ${currentItem.file.name}`
      );

      try {
        const res = await api.uploadPhotos(
          [currentItem.file],
          targetAlbumId || null,
          tags,
          (percent, stage) => {
            setQueueItems((prev) =>
              prev.map((q) =>
                q.id === currentItem.id
                  ? {
                      ...q,
                      progress: percent,
                      stage: stage === 'completed' ? q.stage : stage || 'uploading',
                    }
                  : q
              )
            );

            if (stage === 'processing') {
              setStatusMessage(
                `[File ${i + 1}/${pendingItems.length}] Transmitting to Google Drive: ${currentItem.file.name}...`
              );
            } else if (stage === 'uploading') {
              setStatusMessage(
                `[File ${i + 1}/${pendingItems.length}] Uploading ${currentItem.file.name} (${percent}%)...`
              );
            }
          }
        );

        totalSuccessCount++;
        const isDriveSynced = (res.driveUploadedCount ?? 0) > 0;
        if (isDriveSynced) driveSuccessCount++;
        if (res.driveError) lastDriveError = res.driveError;

        setQueueItems((prev) =>
          prev.map((q) =>
            q.id === currentItem.id
              ? {
                  ...q,
                  progress: 100,
                  stage: isDriveSynced ? 'synced' : 'local_only',
                }
              : q
          )
        );
      } catch (err: any) {
        failedCount++;
        setQueueItems((prev) =>
          prev.map((q) =>
            q.id === currentItem.id
              ? {
                  ...q,
                  progress: 0,
                  stage: 'error',
                  errorMessage: err.message || 'Upload failed',
                }
              : q
          )
        );
      }

      // Update total overall progress
      const overall = Math.round(((i + 1) / pendingItems.length) * 100);
      setOverallProgress(overall);
    }

    setUploadResultInfo({
      driveCount: driveSuccessCount,
      totalCount: totalSuccessCount,
      driveError: lastDriveError,
    });

    if (failedCount > 0) {
      setError(`${failedCount} photo(s) failed to upload. Click 'Retry Failed Photos' below.`);
    }

    setStatusMessage('Upload cycle completed!');
    await refreshPhotos();
    await refreshSystemStatus();

    if (failedCount === 0 && pendingItems.length > 0) {
      setTimeout(() => {
        setIsUploading(false);
        setIsUploadModalOpen(false);
        handleClearAll();
        setTags([]);
        setUploadResultInfo(null);
      }, 1500);
    } else {
      setIsUploading(false);
    }
  };

  const openDriveSetup = () => {
    setIsUploadModalOpen(false);
    setCurrentView('setup_wizard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4 select-none">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#050505] border border-white/15 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-5 sm:space-y-6 scrollbar-none">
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
            disabled={isUploading}
            className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Google Drive Status Banner */}
        {isDriveConnected ? (
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive size={16} />
              <span>
                Google Drive Connected: <strong className="text-emerald-300">{systemStatus?.driveFolderName || 'Private Gallery'}</strong>
              </span>
            </div>
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-400 flex-shrink-0" />
              <span>
                Google Drive is not connected. Photos will be saved locally. Connect Drive to auto-sync.
              </span>
            </div>
            <button
              onClick={openDriveSetup}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-colors"
            >
              <Settings size={14} /> Setup Drive
            </button>
          </div>
        )}

        {/* Drag & Drop Zone */}
        {!isUploading && (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-white/20 hover:border-[#4F8CFF] bg-white/5 hover:bg-white/10 rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all space-y-3 group"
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
        )}

        {/* Selected Queue Files with Per-File Individual Upload Progress */}
        {queueItems.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-white/70">
              <span className="font-semibold">
                Selected Files ({queueItems.length})
              </span>
              {!isUploading && (
                <button
                  onClick={handleClearAll}
                  className="text-[11px] text-white/40 hover:text-white/80 transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1 scrollbar-none">
              {queueItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-2xl bg-white/5 border transition-all ${
                    item.stage === 'uploading' || item.stage === 'processing'
                      ? 'border-[#4F8CFF]/50 bg-[#4F8CFF]/5 shadow-lg shadow-[#4F8CFF]/10'
                      : item.stage === 'synced'
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : item.stage === 'local_only'
                      ? 'border-amber-500/30 bg-amber-500/5'
                      : item.stage === 'error'
                      ? 'border-red-500/30 bg-red-500/5'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    {/* Left Thumbnail & File Name */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/40 border border-white/10 flex-shrink-0 flex items-center justify-center">
                        {item.previewUrl ? (
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <FileImage size={18} className="text-[#4F8CFF]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate max-w-[170px] sm:max-w-[220px]">
                          {item.file.name}
                        </p>
                        <p className="text-[10px] text-white/50">
                          {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>

                    {/* Right Stage & Progress Percentage Badge */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {item.stage === 'idle' && (
                        <>
                          <span className="px-2 py-0.5 rounded-lg bg-white/10 text-white/60 text-[10px] font-medium">
                            Ready
                          </span>
                          {!isUploading && (
                            <button
                              onClick={() => handleRemoveFile(item.id)}
                              className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          )}
                        </>
                      )}

                      {item.stage === 'uploading' && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#4F8CFF]/20 text-[#4F8CFF] text-[11px] font-semibold border border-[#4F8CFF]/30">
                          <div className="w-3 h-3 border-2 border-[#4F8CFF] border-t-transparent rounded-full animate-spin" />
                          <span>Uploading {item.progress}%</span>
                        </div>
                      )}

                      {item.stage === 'processing' && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 text-[11px] font-semibold border border-purple-500/30 animate-pulse">
                          <Sparkles size={12} className="text-purple-300 animate-spin" />
                          <span>Drive Transmission {item.progress}%</span>
                        </div>
                      )}

                      {item.stage === 'synced' && (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30">
                          <CheckCircle2 size={13} className="text-emerald-400" />
                          <HardDrive size={12} className="text-emerald-300" />
                          <span>Drive Synced 100%</span>
                        </div>
                      )}

                      {item.stage === 'local_only' && (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 text-[11px] font-semibold border border-amber-500/30">
                          <AlertCircle size={13} className="text-amber-400" />
                          <span>Saved Locally 100%</span>
                        </div>
                      )}

                      {item.stage === 'error' && (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-red-500/20 text-red-300 text-[11px] font-semibold border border-red-500/30">
                          <AlertCircle size={13} className="text-red-400" />
                          <span>Failed</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Individual File Animated Progress Bar */}
                  {(item.stage === 'uploading' || item.stage === 'processing') && (
                    <div className="mt-2.5 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          item.stage === 'processing'
                            ? 'bg-gradient-to-r from-[#4F8CFF] via-[#8B5CF6] to-pink-500 animate-pulse'
                            : 'bg-[#4F8CFF]'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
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
              disabled={isUploading}
              className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white outline-none disabled:opacity-50"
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
              disabled={isUploading}
              className="w-full bg-white/5 border border-white/10 focus:border-[#4F8CFF] rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 outline-none disabled:opacity-50"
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
                {!isUploading && (
                  <button onClick={() => handleRemoveTag(t)} className="hover:text-red-400">
                    ×
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {/* Overall Batch Upload Progress Bar & Status */}
        {isUploading && (
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-white">
              <span className="font-medium truncate max-w-[80%]">{statusMessage}</span>
              <span className="font-bold text-[#4F8CFF]">{overallProgress}%</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#4F8CFF] via-[#8B5CF6] to-pink-500 transition-all duration-300"
                style={{ width: `${overallProgress}%` }}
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

        {/* Upload Result Info */}
        {uploadResultInfo && (
          <div className={`p-3.5 rounded-2xl text-xs space-y-1.5 border ${
            uploadResultInfo.driveCount === uploadResultInfo.totalCount
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
          }`}>
            <div className="flex items-center gap-2 font-semibold">
              {uploadResultInfo.driveCount === uploadResultInfo.totalCount ? (
                <CheckCircle2 size={16} className="text-emerald-400" />
              ) : (
                <AlertCircle size={16} className="text-amber-400" />
              )}
              <span>
                {uploadResultInfo.driveCount === uploadResultInfo.totalCount
                  ? `All ${uploadResultInfo.totalCount} photos saved & synced to Google Drive!`
                  : `Saved ${uploadResultInfo.totalCount} photos locally (${uploadResultInfo.driveCount} synced to Google Drive).`}
              </span>
            </div>
            {uploadResultInfo.driveError && (
              <p className="text-[11px] opacity-80 pl-6">
                Drive Notice: {uploadResultInfo.driveError}
              </p>
            )}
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
          {(() => {
            const pendingCount = queueItems.filter((q) => q.stage === 'idle' || q.stage === 'error').length;
            const hasErrorItems = queueItems.some((q) => q.stage === 'error');
            return (
              <button
                onClick={handleStartUpload}
                disabled={pendingCount === 0 || isUploading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#4F8CFF] to-[#8B5CF6] hover:opacity-90 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-[#4F8CFF]/20 disabled:opacity-50 transition-all"
              >
                <Upload size={14} />
                <span>
                  {isUploading
                    ? 'Uploading...'
                    : hasErrorItems
                    ? `Retry ${pendingCount} Failed Photos`
                    : `Upload ${pendingCount > 0 ? pendingCount : queueItems.length} Photos`}
                </span>
              </button>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
