import React from 'react';
import { GalleryProvider, useGallery } from './store/useGalleryStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { GalleryGrid } from './components/GalleryGrid';
import { AlbumsView } from './components/AlbumsView';
import { SettingsView } from './components/SettingsView';
import { PhotoViewer } from './components/PhotoViewer';
import { UploadModal } from './components/UploadModal';
import { LoginView } from './components/LoginView';
import { MobileBottomNav } from './components/MobileBottomNav';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, currentView, selectedPhoto } = useGallery();

  if (!isAuthenticated) {
    return <LoginView />;
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'albums':
        return <AlbumsView />;
      case 'settings':
        return <SettingsView />;
      case 'gallery':
      case 'favorites':
      case 'hidden':
      case 'trash':
      case 'search':
      case 'album_detail':
      default:
        return <GalleryGrid />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex overflow-x-hidden font-sans antialiased">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
          {renderCurrentView()}
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation Bar */}
      <MobileBottomNav />

      {/* Global Lightbox Photo Viewer */}
      {selectedPhoto && <PhotoViewer />}

      {/* Global Upload Modal */}
      <UploadModal />
    </div>
  );
};

export default function App() {
  return (
    <GalleryProvider>
      <MainAppContent />
    </GalleryProvider>
  );
}
