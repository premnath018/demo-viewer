import { Link, useLocation } from 'react-router-dom';
import { Layers, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {
  const location = useLocation();

  const handleLogout = () => {
    sessionStorage.removeItem('demo_auth');
    window.location.reload();
  };

  return (
    <nav className="glass sticky top-0 z-40 w-full border-b border-slate-700/50 bg-slate-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/demos" className="flex items-center gap-2 group">
            <div className="bg-indigo-500/10 p-2 rounded-lg group-hover:bg-indigo-500/20 transition-colors">
              <Layers className="w-6 h-6 text-indigo-400 group-hover:text-indigo-300" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-white group-hover:text-indigo-100 transition-colors">
              Demo Platform
            </span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Link
              to="/upload"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                location.pathname === '/upload'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UploadCloud className="w-4 h-4" />
              Upload Demo
            </Link>
            
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Lock
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
