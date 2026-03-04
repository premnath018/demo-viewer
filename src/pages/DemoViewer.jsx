import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layers, ChevronLeft, ExternalLink, Loader2 } from 'lucide-react';
import { getDemoFiles } from '../lib/storage';
import toast from 'react-hot-toast';

export default function DemoViewer() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [iframeSrc, setIframeSrc] = useState('');
  const iframeRef = useRef(null);

  useEffect(() => {
    let objectUrls = [];

    const loadDemo = async () => {
      try {
        setLoading(true);
        const blobs = await getDemoFiles(slug);
        
        if (!blobs || blobs.length === 0) {
          setError('Demo not found or has no files.');
          return;
        }

        // We need to fetch all blobs to create Object URLs because cross-origin iframes
        // might have issues with relative paths if we just serve the raw vercel blob URLs.
        // Actually, if we just set iframe src to the Vercel Blob URL of the index.html, 
        // will relative paths work? Vercel blobs don't support acting as a web host with relative paths automatically
        // like `index.html` referencing `./assets/main.js` unless the paths map exactly in the blob store and the index is viewed.
        // BUT Vercel blob URLs look like: https://storeId.public.blob.vercel-storage.com/demos/slug/index.html
        // And assets would be: https://storeId.public.blob.vercel-storage.com/demos/slug/assets/main.css
        // If the React app uses relative paths (e.g., base: './' in Vite), simply pointing the iframe to the index.html URL *might* work.
        
        // Let's find index.html
        const indexBlob = blobs.find(b => b.pathname === `demos/${slug}/index.html` || b.pathname.endsWith('/index.html'));
        
        if (!indexBlob) {
          throw new Error('index.html not found in the uploaded demo.');
        }

        // Simplest approach: Use Vercel's public URL for index.html as the iframe source.
        // This requires the uploaded zip to use relative asset paths ( Vite `base: './'` )
        setIframeSrc(indexBlob.url);

      } catch (err) {
        console.error(err);
        setError(err.message || 'Failed to load demo files');
        toast.error('Error loading demo');
      } finally {
        setLoading(false);
      }
    };

    loadDemo();

    return () => {
      // Cleanup object urls if we used them
      objectUrls.forEach(URL.revokeObjectURL);
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
        <p className="text-white font-medium text-lg tracking-tight">Loading demo interface...</p>
        <p className="text-slate-400 mt-2">Fetching files from secure storage</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-xl max-w-md text-center">
          <p className="font-semibold text-lg mb-2">Error loading demo</p>
          <p className="text-sm opacity-80 mb-6">{error}</p>
          <Link
            to="/demos"
            className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-slate-950 overflow-hidden relative">
      <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 shrink-0 z-10">
        <div className="flex items-center gap-4">
          <Link
            to="/demos"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Gallery
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex items-center gap-2 text-slate-300">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span className="font-medium text-sm">{slug}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <a
            href={iframeSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors bg-slate-800 px-3 py-1.5 rounded-md"
            title="Open frame in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Open Raw
          </a>
        </div>
      </div>

      <div className="flex-1 w-full relative bg-white">
        {/* We use a white background behind the iframe in case the demo is light themed */}
        <iframe
          ref={iframeRef}
          src={iframeSrc}
          className="w-full h-full border-0 absolute inset-0"
          title={`Demo Viewer - ${slug}`}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
