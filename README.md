# Demo Viewer Platform

A fully client-side React + Vite application for hosting, viewing, and managing React build archives using Vercel Blob Storage. No backend required!

## Features

- **Session-based Authentication**: Simple, secure access using session storage and environment variables.
- **Client-Side Extraction**: Upload a ZIP file (e.g. `dist.zip`), and the browser automatically extracts it using `jszip`.
- **Blob Storage Integration**: Uploads the extracted website directly to Vercel Blob Storage.
- **Demo Gallery**: Easily manage and delete uploaded demos.
- **Iframe Viewer**: Preview deployed apps instantly inside a clean full-screen viewer.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env.local` file in the root of the project with the following keys:
   ```env
   VITE_DEMO_PASSWORD=your_secure_password
   VITE_BLOB_READ_WRITE_TOKEN=your_vercel_blob_read_write_token
   ```
   *Note: Vercel Blob Tokens need to have public read access.*

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Deploying**
   Deploy this standard Vite + React app to any static host like Vercel, Netlify, or AWS Amplify. Just ensure you set the environment variables in your deployment settings!
