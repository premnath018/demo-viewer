import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import UploadZone from '../components/UploadZone';
import { slugify } from '../lib/slugify';
import { extractZip } from '../lib/unzip';
import { uploadDemo, getDemoIndex } from '../lib/storage';

export default function Upload() {
  const navigate = useNavigate();
  const [demoName, setDemoName] = useState('');
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  const slug = slugify(demoName);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!demoName.trim()) {
      toast.error('Please enter a demo name');
      return;
    }
    if (!file) {
      toast.error('Please select a ZIP file to upload');
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    try {
      // 1. Check if slug already exists
      setStatus('Checking availability...');
      const currentIndex = await getDemoIndex();
      if (currentIndex.some(demo => demo.slug === slug)) {
        toast.error(`A demo with slug "${slug}" already exists.`);
        setIsProcessing(false);
        return;
      }

      // 2. Extract ZIP
      setStatus('Extracting ZIP file...');
      const extractedFiles = await extractZip(file);
      
      // 3. Upload files to Blob Storage
      setStatus('Uploading to Blob Storage...');
      await uploadDemo(demoName.trim(), slug, extractedFiles, (percent) => {
        setProgress(percent);
      });

      toast.success('Demo uploaded successfully!');
      
      // Use setTimeout to allow the user to see the 100% completion state briefly
      setTimeout(() => {
        navigate('/demos');
      }, 1000);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload demo');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">Upload Demo</h1>
        <p className="text-slate-400 mt-2">Deploy a new React build from a ZIP file instantly.</p>
      </div>

      <div className="glass rounded-2xl p-8 border-t border-slate-700/50 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Demo Name Input */}
          <div className="space-y-3">
            <label htmlFor="demoName" className="block text-sm font-medium text-slate-300">
              Demo Name
            </label>
            <input
              id="demoName"
              type="text"
              value={demoName}
              onChange={(e) => setDemoName(e.target.value)}
              placeholder="e.g. Acme Dashboard, Analytics Tool"
              disabled={isProcessing}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-5 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:opacity-50"
            />
            
            <AnimatePresence>
              {slug && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="text-slate-500">URL path:</span>
                  <span className="bg-slate-800 text-indigo-400 px-2 py-0.5 rounded font-mono break-all">
                    /d/{slug}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* File Upload Zone */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
              Build Files (.zip)
            </label>
            <div className={isProcessing ? 'opacity-50 pointer-events-none' : ''}>
               <UploadZone onFileSelect={setFile} />
            </div>
          </div>

          {/* Progress / Submit Button */}
          <div className="pt-4 border-t border-slate-700/50">
            {isProcessing ? (
              <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                    <span className="text-white font-medium">{status}</span>
                  </div>
                  <span className="text-indigo-400 font-mono">{progress}%</span>
                </div>
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-2.5 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "linear", duration: 0.2 }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="submit"
                disabled={!demoName.trim() || !file}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-lg font-medium rounded-xl px-6 py-4 flex items-center justify-center gap-2 transition-all group shadow-lg shadow-indigo-500/20"
              >
                <span>Deploy Demo</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
