import JSZip from 'jszip';

/**
 * Extracts a ZIP file and returns an array of file objects
 * @param {File} zipFile 
 * @returns {Promise<Array<{ path: string, blob: Blob }>>} 
 */
export async function extractZip(zipFile) {
  const jszip = new JSZip();
  const zip = await jszip.loadAsync(zipFile);
  
  const extractedFiles = [];
  let hasIndexHtml = false;

  // We only want files, not directories
  const processPromises = [];

  zip.forEach((relativePath, zipEntry) => {
    if (zipEntry.dir) return;

    if (relativePath === 'index.html' || relativePath.endsWith('/index.html')) {
      // Check if there is an index.html at the root (or within a single root folder)
      hasIndexHtml = true;
    }

    const promise = zipEntry.async('blob').then((blob) => {
      extractedFiles.push({
        path: relativePath,
        blob,
      });
    });

    processPromises.push(promise);
  });

  await Promise.all(processPromises);

  if (!hasIndexHtml) {
    throw new Error('No index.html found. Please ensure you are uploading a valid React build zip.');
  }

  // Normalize paths: if everything is inside a single root folder, strip that root folder
  // Example: 'dist/index.html' -> 'index.html'
  if (extractedFiles.length > 0) {
    const firstPathParts = extractedFiles[0].path.split('/');
    if (firstPathParts.length > 1) {
      const rootFolder = firstPathParts[0] + '/';
      const allShareRoot = extractedFiles.every(file => file.path.startsWith(rootFolder));
      
      if (allShareRoot) {
        extractedFiles.forEach(file => {
          file.path = file.path.slice(rootFolder.length);
        });
      }
    }
  }

  return extractedFiles;
}
