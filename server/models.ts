import mongoose, { Schema } from 'mongoose';
import crypto from 'crypto';
import { getDbStatus, getLocalDb, saveLocalDb } from './db.js';

// Mongoose Schemas
const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, default: 'Gallery Owner' },
  avatar: String,
  createdAt: { type: Date, default: Date.now },
});

const PhotoSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  driveFileId: String,
  driveUrl: String,
  localPath: String,
  albumId: { type: String, default: null },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  isFavorite: { type: Boolean, default: false },
  isHidden: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  deletedAt: Date,
  size: { type: Number, default: 0 },
  width: Number,
  height: Number,
  mimeType: { type: String, default: 'image/jpeg' },
  camera: String,
  aperture: String,
  shutterSpeed: String,
  iso: String,
  focalLength: String,
  location: String,
});

const AlbumSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  coverPhotoId: { type: String, default: null },
  parentId: { type: String, default: null },
  isLocked: { type: Boolean, default: false },
  pinCode: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const MongoUser = (mongoose.models.User || mongoose.model('User', UserSchema)) as any;
const MongoPhoto = (mongoose.models.Photo || mongoose.model('Photo', PhotoSchema)) as any;
const MongoAlbum = (mongoose.models.Album || mongoose.model('Album', AlbumSchema)) as any;

// Hybrid Data Layer Functions
export const UserModel = {
  async findByEmail(email: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoUser.findOne({ email }).lean();
    }
    const db = getLocalDb();
    return db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async create(userData: { email: string; passwordHash: string; name?: string; avatar?: string }) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      const u = new MongoUser(userData);
      const saved = await u.save();
      return saved.toObject();
    }
    const db = getLocalDb();
    const newUser = {
      _id: crypto.randomUUID(),
      ...userData,
      name: userData.name || 'Gallery Owner',
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveLocalDb(db);
    return newUser;
  },

  async count() {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoUser.countDocuments();
    }
    const db = getLocalDb();
    return db.users.length;
  },

  async updatePassword(userId: string, newPasswordHash: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      await MongoUser.findByIdAndUpdate(userId, { passwordHash: newPasswordHash });
      return;
    }
    const db = getLocalDb();
    const u = db.users.find((x: any) => x._id === userId);
    if (u) {
      u.passwordHash = newPasswordHash;
      saveLocalDb(db);
    }
  }
};

