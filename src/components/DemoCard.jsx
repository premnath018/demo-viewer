import { motion } from 'framer-motion';
import { ExternalLink, Trash2, Calendar, MonitorPlay } from 'lucide-react';
import { useState } from 'react';

export default function DemoCard({ demo, onDelete }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${demo.name}"? This cannot be undone.`)) {
      setIsDeleting(true);
      await onDelete(demo.slug);
      setIsDeleting(false);
    }
  };

  const formattedDate = new Date(demo.uploadedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      className="glass rounded-xl overflow-hidden group flex flex-col h-full"
    >
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-4">
          <div className="bg-indigo-500/20 p-3 rounded-lg text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
            <MonitorPlay className="w-6 h-6" />
          </div>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
            title="Delete demo"
          >
            {isDeleting ? (
              <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin block" />
            ) : (
              <Trash2 className="w-5 h-5" />
            )}
          </button>
        </div>
        
        <h3 className="text-xl font-semibold text-white mb-1 line-clamp-1">{demo.name}</h3>
        <p className="text-slate-400 text-sm mb-4 font-mono">/{demo.slug}</p>
        
        <div className="mt-auto flex items-center text-slate-500 text-sm gap-2">
          <Calendar className="w-4 h-4" />
          <span>{formattedDate}</span>
        </div>
      </div>
      
      <div className="border-t border-slate-700/50 p-4 bg-slate-800/30">
        <button
          onClick={() => window.open(`/d/${demo.slug}`, '_blank')}
          className="w-full bg-slate-700/50 hover:bg-indigo-600 text-white py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <span>View Demo</span>
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
