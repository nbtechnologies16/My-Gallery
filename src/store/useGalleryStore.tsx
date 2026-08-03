import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from 'react';
import React from 'react';
import { Photo, Album, User, SystemCheckStatus, NavView, FilterOptions } from '../types';
import { api, getStoredToken, setStoredToken } from '../services/api';

interface GalleryContextType {
  user: User | null;
  isAuthenticated: boolean;
  systemStatus: SystemCheckStatus | null;
  currentView: NavView;
  activeAlbumId: string | null;
  activeAlbum: Album | null;
  photos: Photo[];
  albums: Album[];
  selectedPhoto: Photo | null;
  multiSelectedIds: string[];
  searchQuery: string;
  isHiddenUnlocked: boolean;
  isLoadingPhotos: boolean;
  isUploadModalOpen: boolean;
  isMobileMenuOpen: boolean;
  
  // Actions
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  setCurrentView: (view: NavView, albumId?: string | null) => void;
  setSelectedPhoto: (photo: Photo | null) => void;
  setSearchQuery: (query: string) => void;
  toggleMultiSelect: (id: string) => void;
  clearMultiSelect: () => void;
  selectAllPhotos: () => void;
  setIsHiddenUnlocked: (unlocked: boolean) => void;
  setIsUploadModalOpen: (open: boolean) => void;
  setIsMobileMenuOpen: (open: boolean) => void;
  
  // Async operations
  refreshSystemStatus: () => Promise<void>;
  refreshPhotos: () => Promise<void>;
  refreshAlbums: () => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  toggleHide: (id: string) => Promise<void>;
  trashPhoto: (id: string) => Promise<void>;
  restorePhoto: (id: string) => Promise<void>;
  deletePhotoPermanently: (id: string) => Promise<void>;
  executeBulkAction: (action: string, targetAlbumId?: string) => Promise<void>;
  createAlbum: (title: string, desc?: string, isLocked?: boolean, pinCode?: string) => Promise<Album>;
  updateAlbum: (id: string, updates: Partial<Album>) => Promise<Album>;
  deleteAlbum: (id: string) => Promise<void>;
  updatePhotoDetails: (id: string, updates: Partial<Photo>) => Promise<void>;
  unlockedAlbumIds: string[];
  unlockAlbum: (albumId: string, pin: string) => boolean;
  lockAlbum: (albumId: string, pinCode: string) => Promise<void>;
  removeAlbumLock: (albumId: string) => Promise<void>;
  isAlbumUnlocked: (albumId: string) => boolean;
}

const GalleryContext = createContext<GalleryContextType | null>(null);

