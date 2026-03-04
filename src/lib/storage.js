import { put, list, del } from '@vercel/blob';

// The auth token needs to be available in the browser since we have no backend.
// In production, this goes into .env or Vercel Environment Variables.
const getToken = () => {
    const token = import.meta.env.VITE_BLOB_READ_WRITE_TOKEN;
    if (!token) {
        console.warn('VITE_BLOB_READ_WRITE_TOKEN is not set.');
    }
    return token;
};

// Base path in blob storage
const PREFIX = 'demos';
const INDEX_FILE = `${PREFIX}/_index.json`;

/**
 * Safely writes the master index JSON
 */
async function writeIndex(indexData) {
  const blob = new Blob([JSON.stringify(indexData)], { type: 'application/json' });
  await put(INDEX_FILE, blob, {
    access: 'public',
    token: getToken(),
    addRandomSuffix: false // Overwrite the same index file
  });
}

/**
 * Fetches the index of all demos
 * @returns {Promise<Array<{name: string, slug: string, uploadedAt: string}>>}
 */
export async function getDemoIndex() {
  try {
    const { blobs } = await list({ prefix: INDEX_FILE, token: getToken() });
    if (blobs.length === 0) return [];

    const indexFile = blobs[0];
    const res = await fetch(indexFile.url);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching demo index:', error);
    return [];
  }
}

/**
 * Uploads a set of extracted files for a specific demo
 */
export async function uploadDemo(name, slug, extractedFiles, onProgress) {
  // 1. Upload all files
  let uploadedCount = 0;
  const totalCount = extractedFiles.length;

  const uploadPromises = extractedFiles.map(async (file) => {
    const blobPath = `${PREFIX}/${slug}/${file.path}`;
    
    // Determine content type (vercel blob tries to guess, but we can help it sometimes, or let it guess)
    await put(blobPath, file.blob, {
      access: 'public',
      token: getToken(),
      addRandomSuffix: false // We need exact paths for the viewer to reconstruct them!
    });

    uploadedCount++;
    if (onProgress) {
      onProgress(Math.round((uploadedCount / totalCount) * 100));
    }
  });

  await Promise.all(uploadPromises);

  // 2. Update Index
  const currentIndex = await getDemoIndex();
  
  // Remove if it already exists to replace it
  const filteredIndex = currentIndex.filter(item => item.slug !== slug);
  
  filteredIndex.push({
    name,
    slug,
    uploadedAt: new Date().toISOString()
  });

  await writeIndex(filteredIndex);
}

/**
 * Deletes a demo by slug
 */
export async function deleteDemo(slug) {
  // 1. Find all files with the slug prefix
  const { blobs } = await list({ prefix: `${PREFIX}/${slug}/`, token: getToken() });
  
  // 2. Delete all files
  const urlsToDelete = blobs.map(b => b.url);
  if (urlsToDelete.length > 0) {
    await del(urlsToDelete, { token: getToken() });
  }

  // 3. Update Index
  const currentIndex = await getDemoIndex();
  const updatedIndex = currentIndex.filter(item => item.slug !== slug);
  await writeIndex(updatedIndex);
}

/**
 * Fetches all blob data for a specific demo slug
 * Used by the DemoViewer to render the site inside an iframe
 */
export async function getDemoFiles(slug) {
  const { blobs } = await list({ prefix: `${PREFIX}/${slug}/`, token: getToken() });
  return blobs;
}
