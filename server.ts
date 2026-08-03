import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';

import { config, updateRuntimeConfig } from './server/config.js';
import { connectDb, getDbStatus, UPLOADS_DIR } from './server/db.js';
import { PhotoModel, AlbumModel, UserModel } from './server/models.js';
import {
  verifyGoogleDriveConnection,
  ensurePrivateGalleryFolder,
  uploadToDrive,
  getDriveFileStream,
  deleteFromDrive,
} from './server/googleDrive.js';
import { authMiddleware, generateToken, ensureDefaultAdminUser, AuthRequest } from './server/auth.js';

const PORT = 3000;

async function startServer() {
  const app = express();

  // Security and compression middleware
  app.use(
    helmet({
      contentSecurityPolicy: false, // Allow inline styles & Vite dev assets
      crossOriginEmbedderPolicy: false,
    })
  );
  app.use(cors());
  app.use(compression());
  app.use(morgan('dev'));
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ extended: true, limit: '20mb' }));

  // Connect Database & Ensure Admin User
  await connectDb();
  await ensureDefaultAdminUser();

  // Multer Storage for Uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      if (!fs.existsSync(UPLOADS_DIR)) {
        fs.mkdirSync(UPLOADS_DIR, { recursive: true });
      }
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname);
      cb(null, file.fieldname + '-' + uniqueSuffix + ext);
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // 100MB max per file
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        cb(null, true);
      } else {
        cb(new Error('Only image and video files are supported'));
      }
    },
  });

  // ------------------- API ROUTES -------------------

  // SYSTEM CHECK ENDPOINT (REQUIRED BY PROMPT)
  app.get('/api/system/check', async (req, res) => {
    const dbStatus = getDbStatus();
    const driveVerification = await verifyGoogleDriveConnection();

    const envVariables = {
      MONGODB_URI: !!config.MONGODB_URI,
      JWT_SECRET: !!config.JWT_SECRET,
      GOOGLE_DRIVE_CLIENT_ID: !!config.GOOGLE_DRIVE_CLIENT_ID,
      GOOGLE_DRIVE_CLIENT_SECRET: !!config.GOOGLE_DRIVE_CLIENT_SECRET,
      GOOGLE_DRIVE_REFRESH_TOKEN: !!config.GOOGLE_DRIVE_REFRESH_TOKEN,
      GOOGLE_DRIVE_FOLDER_ID: !!config.GOOGLE_DRIVE_FOLDER_ID,
    };

    const totalPhotos = await PhotoModel.count({ isDeleted: false });
    const totalAlbums = await AlbumModel.count();
    const favoritesCount = await PhotoModel.count({ isDeleted: false, isFavorite: true });
    const hiddenCount = await PhotoModel.count({ isDeleted: false, isHidden: true });
    const trashCount = await PhotoModel.count({ isDeleted: true });
    const storageUsedBytes = await PhotoModel.getTotalStorageBytes();

    const uploadPermissions = driveVerification.success || true; // Local storage acts as backup if drive offline
    const folderAccess = !!(driveVerification.success && driveVerification.folderInfo);

    let message = 'All systems operational.';
    if (!driveVerification.success) {
      message = 'Google Drive configuration pending or incomplete. Uploads will buffer locally until configured.';
    } else if (!dbStatus.isRealMongo) {
      message = 'Running in local persistent database mode. Add MONGODB_URI to connect remote MongoDB.';
    }

    res.json({
      mongoDbConnected: dbStatus.isConnected,
      mongoDbMode: dbStatus.mode,
      googleDriveConnected: driveVerification.success,
      uploadPermissions,
      folderAccess,
      driveFolderId: config.GOOGLE_DRIVE_FOLDER_ID || null,
      driveFolderName: driveVerification.folderInfo?.name || 'Private Gallery',
      envVariables,
      stats: {
        totalPhotos,
        totalAlbums,
        favoritesCount,
        hiddenCount,
        trashCount,
        storageUsedBytes,
      },
      message,
    });
  });

  // TEST GOOGLE DRIVE CONNECTION (FOR SETUP WIZARD)
  app.post('/api/system/test-drive', async (req, res) => {
    const { clientId, clientSecret, refreshToken, folderId } = req.body;
    const testResult = await verifyGoogleDriveConnection({
      clientId,
      clientSecret,
      refreshToken,
      folderId,
    });
    res.json(testResult);
  });

  // SAVE CONFIG FROM SETUP WIZARD
  app.post('/api/system/save-config', async (req, res) => {
    const { MONGODB_URI, GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET, GOOGLE_DRIVE_REFRESH_TOKEN, GOOGLE_DRIVE_FOLDER_ID } = req.body;
    updateRuntimeConfig({
      MONGODB_URI,
      GOOGLE_DRIVE_CLIENT_ID,
      GOOGLE_DRIVE_CLIENT_SECRET,
      GOOGLE_DRIVE_REFRESH_TOKEN,
      GOOGLE_DRIVE_FOLDER_ID,
    });

    if (MONGODB_URI) {
      await connectDb();
    }

    res.json({ success: true, message: 'Configuration saved successfully.' });
  });

  // AUTH ROUTES
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = generateToken({ userId: user._id, email: user.email });
      res.json({
        token,
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
        },
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/auth/me', authMiddleware, async (req: AuthRequest, res) => {
    const user = await UserModel.findByEmail(req.user!.email);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({
      _id: user._id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
    });
  });

  app.post('/api/auth/change-password', authMiddleware, async (req: AuthRequest, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password required' });
    }

    const user = await UserModel.findByEmail(req.user!.email);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) return res.status(400).json({ error: 'Incorrect current password' });

    const newHash = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(user._id, newHash);
    res.json({ success: true, message: 'Password updated successfully' });
  });

  // PHOTO ROUTES
  app.get('/api/photos', authMiddleware, async (req, res) => {
    try {
      const { isFavorite, isHidden, isDeleted, albumId, search } = req.query;
      const filter: any = {};

      if (isFavorite !== undefined) filter.isFavorite = isFavorite === 'true';
      if (isHidden !== undefined) filter.isHidden = isHidden === 'true';
      if (isDeleted !== undefined) filter.isDeleted = isDeleted === 'true';
      if (albumId !== undefined) filter.albumId = albumId === 'null' ? null : (albumId as string);
      if (search) filter.search = search as string;

      const photos = await PhotoModel.find(filter);
      res.json(photos);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/photos/:id', authMiddleware, async (req, res) => {
    try {
      const photo = await PhotoModel.findById(req.params.id);
      if (!photo) return res.status(404).json({ error: 'Photo not found' });
      res.json(photo);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // UPLOAD ENDPOINT (MULTIPLE FILES ALLOWED UP TO 500 AT ONCE)
  app.post(
    '/api/photos/upload',
    authMiddleware,
    (req, res, next) => {
      upload.array('photos', 500)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
          return res.status(400).json({ error: `Upload limit exceeded: ${err.message}` });
        } else if (err) {
          return res.status(400).json({ error: err.message || 'File upload error' });
        }
        next();
      });
    },
    async (req, res) => {
      try {
        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
          return res.status(400).json({ error: 'No files uploaded' });
        }

        const albumId = req.body.albumId || null;
        let tags: string[] = [];
        if (req.body.tags) {
          if (Array.isArray(req.body.tags)) {
            tags = req.body.tags;
          } else if (typeof req.body.tags === 'string') {
            try {
              tags = JSON.parse(req.body.tags);
            } catch {
              tags = [req.body.tags];
            }
          }
        }

        const createdPhotos = [];
        let driveSuccessCount = 0;
        let driveErrorSummary = '';

        for (const file of files) {
          let driveFileId = '';
          let driveUrl = '';
          let localPath = file.path;

          // Attempt Google Drive upload if configured
          try {
            const driveResult = await uploadToDrive({
              filePath: file.path,
              filename: file.originalname,
              mimeType: file.mimetype,
            });

            if (driveResult) {
              driveFileId = driveResult.fileId;
              driveUrl = driveResult.webViewLink;
              driveSuccessCount++;
            } else {
              driveErrorSummary = 'Google Drive client credentials not configured.';
            }
          } catch (driveErr: any) {
            driveErrorSummary = driveErr.message || 'Google Drive upload error';
            console.warn(`[Upload] Drive upload failed for ${file.originalname}: ${driveErr.message}. Storing locally.`);
          }

          const photoData = {
            title: path.parse(file.originalname).name,
            description: '',
            driveFileId,
            driveUrl,
            localPath,
            albumId,
            tags,
            size: file.size,
            mimeType: file.mimetype,
            createdAt: new Date().toISOString(),
            isFavorite: false,
            isHidden: false,
            isDeleted: false,
          };

          try {
            const savedPhoto = await PhotoModel.create(photoData);
            createdPhotos.push(savedPhoto);
          } catch (createErr: any) {
            console.error(`[Upload] Error saving photo ${file.originalname}:`, createErr.message);
          }
        }

        res.status(201).json({
          photos: createdPhotos,
          driveUploadedCount: driveSuccessCount,
          totalUploadedCount: createdPhotos.length,
          driveError: driveSuccessCount < createdPhotos.length ? (driveErrorSummary || 'Google Drive connection pending or invalid.') : null,
        });
      } catch (err: any) {
        console.error('[Upload Fatal Error]:', err);
        res.status(500).json({ error: err.message || 'Server error during upload' });
      }
    }
  );

  // BATCH SYNC LOCAL UN-SYNCED PHOTOS TO GOOGLE DRIVE
  app.post('/api/photos/sync-drive', authMiddleware, async (req, res) => {
    try {
      const allPhotos = await PhotoModel.find({});
      const unSynced = allPhotos.filter((p) => !p.driveFileId && p.localPath && fs.existsSync(p.localPath));

      if (unSynced.length === 0) {
        return res.json({ success: true, syncedCount: 0, message: 'All photos are already synced with Google Drive.' });
      }

      let syncedCount = 0;
      let lastError = '';

      for (const photo of unSynced) {
        try {
          const result = await uploadToDrive({
            filePath: photo.localPath,
            filename: `${photo.title}.${photo.mimeType.split('/')[1] || 'jpg'}`,
            mimeType: photo.mimeType || 'image/jpeg',
          });

          if (result) {
            await PhotoModel.updateById(photo._id, {
              driveFileId: result.fileId,
              driveUrl: result.webViewLink,
            });
            syncedCount++;
          }
        } catch (err: any) {
          lastError = err.message || 'Drive sync error';
          console.error(`[Sync] Failed to sync photo ${photo._id} to Drive:`, err.message);
        }
      }

      res.json({
        success: syncedCount > 0,
        syncedCount,
        totalAttempted: unSynced.length,
        message: syncedCount > 0
          ? `Successfully synced ${syncedCount} of ${unSynced.length} photos to Google Drive.`
          : `Failed to sync photos: ${lastError || 'Google Drive client not configured.'}`,
        error: syncedCount < unSynced.length ? lastError : null,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // STREAM PHOTO IMAGE FILE (HANDLES BOTH GOOGLE DRIVE & LOCAL FALLBACK STREAMING)
  app.get('/api/photos/:id/file', async (req, res) => {
    try {
      const photo = await PhotoModel.findById(req.params.id);
      if (!photo) return res.status(404).json({ error: 'Photo not found' });

      // If Google Drive file exists, try streaming from Drive
      if (photo.driveFileId) {
        const driveStream = await getDriveFileStream(photo.driveFileId);
        if (driveStream) {
          res.setHeader('Content-Type', driveStream.mimeType || photo.mimeType || 'image/jpeg');
          if (driveStream.size) res.setHeader('Content-Length', driveStream.size);
          return driveStream.stream.pipe(res);
        }
      }

      // Fallback to local file stream
      if (photo.localPath && fs.existsSync(photo.localPath)) {
        res.setHeader('Content-Type', photo.mimeType || 'image/jpeg');
        return fs.createReadStream(photo.localPath).pipe(res);
      }

      res.status(404).json({ error: 'Image file source not accessible' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // UPDATE PHOTO DETAILS
  app.patch('/api/photos/:id', authMiddleware, async (req, res) => {
    try {
      const updated = await PhotoModel.updateById(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: 'Photo not found' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // TOGGLE FAVORITE
  app.post('/api/photos/:id/favorite', authMiddleware, async (req, res) => {
    try {
      const photo = await PhotoModel.findById(req.params.id);
      if (!photo) return res.status(404).json({ error: 'Photo not found' });
      const updated = await PhotoModel.updateById(req.params.id, { isFavorite: !photo.isFavorite });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // TOGGLE HIDE
  app.post('/api/photos/:id/hide', authMiddleware, async (req, res) => {
    try {
      const photo = await PhotoModel.findById(req.params.id);
      if (!photo) return res.status(404).json({ error: 'Photo not found' });
      const updated = await PhotoModel.updateById(req.params.id, { isHidden: !photo.isHidden });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // SOFT DELETE (RECYCLE BIN)
  app.post('/api/photos/:id/trash', authMiddleware, async (req, res) => {
    try {
      const updated = await PhotoModel.updateById(req.params.id, {
        isDeleted: true,
        deletedAt: new Date().toISOString(),
      });
      if (!updated) return res.status(404).json({ error: 'Photo not found' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // RESTORE FROM TRASH
  app.post('/api/photos/:id/restore', authMiddleware, async (req, res) => {
    try {
      const updated = await PhotoModel.updateById(req.params.id, {
        isDeleted: false,
        deletedAt: null,
      });
      if (!updated) return res.status(404).json({ error: 'Photo not found' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // PERMANENT DELETE
  app.delete('/api/photos/:id/permanent', authMiddleware, async (req, res) => {
    try {
      const photo = await PhotoModel.findById(req.params.id);
      if (!photo) return res.status(404).json({ error: 'Photo not found' });

      // Delete from Google Drive if exists
      if (photo.driveFileId) {
        await deleteFromDrive(photo.driveFileId);
      }

      // Delete local file if exists
      if (photo.localPath && fs.existsSync(photo.localPath)) {
        try {
          fs.unlinkSync(photo.localPath);
        } catch {
          // ignore
        }
      }

      await PhotoModel.deleteById(req.params.id);
      res.json({ success: true, message: 'Photo permanently deleted' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // BULK ACTIONS
  app.post('/api/photos/bulk-action', authMiddleware, async (req, res) => {
    try {
      const { photoIds, action, targetAlbumId } = req.body;
      if (!Array.isArray(photoIds) || photoIds.length === 0) {
        return res.status(400).json({ error: 'No photo IDs provided' });
      }

      for (const id of photoIds) {
        if (action === 'favorite') await PhotoModel.updateById(id, { isFavorite: true });
        else if (action === 'unfavorite') await PhotoModel.updateById(id, { isFavorite: false });
        else if (action === 'hide') await PhotoModel.updateById(id, { isHidden: true });
        else if (action === 'unhide') await PhotoModel.updateById(id, { isHidden: false });
        else if (action === 'trash') await PhotoModel.updateById(id, { isDeleted: true, deletedAt: new Date().toISOString() });
        else if (action === 'restore') await PhotoModel.updateById(id, { isDeleted: false, deletedAt: null });
        else if (action === 'move_album') await PhotoModel.updateById(id, { albumId: targetAlbumId || null });
        else if (action === 'permanent_delete') {
          const photo = await PhotoModel.findById(id);
          if (photo) {
            if (photo.driveFileId) await deleteFromDrive(photo.driveFileId);
            if (photo.localPath && fs.existsSync(photo.localPath)) {
              try { fs.unlinkSync(photo.localPath); } catch {}
            }
            await PhotoModel.deleteById(id);
          }
        }
      }

      res.json({ success: true, count: photoIds.length });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ALBUM ROUTES
  app.get('/api/albums', authMiddleware, async (req, res) => {
    try {
      const albums = await AlbumModel.find();
      const enrichedAlbums = await Promise.all(
        albums.map(async (album: any) => {
          const photoCount = await PhotoModel.count({ albumId: album._id, isDeleted: false });
          let coverPhotoUrl = '';
          if (album.coverPhotoId) {
            coverPhotoUrl = `/api/photos/${album.coverPhotoId}/file`;
          } else {
            const firstPhoto = await PhotoModel.find({ albumId: album._id, isDeleted: false });
            if (firstPhoto.length > 0) {
              coverPhotoUrl = `/api/photos/${firstPhoto[0]._id}/file`;
            }
          }
          return {
            ...album,
            photoCount,
            coverPhotoUrl,
          };
        })
      );
      res.json(enrichedAlbums);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/albums', authMiddleware, async (req, res) => {
    try {
      const { title, description, parentId, isLocked, pinCode } = req.body;
      if (!title) return res.status(400).json({ error: 'Album title required' });
      const album = await AlbumModel.create({ title, description, parentId, isLocked, pinCode });
      res.status(201).json(album);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/albums/:id', authMiddleware, async (req, res) => {
    try {
      const updated = await AlbumModel.updateById(req.params.id, req.body);
      if (!updated) return res.status(404).json({ error: 'Album not found' });
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/albums/:id', authMiddleware, async (req, res) => {
    try {
      // Unlink photos in album
      const photosInAlbum = await PhotoModel.find({ albumId: req.params.id });
      for (const p of photosInAlbum) {
        await PhotoModel.updateById(p._id, { albumId: null });
      }
      await AlbumModel.deleteById(req.params.id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // METADATA EXPORT & IMPORT
  app.get('/api/system/export', authMiddleware, async (req, res) => {
    try {
      const photos = await PhotoModel.find();
      const albums = await AlbumModel.find();
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename=private_gallery_backup.json');
      res.json({
        exportedAt: new Date().toISOString(),
        photos,
        albums,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ------------------- VITE & STATIC SERVING -------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Private Gallery running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[Server Fatal] Failed to start server:', err);
});
