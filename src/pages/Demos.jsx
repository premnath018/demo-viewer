import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getDemoIndex, deleteDemo } from '../lib/storage';
import DemoCard from '../components/DemoCard';

export default function Demos() {
  const [demos, setDemos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDemos();
  }, []);

  const loadDemos = async () => {
    try {
      const data = await getDemoIndex();
      // Sort by newest first
      setDemos(data.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)));
    } catch (error) {
      toast.error('Failed to load demos');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slug) => {
    try {
      await deleteDemo(slug);
      setDemos(prev => prev.filter(d => d.slug !== slug));
      toast.success('Demo deleted successfully');
    } catch (error) {
      toast.error('Failed to delete demo');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-slate-400 font-medium animate-pulse">Loading gallery...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Demo Gallery</h1>
          <p className="text-slate-400 mt-1">Manage and view your deployed React applications</p>
        </div>
        
        {demos.length > 0 && (
          <Link
            to="/upload"
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-500/25"
          >
            <Plus className="w-5 h-5" />
            New Demo
          </Link>
        )}
      </div>

      {demos.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-2xl border-dashed border-2 p-12 text-center max-w-2xl mx-auto mt-12"
        >
          <div className="bg-indigo-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Layers className="w-10 h-10 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-semibold text-white mb-3">No demos yet</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            You haven't uploaded any demos. Upload a zipped React build to see it appear here.
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-500/25"
          >
            <Plus className="w-5 h-5" />
            Upload First Demo
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {demos.map(demo => (
              <DemoCard key={demo.slug} demo={demo} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