export const PhotoModel = {
  async find(filter: any = {}) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      const query: any = {};
      if (filter.isDeleted !== undefined) query.isDeleted = filter.isDeleted;
      if (filter.isHidden !== undefined) query.isHidden = filter.isHidden;
      if (filter.isFavorite !== undefined) query.isFavorite = filter.isFavorite;
      if (filter.albumId !== undefined) query.albumId = filter.albumId;
      if (filter.search) {
        query.$or = [
          { title: { $regex: filter.search, $options: 'i' } },
          { description: { $regex: filter.search, $options: 'i' } },
          { tags: { $in: [new RegExp(filter.search, 'i')] } }
        ];
      }
      let q = MongoPhoto.find(query).sort({ createdAt: -1 });
      return await q.lean();
    }

    const db = getLocalDb();
    return db.photos.filter((p: any) => {
      if (filter.isDeleted !== undefined && p.isDeleted !== filter.isDeleted) return false;
      if (filter.isHidden !== undefined && p.isHidden !== filter.isHidden) return false;
      if (filter.isFavorite !== undefined && p.isFavorite !== filter.isFavorite) return false;
      if (filter.albumId !== undefined && p.albumId !== filter.albumId) return false;
      if (filter.search) {
        const s = filter.search.toLowerCase();
        const matchesTitle = p.title?.toLowerCase().includes(s);
        const matchesDesc = p.description?.toLowerCase().includes(s);
        const matchesTags = p.tags?.some((t: string) => t.toLowerCase().includes(s));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }
      return true;
    }).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async findById(id: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoPhoto.findById(id).lean();
    }
    const db = getLocalDb();
    return db.photos.find((p: any) => p._id === id) || null;
  },

  async create(photoData: any) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      const p = new MongoPhoto(photoData);
      const saved = await p.save();
      return saved.toObject();
    }
    const db = getLocalDb();
    const newPhoto = {
      _id: crypto.randomUUID(),
      title: photoData.title || 'Untitled Photo',
      description: photoData.description || '',
      driveFileId: photoData.driveFileId || '',
      driveUrl: photoData.driveUrl || '',
      localPath: photoData.localPath || '',
      albumId: photoData.albumId || null,
      tags: photoData.tags || [],
      createdAt: photoData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isFavorite: !!photoData.isFavorite,
      isHidden: !!photoData.isHidden,
      isDeleted: false,
      deletedAt: null,
      size: photoData.size || 0,
      width: photoData.width || 0,
      height: photoData.height || 0,
      mimeType: photoData.mimeType || 'image/jpeg',
      camera: photoData.camera || '',
      aperture: photoData.aperture || '',
      shutterSpeed: photoData.shutterSpeed || '',
      iso: photoData.iso || '',
      focalLength: photoData.focalLength || '',
      location: photoData.location || '',
    };
    db.photos.push(newPhoto);
    saveLocalDb(db);
    return newPhoto;
  },

  async updateById(id: string, updates: any) {
    const status = getDbStatus();
    updates.updatedAt = new Date().toISOString();
    if (status.isRealMongo) {
      return await MongoPhoto.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const db = getLocalDb();
    const idx = db.photos.findIndex((p: any) => p._id === id);
    if (idx !== -1) {
      db.photos[idx] = { ...db.photos[idx], ...updates };
      saveLocalDb(db);
      return db.photos[idx];
    }
    return null;
  },

  async deleteById(id: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoPhoto.findByIdAndDelete(id);
    }
    const db = getLocalDb();
    const idx = db.photos.findIndex((p: any) => p._id === id);
    if (idx !== -1) {
      const removed = db.photos.splice(idx, 1)[0];
      saveLocalDb(db);
      return removed;
    }
    return null;
  },

  async count(filter: any = {}) {
    const photos = await this.find(filter);
    return photos.length;
  },

  async getTotalStorageBytes() {
    const photos = await this.find({ isDeleted: false });
    return photos.reduce((acc: number, p: any) => acc + (p.size || 0), 0);
  }
};

export const AlbumModel = {
  async find() {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoAlbum.find().sort({ createdAt: -1 }).lean();
    }
    const db = getLocalDb();
    return db.albums.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async findById(id: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoAlbum.findById(id).lean();
    }
    const db = getLocalDb();
    return db.albums.find((a: any) => a._id === id) || null;
  },

  async create(albumData: { title: string; description?: string; coverPhotoId?: string; parentId?: string; isLocked?: boolean; pinCode?: string }) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      const a = new MongoAlbum(albumData);
      const saved = await a.save();
      return saved.toObject();
    }
    const db = getLocalDb();
    const newAlbum = {
      _id: crypto.randomUUID(),
      title: albumData.title,
      description: albumData.description || '',
      coverPhotoId: albumData.coverPhotoId || null,
      parentId: albumData.parentId || null,
      isLocked: !!albumData.isLocked,
      pinCode: albumData.pinCode || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.albums.push(newAlbum);
    saveLocalDb(db);
    return newAlbum;
  },

  async updateById(id: string, updates: any) {
    const status = getDbStatus();
    updates.updatedAt = new Date().toISOString();
    if (status.isRealMongo) {
      return await MongoAlbum.findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const db = getLocalDb();
    const idx = db.albums.findIndex((a: any) => a._id === id);
    if (idx !== -1) {
      db.albums[idx] = { ...db.albums[idx], ...updates };
      saveLocalDb(db);
      return db.albums[idx];
    }
    return null;
  },

  async deleteById(id: string) {
    const status = getDbStatus();
    if (status.isRealMongo) {
      return await MongoAlbum.findByIdAndDelete(id);
    }
    const db = getLocalDb();
    const idx = db.albums.findIndex((a: any) => a._id === id);
    if (idx !== -1) {
      const removed = db.albums.splice(idx, 1)[0];
      saveLocalDb(db);
      return removed;
    }
    return null;
  },

  async count() {
    const albums = await this.find();
    return albums.length;
  }
};
