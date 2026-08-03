import { google } from 'googleapis';
import fs from 'fs';
import { Readable } from 'stream';
import { config, updateRuntimeConfig } from './config.js';

export function getDriveClient(customConfig?: {
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
}) {
  const clientId = customConfig?.clientId || config.GOOGLE_DRIVE_CLIENT_ID;
  const clientSecret = customConfig?.clientSecret || config.GOOGLE_DRIVE_CLIENT_SECRET;
  const refreshToken = customConfig?.refreshToken || config.GOOGLE_DRIVE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  const oauth2Client = new google.auth.OAuth2(
    clientId,
    clientSecret,
    'https://developers.google.com/oauthplayground'
  );

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  return google.drive({ version: 'v3', auth: oauth2Client });
}

export async function verifyGoogleDriveConnection(customConfig?: {
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  folderId?: string;
}) {
  try {
    const drive = getDriveClient(customConfig);
    if (!drive) {
      return {
        success: false,
        message: 'Missing required Google Drive API credentials (Client ID, Client Secret, or Refresh Token).',
      };
    }

    // Call about.get to verify credentials
    const about = await drive.about.get({
      fields: 'user, storageQuota',
    });

    const folderId = customConfig?.folderId || config.GOOGLE_DRIVE_FOLDER_ID;
    let folderInfo = null;

    if (folderId) {
      try {
        const f = await drive.files.get({
          fileId: folderId,
          fields: 'id, name, mimeType',
        });
        folderInfo = f.data;
      } catch (fErr: any) {
        return {
          success: false,
          user: about.data.user,
          storageQuota: about.data.storageQuota,
          message: `Connected to Google Drive as ${about.data.user?.emailAddress}, but folder ID "${folderId}" was not found or inaccessible (${fErr.message}).`,
        };
      }
    }

    return {
      success: true,
      user: about.data.user,
      storageQuota: about.data.storageQuota,
      folderInfo,
      message: `Successfully connected to Google Drive as ${about.data.user?.displayName || about.data.user?.emailAddress}.`,
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Google Drive connection failed: ${err.message || 'Invalid credentials or network error'}`,
    };
  }
}

export async function ensurePrivateGalleryFolder(): Promise<string | null> {
  const drive = getDriveClient();
  if (!drive) return null;

  let folderId = config.GOOGLE_DRIVE_FOLDER_ID;

  if (folderId) {
    try {
      await drive.files.get({ fileId: folderId, fields: 'id, name, trashed' });
      return folderId;
    } catch {
      console.warn(`[GoogleDrive] Configured folderId "${folderId}" invalid. Auto-creating "Private Gallery" folder.`);
    }
  }

  // Search for existing "Private Gallery" folder
  try {
    const searchRes = await drive.files.list({
      q: "name = 'Private Gallery' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
      fields: 'files(id, name)',
      spaces: 'drive',
    });

    if (searchRes.data.files && searchRes.data.files.length > 0) {
      folderId = searchRes.data.files[0].id!;
      updateRuntimeConfig({ GOOGLE_DRIVE_FOLDER_ID: folderId });
      return folderId;
    }

    // Create "Private Gallery" folder
    const fileMetadata = {
      name: 'Private Gallery',
      mimeType: 'application/vnd.google-apps.folder',
    };
    const folder = await drive.files.create({
      requestBody: fileMetadata,
      fields: 'id',
    });

    folderId = folder.data.id!;
    updateRuntimeConfig({ GOOGLE_DRIVE_FOLDER_ID: folderId });
    console.log(`[GoogleDrive] Created new "Private Gallery" folder with ID: ${folderId}`);
    return folderId;
  } catch (err: any) {
    console.error('[GoogleDrive] Error creating/finding root folder:', err.message);
    return null;
  }
}

export async function uploadToDrive(options: {
  filePath: string;
  filename: string;
  mimeType: string;
}): Promise<{ fileId: string; webViewLink: string; webContentLink: string } | null> {
  const drive = getDriveClient();
  if (!drive) return null;

  const folderId = await ensurePrivateGalleryFolder();

  const fileMetadata: any = {
    name: options.filename,
    parents: folderId ? [folderId] : [],
  };

  const media = {
    mimeType: options.mimeType,
    body: fs.createReadStream(options.filePath),
  };

  try {
    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, name, webViewLink, webContentLink',
    });

    const fileId = response.data.id!;

    // Make file readable for public/proxy links if requested
    try {
      await drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });
    } catch {
      // ignore if domain restrictions apply
    }

    return {
      fileId: fileId,
      webViewLink: response.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`,
      webContentLink: response.data.webContentLink || `https://drive.google.com/uc?id=${fileId}&export=download`,
    };
  } catch (err: any) {
    console.error('[GoogleDrive] Upload error:', err.message);
    throw err;
  }
}

export async function getDriveFileStream(fileId: string): Promise<{ stream: Readable; mimeType?: string; size?: number } | null> {
  const drive = getDriveClient();
  if (!drive) return null;

  try {
    const meta = await drive.files.get({ fileId, fields: 'mimeType, size' });
    const res = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    );

    return {
      stream: res.data as Readable,
      mimeType: meta.data.mimeType || 'image/jpeg',
      size: meta.data.size ? parseInt(meta.data.size, 10) : undefined,
    };
  } catch (err: any) {
    console.error(`[GoogleDrive] Stream error for fileId ${fileId}:`, err.message);
    return null;
  }
}

export async function deleteFromDrive(fileId: string) {
  const drive = getDriveClient();
  if (!drive) return false;

  try {
    await drive.files.delete({ fileId });
    return true;
  } catch (err: any) {
    console.error(`[GoogleDrive] Delete error for fileId ${fileId}:`, err.message);
    return false;
  }
}
