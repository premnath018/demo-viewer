Build a fully frontend-only **Demo Viewer Platform** using React + Vite, deployable to Netlify/Vercel with zero backend. Use **Netlify/Vercel's native features** (large media, blob storage, or edge config) to handle file storage. Everything runs client-side.

---

## 🔐 Auth
- On app load, show a **full-screen password prompt as a native browser `alert`-style modal** (custom styled, not browser alert)
- Hardcode a password in an env variable (`VITE_DEMO_PASSWORD`)
- Store auth state in `sessionStorage` — user stays logged in for the session
- No backend, no JWT, no OAuth

---

## 📄 Pages (React Router)

### `/` → Redirect to `/demos`

### `/demos` — Demo Gallery
- Grid of demo cards, each showing:
  - Demo name (human readable)
  - URL slug (e.g. `prem-check`)
  - Upload date
  - **"View Demo"** button → opens `/d/prem-check` in new tab
  - **"Delete"** button (with confirm dialog) → removes the zip + unzipped files from storage
- Empty state with upload CTA

### `/upload` — Upload Page
- Input: **Demo Name** (e.g. `Prem Check`) → auto-slugifies to `prem-check`
- File picker: accepts `.zip` only (the React `dist/` build folder zipped)
- On upload:
  - Unzip in-browser using **JSZip**
  - Store all extracted files using **Netlify Blobs** (or Vercel Blob Storage)
  - Save demo metadata to a JSON index also stored in blob storage
- Progress bar during unzip + upload
- Validation: reject if no `index.html` found at root of zip

### `/d/:slug` — Demo Viewer
- Fetch all files for that slug from blob storage
- Reconstruct the React app **inside a full-screen `<iframe>`** using a **Blob URL** or **Service Worker** to serve the files
- The iframe should behave like a real hosted site (handles routing, assets, etc.)
- Show a thin top bar with demo name + "Back to Demos" link

---

## 🗄️ Storage Strategy (No Backend)
Use **Netlify Blobs** (if on Netlify) or **Vercel Blob** (if on Vercel):
- Store each file as: `demos/{slug}/{filepath}` (e.g. `demos/prem-check/index.html`)
- Store a metadata index at `demos/_index.json` containing array of `{ name, slug, uploadedAt }`
- Delete = remove all blobs with prefix `demos/{slug}/` + update index

---

## 🎨 UI & Design
- **Dark glassmorphism theme** — deep navy/slate background, frosted glass cards
- Accent color: electric indigo/violet (`#6366f1`)
- Smooth animations: Framer Motion for page transitions, card hovers, modal entrances
- Font: Inter or Geist
- Fully responsive (mobile + desktop)
- Toast notifications (react-hot-toast) for success/error/loading states
- Loading skeletons on demo grid

---

## 🛠️ Tech Stack
- React 18 + Vite
- React Router v6
- JSZip (in-browser unzip)
- Netlify Blobs SDK **or** `@vercel/blob`
- Framer Motion
- Tailwind CSS
- react-hot-toast
- lucide-react icons

---

## ⚙️ Key Constraints
- ❌ No Express, no Node server, no serverless functions
- ❌ No database
- ✅ Everything runs in the browser
- ✅ Zip extraction happens client-side with JSZip
- ✅ All file reads/writes go to blob storage SDK (browser-compatible)
- ✅ Auth is purely session-based with an env var password

---

## 📁 Suggested File Structure
```
src/
  pages/
    Demos.jsx
    Upload.jsx
    DemoViewer.jsx
  components/
    AuthGuard.jsx
    DemoCard.jsx
    PasswordModal.jsx
    UploadZone.jsx
  lib/
    storage.js     ← blob read/write helpers
    slugify.js
    unzip.js       ← JSZip wrapper
  App.jsx
  main.jsx
.env
  VITE_DEMO_PASSWORD=yourpassword
```
