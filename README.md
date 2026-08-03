# Private Gallery

An Apple-inspired, production-ready personal photo gallery application powered by Google Drive for image storage and MongoDB for metadata indexing.

---

## Architecture Overview

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Framer Motion transitions.
- **Backend**: Node.js, Express.js, MongoDB (with high-performance local persistent store fallback), Multer.
- **Image Storage**: Direct upload, retrieval, and streaming via **Google Drive API**.
- **Authentication**: JWT authentication with bcrypt password hashing.

---

## Step-by-Step Google Drive Setup Guide

### 1. Google Cloud Project Creation
1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Click **Select a project** > **New Project**.
3. Name your project (e.g., `Private-Gallery-Storage`) and click **Create**.

### 2. Enable Google Drive API
1. In the Google Cloud Console search bar, search for **Google Drive API**.
2. Click **Google Drive API** and click **Enable**.

### 3. OAuth Consent Screen Configuration
1. Navigate to **APIs & Services** > **OAuth consent screen**.
2. Select **User Type**: **External**, then click **Create**.
3. Fill in basic App Information (App name: `Private Gallery`, User support email, Developer contact email).
4. Under **Scopes**, click **Add or Remove Scopes** and select:
   - `https://www.googleapis.com/auth/drive.file` (View and manage Google Drive files and folders that you have opened or created with this app).
5. Under **Test Users**, add your personal Google email address. Save changes.

### 4. Create OAuth 2.0 Credentials & Redirect URI
1. Navigate to **APIs & Services** > **Credentials**.
2. Click **Create Credentials** > **OAuth client ID**.
3. Select **Application type**: **Web application**.
4. Set Name to `Private Gallery Web`.
5. Under **Authorized redirect URIs**, add:
   - `https://developers.google.com/oauthplayground`
6. Click **Create** and copy your **Client ID** and **Client Secret**.

### 5. Generate Refresh Token
1. Open [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
2. Click the **Gear icon** (Configuration) in the top right corner.
3. Check **Use your own OAuth credentials**.
4. Paste your **OAuth Client ID** and **OAuth Client Secret**.
5. In Step 1 on the left sidebar, scroll to **Drive API v3** or type:
   `https://www.googleapis.com/auth/drive.file`
6. Click **Authorize APIs** and log in with your Google account.
7. In Step 2, click **Exchange authorization code for tokens**.
8. Copy the generated **Refresh Token**.

### 6. Target Folder Creation
By default, Private Gallery automatically creates a folder named **Private Gallery** in your Google Drive if no `GOOGLE_DRIVE_FOLDER_ID` is provided. Alternatively, you can open Google Drive in your browser, create a folder, copy its folder ID from the URL (`https://drive.google.com/drive/folders/YOUR_FOLDER_ID`), and paste it into `.env`.

---

## Environment Variables (`.env`)

Create a `.env` file at the project root using the template in `.env.example`:

```env
# MongoDB Connection String (Optional - falls back to local data/db.json if empty)
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/private_gallery

# JWT Secret Key
JWT_SECRET=your_super_secret_jwt_key_here

# Google Drive API Credentials
GOOGLE_DRIVE_CLIENT_ID=123456789-xyz.apps.googleusercontent.com
GOOGLE_DRIVE_CLIENT_SECRET=GOCSPX-your_client_secret
GOOGLE_DRIVE_REFRESH_TOKEN=1//04your_refresh_token_here

# Google Drive Folder ID (Optional - auto-creates "Private Gallery" if left empty)
GOOGLE_DRIVE_FOLDER_ID=
```

---

## Running Locally

### 8. Running the Application
In development, the unified Express + Vite dev server runs everything on port 3000:

```bash
# Install dependencies
npm install

# Start full-stack development server
npm run dev
```

Open `http://localhost:3000` in your browser.

**Default Login Credentials:**
- **Email**: `admin@privategallery.com`
- **Password**: `admin123`

---

## 10. Production Deployment

To compile and start for production:

```bash
# Build Vite frontend & bundle server.ts to dist/server.cjs
npm run build

# Start production server
npm start
```

---

## Features Checklist

- [x] Apple Glassmorphism & Minimalist UI
- [x] Direct Google Drive Upload & Stream Proxying
- [x] High-performance MongoDB / Persistent Fallback Database
- [x] Live Diagnostics Endpoint (`GET /api/system/check`)
- [x] Step-by-Step In-App Setup Wizard
- [x] Photo Lightbox with Zoom, Rotate, EXIF Drawer & Auto Slideshow
- [x] Drag & Drop Upload with Real-Time Progress Bar
- [x] Custom Albums Management & Cover Image Support
- [x] Instant Search & Favorite Tagging
- [x] Soft-delete Recycle Bin with Permanent Removal Option
- [x] Full JSON Metadata Export & Backup
