export interface Photo {
  _id: string;
  title: string;
  description?: string;
  driveFileId?: string;
  driveUrl?: string;
  localPath?: string;
  albumId?: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  isFavorite: boolean;
  isHidden: boolean;
  isDeleted: boolean;
  deletedAt?: string | null;
  size: number;
  width?: number;
  height?: number;
  mimeType: string;
  camera?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  focalLength?: string;
  location?: string;
}

export interface Album {
  _id: string;
  title: string;
  description?: string;
  coverPhotoId?: string | null;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
  photoCount?: number;
  coverPhotoUrl?: string;
  isLocked?: boolean;
  pinCode?: string | null;
}

export interface User {
  _id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
}

export interface UploadResponse {
  photos: Photo[];
  driveUploadedCount: number;
  totalUploadedCount: number;
  driveError?: string | null;
}

export interface SystemCheckStatus {
  mongoDbConnected: boolean;
  mongoDbMode: 'mongodb' | 'local_fallback';
  googleDriveConnected: boolean;
  uploadPermissions: boolean;
  folderAccess: boolean;
  driveFolderId?: string | null;
  driveFolderName?: string;
  envVariables: {
    MONGODB_URI: boolean;
    JWT_SECRET: boolean;
    GOOGLE_DRIVE_CLIENT_ID: boolean;
    GOOGLE_DRIVE_CLIENT_SECRET: boolean;
    GOOGLE_DRIVE_REFRESH_TOKEN: boolean;
    GOOGLE_DRIVE_FOLDER_ID: boolean;
  };
  stats: {
    totalPhotos: number;
    totalAlbums: number;
    favoritesCount: number;
    hiddenCount: number;
    trashCount: number;
    storageUsedBytes: number;
  };
  message: string;
}

export type NavView =
  | 'dashboard'
  | 'gallery'
  | 'albums'
  | 'album_detail'
  | 'favorites'
  | 'hidden'
  | 'trash'
  | 'upload'
  | 'search'
  | 'settings'
  | 'setup_wizard';

export interface FilterOptions {
  searchQuery: string;
  albumId?: string | null;
  isFavorite?: boolean;
  isHidden?: boolean;
  isDeleted?: boolean;
  tags?: string[];
  mimeType?: string;
  sortBy: 'createdAt' | 'title' | 'size';
  sortOrder: 'asc' | 'desc';
}

export interface UploadQueueItem {
  id: string;
  file: File;
  previewUrl: string;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  errorMessage?: string;
  photoData?: Photo;
}