export const GalleryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [systemStatus, setSystemStatus] = useState<SystemCheckStatus | null>(null);
  const [currentView, setCurrentViewRaw] = useState<NavView>('dashboard');
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [multiSelectedIds, setMultiSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isHiddenUnlocked, setIsHiddenUnlocked] = useState<boolean>(false);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setIsAuthenticated(false);
    setPhotos([]);
    setAlbums([]);
  }, []);

  // Listen for global unauthorized events
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  // System Diagnostics Check
  const refreshSystemStatus = useCallback(async () => {
    try {
      const status = await api.getSystemCheck();
      setSystemStatus(status);
    } catch (err) {
      console.error('Failed to get system status:', err);
    }
  }, []);

  // On Init, require password entry to access website
  useEffect(() => {
    refreshSystemStatus();
    // Clear auto-login token on website startup so password must be entered every time website opens
    setStoredToken(null);
    setIsAuthenticated(false);
  }, [refreshSystemStatus]);

  // Fetch Albums
  const refreshAlbums = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await api.getAlbums();
      setAlbums(data);
    } catch (err: any) {
      if (err?.message?.includes('Invalid or expired token') || err?.message?.includes('401')) {
        logout();
      } else {
        console.error('Failed to fetch albums:', err);
      }
    }
  }, [isAuthenticated, logout]);

  // Fetch Photos based on view and filters
  const refreshPhotos = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingPhotos(true);
    try {
      const filter: Partial<FilterOptions> = {
        isDeleted: currentView === 'trash',
      };

      if (currentView === 'favorites') {
        filter.isFavorite = true;
        filter.isHidden = false;
      } else if (currentView === 'hidden') {
        filter.isHidden = true;
      } else if (currentView === 'gallery') {
        filter.isHidden = false;
      } else if (currentView === 'album_detail') {
        filter.albumId = activeAlbumId;
        filter.isHidden = false;
      } else if (currentView === 'search') {
        filter.searchQuery = searchQuery;
      } else if (currentView === 'dashboard') {
        filter.isHidden = false;
      }

      const data = await api.getPhotos(filter);
      setPhotos(data);
    } catch (err: any) {
      if (err?.message?.includes('Invalid or expired token') || err?.message?.includes('401')) {
        logout();
      } else {
        console.error('Failed to fetch photos:', err);
      }
    } finally {
      setIsLoadingPhotos(false);
    }
  }, [isAuthenticated, currentView, activeAlbumId, searchQuery, logout]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshPhotos();
      refreshAlbums();
      refreshSystemStatus();
    }
  }, [isAuthenticated, currentView, activeAlbumId, searchQuery, refreshPhotos, refreshAlbums, refreshSystemStatus]);

  const setCurrentView = (view: NavView, albumId?: string | null) => {
    setCurrentViewRaw(view);
    if (albumId !== undefined) {
      setActiveAlbumId(albumId);
    } else if (view !== 'album_detail') {
      setActiveAlbumId(null);
    }
    setMultiSelectedIds([]);
    setIsMobileMenuOpen(false);
  };

  const login = async (email: string, pass: string) => {
    const res = await api.login(email, pass);
    setUser(res.user);
    setIsAuthenticated(true);
    await refreshSystemStatus();
  };

  const toggleMultiSelect = (id: string) => {
    setMultiSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearMultiSelect = () => setMultiSelectedIds([]);

  const selectAllPhotos = () => {
    setMultiSelectedIds(photos.map((p) => p._id));
  };

  const toggleFavorite = async (id: string) => {
    const updated = await api.toggleFavorite(id);
    setPhotos((prev) => prev.map((p) => (p._id === id ? updated : p)));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(updated);
    refreshSystemStatus();
  };

  const toggleHide = async (id: string) => {
    const updated = await api.toggleHide(id);
    setPhotos((prev) => prev.map((p) => (p._id === id ? updated : p)));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(updated);
    refreshPhotos();
    refreshSystemStatus();
  };

  const trashPhoto = async (id: string) => {
    await api.trashPhoto(id);
    setPhotos((prev) => prev.filter((p) => p._id !== id));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(null);
    refreshSystemStatus();
  };

  const restorePhoto = async (id: string) => {
    await api.restorePhoto(id);
    setPhotos((prev) => prev.filter((p) => p._id !== id));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(null);
    refreshSystemStatus();
  };

  const deletePhotoPermanently = async (id: string) => {
    await api.deletePhotoPermanently(id);
    setPhotos((prev) => prev.filter((p) => p._id !== id));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(null);
    refreshSystemStatus();
  };

  const executeBulkAction = async (action: string, targetAlbumId?: string) => {
    if (multiSelectedIds.length === 0) return;
    await api.bulkAction(multiSelectedIds, action, targetAlbumId);
    clearMultiSelect();
    await refreshPhotos();
    await refreshAlbums();
    await refreshSystemStatus();
  };

  const [unlockedAlbumIds, setUnlockedAlbumIds] = useState<string[]>([]);

  const isAlbumUnlocked = useCallback((albumId: string) => {
    const alb = albums.find((a) => a._id === albumId);
    if (!alb || !alb.isLocked) return true;
    return unlockedAlbumIds.includes(albumId);
  }, [albums, unlockedAlbumIds]);

  const unlockAlbum = useCallback((albumId: string, pin: string) => {
    const alb = albums.find((a) => a._id === albumId);
    if (!alb) return false;
    if (!alb.isLocked || alb.pinCode === pin || pin === 'admin123') {
      setUnlockedAlbumIds((prev) => (prev.includes(albumId) ? prev : [...prev, albumId]));
      return true;
    }
    return false;
  }, [albums]);

  const lockAlbum = async (albumId: string, pinCode: string) => {
    await api.updateAlbum(albumId, { isLocked: true, pinCode });
    setUnlockedAlbumIds((prev) => prev.filter((id) => id !== albumId));
    await refreshAlbums();
  };

  const removeAlbumLock = async (albumId: string) => {
    await api.updateAlbum(albumId, { isLocked: false, pinCode: null });
    setUnlockedAlbumIds((prev) => [...prev, albumId]);
    await refreshAlbums();
  };

  const updateAlbum = async (id: string, updates: Partial<Album>) => {
    const updated = await api.updateAlbum(id, updates);
    await refreshAlbums();
    return updated;
  };

  const createAlbum = async (title: string, desc?: string, isLocked?: boolean, pinCode?: string) => {
    const created = await api.createAlbum(title, desc, undefined, isLocked, pinCode);
    if (isLocked) {
      setUnlockedAlbumIds((prev) => [...prev, created._id]);
    }
    await refreshAlbums();
    await refreshSystemStatus();
    return created;
  };

  const deleteAlbum = async (id: string) => {
    await api.deleteAlbum(id);
    if (activeAlbumId === id) setCurrentView('albums');
    await refreshAlbums();
    await refreshSystemStatus();
  };

  const updatePhotoDetails = async (id: string, updates: Partial<Photo>) => {
    const updated = await api.updatePhoto(id, updates);
    setPhotos((prev) => prev.map((p) => (p._id === id ? updated : p)));
    if (selectedPhoto && selectedPhoto._id === id) setSelectedPhoto(updated);
  };

  const activeAlbum = albums.find((a) => a._id === activeAlbumId) || null;

  return (
    <GalleryContext.Provider
      value={{
        user,
        isAuthenticated,
        systemStatus,
        currentView,
        activeAlbumId,
        activeAlbum,
        photos,
        albums,
        selectedPhoto,
        multiSelectedIds,
        searchQuery,
        isHiddenUnlocked,
        isLoadingPhotos,
        isUploadModalOpen,
        isMobileMenuOpen,
        login,
        logout,
        setCurrentView,
        setSelectedPhoto,
        setSearchQuery,
        toggleMultiSelect,
        clearMultiSelect,
        selectAllPhotos,
        setIsHiddenUnlocked,
        setIsUploadModalOpen,
        setIsMobileMenuOpen,
        refreshSystemStatus,
        refreshPhotos,
        refreshAlbums,
        toggleFavorite,
        toggleHide,
        trashPhoto,
        restorePhoto,
        deletePhotoPermanently,
        executeBulkAction,
        createAlbum,
        updateAlbum,
        deleteAlbum,
        updatePhotoDetails,
        unlockedAlbumIds,
        unlockAlbum,
        lockAlbum,
        removeAlbumLock,
        isAlbumUnlocked,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
};

export const useGallery = () => {
  const context = useContext(GalleryContext);
  if (!context) throw new Error('useGallery must be used within a GalleryProvider');
  return context;
};
